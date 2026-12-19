'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { signOut } from 'next-auth/react';
import { Sidebar } from '@/components/sidebar/sidebar';
import { ChatView } from '@/components/chat/chat-view';
import { SettingsModal } from '@/components/settings/settings-modal';
import { Conversation, UserSettings, ProviderId } from '@/types';
import { DEMO_USER } from '@/lib/auth/demo';
import {
  getGuestConversations,
  saveGuestConversation,
  deleteGuestConversation,
  clearGuestConversations,
} from '@/lib/storage/local-chat';

export default function HomePage() {
  const [currentUser, setCurrentUser] = useState<{ id: string; name?: string | null; email?: string | null } | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [userSettings, setUserSettings] = useState<UserSettings>({
    theme: 'system',
    defaultProvider: 'openai',
    defaultModel: 'gpt-6.2-sol',
    systemPrompt: '',
    temperature: 0.7,
    maxTokens: 2048,
  });

  // Fetch session & settings on mount
  useEffect(() => {
    fetchSession();
    fetchSettings();
  }, []);

  const isLocalMode = !currentUser || currentUser.id === DEMO_USER.id;

  const fetchSession = async () => {
    try {
      const res = await fetch('/api/auth/session');
      if (res.ok) {
        const data = await res.json();
        if (data && data.user) {
          setCurrentUser(data.user);
          if (data.user.id === DEMO_USER.id) {
            loadConversations(false);
            return;
          }
          // Check if there are guest conversations to sync
          syncGuestChatsToAccount();
          loadConversations(true);
          return;
        }
      }
    } catch {}
    // If not authenticated, load guest conversations
    loadConversations(false);
  };

  const fetchSettings = async () => {
    let savedLocal: Partial<UserSettings> = {};
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('openchatkit_guest_settings');
        if (raw) savedLocal = JSON.parse(raw);
      } catch {}
    }

    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        setUserSettings({ ...data, ...savedLocal });
        return;
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    }

    if (Object.keys(savedLocal).length > 0) {
      setUserSettings((prev) => ({ ...prev, ...savedLocal }));
    }
  };

  const loadConversations = async (isAuthenticated: boolean) => {
    if (isAuthenticated) {
      try {
        const res = await fetch('/api/conversations');
        if (res.ok) {
          const list = await res.json();
          setConversations(list);
          return;
        }
      } catch (err) {
        console.error('Failed to load user conversations from DB:', err);
      }
    }

    // Guest / Demo mode
    const guestList = getGuestConversations();
    setConversations(guestList);
    if (typeof window !== 'undefined') {
      try {
        const savedActiveId = localStorage.getItem('openchatkit_active_conversation_id');
        if (savedActiveId && guestList.some((c) => c.id === savedActiveId)) {
          setActiveConversationId(savedActiveId);
        }
      } catch {}
    }
  };

  const syncGuestChatsToAccount = async () => {
    const guestChats = getGuestConversations();
    if (guestChats.length === 0) return;

    try {
      const res = await fetch('/api/conversations/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversations: guestChats.map((c) => ({
            title: c.title,
            provider: c.provider,
            model: c.model,
            systemPrompt: c.systemPrompt,
            messages: (c.messages || []).map((m) => ({
              role: m.role,
              content: m.content,
              createdAt: typeof m.createdAt === 'string' ? m.createdAt : m.createdAt?.toISOString(),
            })),
          })),
        }),
      });

      if (res.ok) {
        clearGuestConversations();
      }
    } catch (err) {
      console.error('Error syncing guest chats:', err);
    }
  };

  const activeConversation = conversations.find((c) => c.id === activeConversationId) || null;

  const handleNewChat = useCallback(() => {
    const newChat: Conversation = {
      id: `chat_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title: 'New Chat',
      provider: userSettings.defaultProvider || 'openai',
      model: userSettings.defaultModel || 'gpt-6.2-sol',
      systemPrompt: userSettings.systemPrompt,
      archived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [],
    };

    setConversations((prev) => [newChat, ...prev]);
    setActiveConversationId(newChat.id);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('openchatkit_active_conversation_id', newChat.id);
      } catch {}
    }

    if (isLocalMode) {
      saveGuestConversation(newChat);
    }

    return newChat;
  }, [isLocalMode, userSettings]);

  // Global Keyboard Shortcut: Ctrl/Cmd + K for New Chat
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        handleNewChat();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNewChat]);

  const handleUpdateConversation = async (updates: Partial<Conversation>, targetId?: string) => {
    const convId = targetId || activeConversationId;
    if (!convId) return;

    setConversations((prev) => {
      const next = prev.map((c) =>
        c.id === convId ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c
      );
      if (isLocalMode) {
        const updatedConv = next.find((c) => c.id === convId);
        if (updatedConv) {
          saveGuestConversation(updatedConv);
        }
      }
      return next;
    });

    if (!isLocalMode) {
      try {
        await fetch(`/api/conversations/${convId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        });
      } catch (err) {
        console.error('Failed to update conversation on server:', err);
      }
    }
  };

  const handleRenameConversation = async (id: string, newTitle: string) => {
    setConversations((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c));
      if (isLocalMode) {
        const updated = next.find((c) => c.id === id);
        if (updated) saveGuestConversation(updated);
      }
      return next;
    });

    if (!isLocalMode) {
      try {
        await fetch(`/api/conversations/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: newTitle }),
        });
      } catch (err) {
        console.error('Failed to rename conversation:', err);
      }
    }
  };

  const handleDeleteConversation = async (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      setActiveConversationId(null);
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem('openchatkit_active_conversation_id');
        } catch {}
      }
    }

    // Always remove from local storage cache so deleted chats never reappear on refresh
    deleteGuestConversation(id);

    if (!isLocalMode) {
      try {
        await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
      } catch (err) {
        console.error('Failed to delete conversation on server:', err);
      }
    }
  };

  const handleArchiveConversation = async (id: string, archived: boolean) => {
    setConversations((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, archived } : c));
      if (isLocalMode) {
        const updated = next.find((c) => c.id === id);
        if (updated) saveGuestConversation(updated);
      }
      return next;
    });

    if (!isLocalMode) {
      try {
        await fetch(`/api/conversations/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ archived }),
        });
      } catch (err) {
        console.error('Failed to archive conversation:', err);
      }
    }
  };

  const handleUpdateSettings = async (newSettings: Partial<UserSettings>) => {
    setUserSettings((prev) => {
      const merged = { ...prev, ...newSettings };
      if (isLocalMode && typeof window !== 'undefined') {
        try {
          localStorage.setItem('openchatkit_guest_settings', JSON.stringify(merged));
        } catch {}
      }
      return merged;
    });

    if (activeConversationId && (newSettings.defaultProvider || newSettings.defaultModel)) {
      const convUpdates: Partial<Conversation> = {
        ...(newSettings.defaultProvider ? { provider: newSettings.defaultProvider } : {}),
        ...(newSettings.defaultModel ? { model: newSettings.defaultModel } : {}),
      };
      handleUpdateConversation(convUpdates, activeConversationId);
    }

    if (!isLocalMode) {
      try {
        await fetch('/api/settings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSettings),
        });
      } catch (err) {
        console.error('Failed to persist settings:', err);
      }
    }
  };

  const handleSelectConversation = async (id: string) => {
    setActiveConversationId(id);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setSidebarOpen(false);
    }

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('openchatkit_active_conversation_id', id);
      } catch {}
    }

    if (!isLocalMode) {
      const existing = conversations.find((c) => c.id === id);
      if (!existing?.messages || existing.messages.length === 0) {
        try {
          const res = await fetch(`/api/conversations/${id}`);
          if (res.ok) {
            const fullConv = await res.json();
            setConversations((prev) =>
              prev.map((c) => (c.id === id ? { ...c, ...fullConv } : c))
            );
          }
        } catch (err) {
          console.error('Failed to load conversation messages:', err);
        }
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut({ callbackUrl: '/login' });
    } catch {
      window.location.href = '/login';
    }
  };

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-zinc-950 font-sans antialiased">
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onRenameConversation={handleRenameConversation}
        onDeleteConversation={handleDeleteConversation}
        onArchiveConversation={handleArchiveConversation}
        onOpenSettings={() => setSettingsOpen(true)}
        currentUser={currentUser}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
      />

      <ChatView
        conversation={activeConversation}
        onUpdateConversation={handleUpdateConversation}
        currentUser={currentUser}
        userSettings={userSettings}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        onNewChat={handleNewChat}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        currentUser={currentUser}
        settings={userSettings}
        onUpdateSettings={handleUpdateSettings}
        onSignOut={handleSignOut}
      />
    </div>
  );
}
