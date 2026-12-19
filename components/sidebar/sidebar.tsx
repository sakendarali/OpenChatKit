'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Conversation } from '@/types';
import { groupConversationsByDate } from '@/lib/utils';
import {
  MessageSquarePlus,
  Search,
  Sliders,
  Archive,
  Trash2,
  Edit2,
  Check,
  X,
  User,
  LogIn,
  PanelLeftClose,
  PanelLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onRenameConversation: (id: string, newTitle: string) => void;
  onDeleteConversation: (id: string) => void;
  onArchiveConversation: (id: string, archived: boolean) => void;
  onOpenSettings: () => void;
  currentUser: { id: string; name?: string | null; email?: string | null } | null;
  isOpen: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onRenameConversation,
  onDeleteConversation,
  onArchiveConversation,
  onOpenSettings,
  currentUser,
  isOpen,
  onToggle,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const filteredConversations = conversations.filter((c) => {
    const matchesArchived = showArchived ? c.archived : !c.archived;
    const matchesSearch = searchQuery
      ? c.title.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesArchived && matchesSearch;
  });

  const grouped = groupConversationsByDate(filteredConversations);

  const startRename = (conv: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(conv.id);
    setEditTitle(conv.title);
  };

  const saveRename = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (editTitle.trim()) {
      onRenameConversation(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onToggle}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Main Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-zinc-800 bg-zinc-950 text-zinc-300 transition-all duration-200 md:static ${
          isOpen ? 'translate-x-0 md:flex' : '-translate-x-full md:hidden'
        }`}
      >
        {/* Top Header: Logo & Mobile Close */}
        <div className="flex h-14 items-center justify-between border-b border-zinc-800/80 px-4">
          <Link href="/" className="flex items-center gap-2.5 hover:opacity-90 transition">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-bold tracking-tight text-white text-base">
              OpenChatKit
            </span>
          </Link>

          <button
            onClick={onToggle}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white md:hidden"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>

        {/* Action Controls: New Chat & Search */}
        <div className="p-3 space-y-2 border-b border-zinc-800/60">
          <button
            onClick={onNewChat}
            className="flex w-full items-center justify-between rounded-xl bg-blue-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-blue-500 active:scale-[0.98]"
          >
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="h-4 w-4" />
              <span>New Chat</span>
            </div>
            <kbd className="rounded bg-blue-700/60 px-1.5 py-0.5 text-[10px] font-mono text-blue-200">
              ⌘K
            </kbd>
          </button>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-4">
          {Object.keys(grouped).length === 0 ? (
            <div className="p-4 text-center text-xs text-zinc-500">
              {searchQuery ? 'No conversations found' : 'No conversations yet'}
            </div>
          ) : (
            Object.entries(grouped).map(([groupTitle, list]) => (
              <div key={groupTitle} className="space-y-0.5">
                <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {groupTitle}
                </div>
                {list.map((conv) => {
                  const isActive = activeConversationId === conv.id;
                  const isEditingThis = editingId === conv.id;

                  return (
                    <div
                      key={conv.id}
                      onClick={() => !isEditingThis && onSelectConversation(conv.id)}
                      className={`group relative flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium cursor-pointer transition ${
                        isActive
                          ? 'bg-zinc-800 text-white'
                          : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                      }`}
                    >
                      {isEditingThis ? (
                        <div className="flex items-center gap-1 w-full" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveRename(conv.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            autoFocus
                            className="w-full rounded bg-zinc-950 px-2 py-0.5 text-xs text-white focus:outline-none border border-zinc-700"
                          />
                          <button
                            onClick={(e) => saveRename(conv.id, e)}
                            className="p-1 text-emerald-400 hover:bg-zinc-800 rounded"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingId(null);
                            }}
                            className="p-1 text-zinc-400 hover:bg-zinc-800 rounded"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="truncate pr-2">{conv.title}</span>

                          {/* Hover Actions */}
                          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => startRename(conv, e)}
                              className="rounded p-1 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                              title="Rename"
                            >
                              <Edit2 className="h-3 w-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onArchiveConversation(conv.id, !conv.archived);
                              }}
                              className="rounded p-1 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                              title={conv.archived ? 'Unarchive' : 'Archive'}
                            >
                              <Archive className="h-3 w-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteConversation(conv.id);
                              }}
                              className="rounded p-1 text-zinc-400 hover:bg-red-950/40 hover:text-red-400"
                              title="Delete"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer Area: Archived Toggle, Settings & User Profile */}
        <div className="border-t border-zinc-800/80 p-3 space-y-1 bg-zinc-900/30">
          <button
            onClick={() => setShowArchived((prev) => !prev)}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              showArchived ? 'bg-zinc-800 text-blue-400' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Archive className="h-3.5 w-3.5" />
              <span>Archived Chats</span>
            </div>
            <ChevronRight className={`h-3 w-3 transition-transform ${showArchived ? 'rotate-90' : ''}`} />
          </button>

          <button
            onClick={onOpenSettings}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 transition"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Settings</span>
          </button>

          <div className="pt-1">
            {currentUser ? (
              <div
                onClick={onOpenSettings}
                className="flex items-center gap-2.5 rounded-lg p-2 text-xs hover:bg-zinc-900 cursor-pointer transition"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600/30 text-blue-400 font-semibold border border-blue-500/40">
                  {currentUser.name?.[0]?.toUpperCase() || <User className="h-3.5 w-3.5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white truncate">{currentUser.name || 'User'}</p>
                  <p className="text-[10px] text-zinc-500 truncate">{currentUser.email}</p>
                </div>
              </div>
            ) : (
              <a
                href="/login"
                className="flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900/80 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 transition"
              >
                <LogIn className="h-3.5 w-3.5 text-blue-400" />
                <span>Sign in / Sign up</span>
              </a>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
