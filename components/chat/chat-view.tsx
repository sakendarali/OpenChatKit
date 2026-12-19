'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, Conversation, ProviderId, UserSettings } from '@/types';
import { ModelSelector } from './model-selector';
import { MessageItem } from './message-item';
import { ChatInput } from './chat-input';
import { WelcomeScreen } from './welcome-screen';
import { exportToMarkdown, exportToJSON, downloadFile } from '@/lib/export';
import { getGuestApiKey } from '@/lib/storage/local-chat';
import { DEMO_USER } from '@/lib/auth/demo';
import {
  Download,
  Share2,
  PanelLeft,
  Trash2,
  FileText,
  FileCode,
  Sparkles,
  Sliders,
} from 'lucide-react';

interface ChatViewProps {
  conversation: Conversation | null;
  onUpdateConversation: (updates: Partial<Conversation>, targetId?: string) => void;
  onSaveMessagePair?: (userMsg: ChatMessage, assistantMsg: ChatMessage) => void;
  currentUser: { id: string; name?: string | null; email?: string | null } | null;
  userSettings: UserSettings;
  onToggleSidebar: () => void;
  onNewChat: () => Conversation | void;
  onOpenSettings?: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  conversation,
  onUpdateConversation,
  currentUser,
  userSettings,
  onToggleSidebar,
  onNewChat,
  onOpenSettings,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(conversation?.messages || []);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const selectedProvider: ProviderId =
    conversation?.provider || userSettings.defaultProvider || 'openai';
  const selectedModel: string =
    conversation?.model || userSettings.defaultModel || 'gpt-6.2-sol';

  useEffect(() => {
    setMessages(conversation?.messages || []);
  }, [conversation?.id, conversation?.messages]);

  // Auto-scroll to bottom on new messages or streaming chunks
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleModelSelect = (provider: ProviderId, modelId: string) => {
    onUpdateConversation({ provider, model: modelId });
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setMessages((prev) =>
      prev.map((m) => (m.status === 'streaming' ? { ...m, status: 'complete' } : m))
    );
  };

  const handleSend = async (overrideContent?: string) => {
    const textToSend = (overrideContent ?? input).trim();
    if (!textToSend || isLoading) return;

    if (!overrideContent) {
      setInput('');
    }

    const userMessage: ChatMessage = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      role: 'user',
      content: textToSend,
      createdAt: new Date().toISOString(),
    };

    const assistantPlaceholderId = `asst_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const assistantMessage: ChatMessage = {
      id: assistantPlaceholderId,
      role: 'assistant',
      content: '',
      status: 'streaming',
      createdAt: new Date().toISOString(),
    };

    const existingConv = conversation;
    const activeConv = existingConv || (onNewChat() as Conversation | undefined);
    const targetConvId = activeConv?.id;
    const shouldUpdateTitle =
      (!existingConv || existingConv.title === 'New Chat') && messages.length === 0;
    const generatedTitle = textToSend.slice(0, 32);

    const updatedMessages = [...messages, userMessage];
    setMessages([...updatedMessages, assistantMessage]);
    setIsLoading(true);

    if (targetConvId) {
      onUpdateConversation(
        {
          messages: [...updatedMessages, assistantMessage],
          ...(shouldUpdateTitle ? { title: generatedTitle } : {}),
        },
        targetConvId
      );
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      // Resolve client header key for guest or demo mode
      const guestKey = !currentUser || currentUser.id === DEMO_USER.id ? getGuestApiKey(selectedProvider) : null;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (guestKey) {
        headers['x-user-api-key'] = guestKey;
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          conversationId: conversation?.id,
          provider: selectedProvider,
          model: selectedModel,
          messages: updatedMessages
            .filter((m) => m.status !== 'error' && m.content.trim().length > 0)
            .map((m) => ({ role: m.role, content: m.content })),
          systemPrompt: conversation?.systemPrompt || userSettings.systemPrompt,
          temperature: Number.isFinite(Number(userSettings.temperature))
            ? Number(userSettings.temperature)
            : 0.7,
          maxTokens: Number.isFinite(Number(userSettings.maxTokens))
            ? Math.round(Number(userSettings.maxTokens))
            : 2048,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const detailText = errorData.details
          ? Object.values(errorData.details).flat().filter(Boolean).join('; ')
          : '';
        throw new Error(
          detailText || errorData.error || `Request failed with status ${response.status}`
        );
      }

      if (!response.body) {
        throw new Error('No readable stream received from server');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulatedContent = '';
      let usageData: { promptTokens?: number; completionTokens?: number; totalTokens?: number } | undefined;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;

          try {
            const parsed = JSON.parse(trimmed.slice(6));

            if (parsed.error) {
              throw new Error(parsed.error);
            }

            if (parsed.content) {
              accumulatedContent += parsed.content;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantPlaceholderId
                    ? { ...m, content: accumulatedContent, status: 'streaming' }
                    : m
                )
              );
            }

            if (parsed.usage) {
              usageData = parsed.usage;
            }

            if (parsed.done) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantPlaceholderId
                    ? {
                        ...m,
                        content: accumulatedContent,
                        status: 'complete',
                        promptTokens: usageData?.promptTokens,
                        completionTokens: usageData?.completionTokens,
                        totalTokens: usageData?.totalTokens,
                      }
                    : m
                )
              );
            }
          } catch (jsonErr: any) {
            if (jsonErr.message && !jsonErr.message.includes('JSON')) {
              throw jsonErr;
            }
          }
        }
      }

      // Mark final assistant message complete and persist history
      const finalAssistantMessage: ChatMessage = {
        ...assistantMessage,
        content: accumulatedContent,
        status: 'complete',
        promptTokens: usageData?.promptTokens,
        completionTokens: usageData?.completionTokens,
        totalTokens: usageData?.totalTokens,
      };
      const finalMessages = [...updatedMessages, finalAssistantMessage];
      setMessages(finalMessages);

      if (targetConvId) {
        onUpdateConversation(
          {
            messages: finalMessages,
            ...(shouldUpdateTitle ? { title: generatedTitle } : {}),
          },
          targetConvId
        );
      }
    } catch (err: unknown) {
      if ((err as any)?.name === 'AbortError') {
        // User deliberately aborted
        return;
      }
      const errorMsg = err instanceof Error ? err.message : 'Unknown communication error';
      const errorAssistantMessage: ChatMessage = {
        ...assistantMessage,
        content: errorMsg,
        status: 'error',
        error: errorMsg,
      };
      const errorMessages = [...updatedMessages, errorAssistantMessage];
      setMessages(errorMessages);
      if (targetConvId) {
        onUpdateConversation({ messages: errorMessages }, targetConvId);
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleEditMessage = (messageId: string, newContent: string) => {
    const idx = messages.findIndex((m) => m.id === messageId);
    if (idx === -1) return;

    // Prune subsequent messages to regenerate branch
    const sliced = messages.slice(0, idx);
    setMessages(sliced);
    handleSend(newContent);
  };

  const handleRegenerate = () => {
    if (messages.length === 0) return;
    const lastUserIdx = [...messages].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;

    const actualIdx = messages.length - 1 - lastUserIdx;
    const userMsg = messages[actualIdx];
    const sliced = messages.slice(0, actualIdx);
    setMessages(sliced);
    handleSend(userMsg.content);
  };

  const handleDeleteMessage = (messageId: string) => {
    const filtered = messages.filter((m) => m.id !== messageId);
    setMessages(filtered);
    if (conversation?.id) {
      onUpdateConversation({ messages: filtered }, conversation.id);
    }
  };

  const handleExportMarkdown = () => {
    if (!conversation) return;
    const md = exportToMarkdown(conversation, messages);
    downloadFile(md, `${conversation.title.replace(/[^a-z0-9]/gi, '_')}.md`, 'text/markdown');
    setShowExportMenu(false);
  };

  const handleExportJSON = () => {
    if (!conversation) return;
    const json = exportToJSON(conversation, messages);
    downloadFile(json, `${conversation.title.replace(/[^a-z0-9]/gi, '_')}.json`, 'application/json');
    setShowExportMenu(false);
  };

  return (
    <div className="flex h-screen flex-1 flex-col overflow-hidden bg-zinc-950 text-zinc-100">
      {/* Top Navbar */}
      <header className="flex h-14 items-center justify-between border-b border-zinc-800/80 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
            title="Toggle Sidebar"
          >
            <PanelLeft className="h-4 w-4" />
          </button>

          <ModelSelector
            selectedProvider={selectedProvider}
            selectedModel={selectedModel}
            onSelect={handleModelSelect}
            disabled={isLoading}
          />
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <div className="relative">
              <button
                onClick={() => setShowExportMenu((prev) => !prev)}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition"
                title="Export Conversation"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Export</span>
              </button>

              {showExportMenu && (
                <div className="absolute right-0 mt-2 z-50 w-48 rounded-xl border border-zinc-700 bg-zinc-950 p-1.5 shadow-xl">
                  <button
                    onClick={handleExportMarkdown}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition"
                  >
                    <FileText className="h-4 w-4 text-blue-400" />
                    Export as Markdown
                  </button>
                  <button
                    onClick={handleExportJSON}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition"
                  >
                    <FileCode className="h-4 w-4 text-emerald-400" />
                    Export as JSON
                  </button>
                </div>
              )}
            </div>
          )}

          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition"
              title="Open Settings"
            >
              <Sliders className="h-3.5 w-3.5 text-zinc-400" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          )}

          <button
            onClick={onNewChat}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition"
            title="Start New Chat"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </div>
      </header>

      {/* Main Conversation Scrollable Area */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <WelcomeScreen
            provider={selectedProvider}
            model={selectedModel}
            onSelectPrompt={(prompt) => {
              setInput(prompt);
            }}
          />
        ) : (
          <div className="mx-auto max-w-4xl py-6 space-y-1">
            {messages.map((msg, i) => (
              <MessageItem
                key={msg.id}
                message={msg}
                isLastAssistant={i === messages.length - 1 && msg.role === 'assistant'}
                onEdit={handleEditMessage}
                onRegenerate={handleRegenerate}
                onDelete={handleDeleteMessage}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Bottom Chat Composer */}
      <div className="border-t border-zinc-800/60 bg-gradient-to-t from-zinc-950 via-zinc-950/90 to-transparent pb-4 pt-3">
        <ChatInput
          input={input}
          setInput={setInput}
          onSend={() => handleSend()}
          onStop={handleStop}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};
