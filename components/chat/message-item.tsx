'use client';

import React, { useState } from 'react';
import { ChatMessage } from '@/types';
import { MarkdownRenderer } from './markdown';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import {
  Copy,
  Check,
  RotateCcw,
  Pencil,
  Trash2,
  Bot,
  User,
  AlertCircle,
  Zap,
} from 'lucide-react';

interface MessageItemProps {
  message: ChatMessage;
  isLastAssistant?: boolean;
  onEdit?: (messageId: string, newContent: string) => void;
  onRegenerate?: () => void;
  onDelete?: (messageId: string) => void;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  isLastAssistant,
  onEdit,
  onRegenerate,
  onDelete,
}) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const handleSaveEdit = () => {
    if (editContent.trim() && editContent !== message.content) {
      onEdit?.(message.id, editContent.trim());
    }
    setIsEditing(false);
  };

  return (
    <div
      className={`group relative flex w-full gap-4 px-4 py-5 transition-colors sm:px-6 md:px-8 ${
        isUser ? 'bg-transparent' : 'bg-zinc-900/40 border-y border-zinc-800/40'
      }`}
    >
      {/* Avatar Icon */}
      <div className="flex-shrink-0 pt-0.5">
        {isUser ? (
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md">
            <User className="h-4 w-4" />
          </div>
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white shadow-md">
            <Bot className="h-4 w-4" />
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-semibold text-zinc-300">
            {isUser ? 'You' : 'OpenChatKit'}
          </span>
          <span className="text-[11px] text-zinc-500">
            {formatDate(message.createdAt)}
          </span>
          {message.totalTokens ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800/80 px-2 py-0.5 text-[10px] text-zinc-400 font-mono">
              <Zap className="h-2.5 w-2.5 text-amber-400" />
              {message.totalTokens} tokens
            </span>
          ) : null}
        </div>

        {/* Editing or Displaying */}
        {isEditing ? (
          <div className="mt-2 space-y-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={handleSaveEdit}>
                Save & Resubmit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditContent(message.content);
                  setIsEditing(false);
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-zinc-100">
            {message.status === 'error' ? (
              <div className="flex items-start gap-2 rounded-lg border border-red-900/50 bg-red-950/20 p-3 text-sm text-red-400">
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium">Error generating response</p>
                  <p className="text-xs text-red-300/80 mt-1">{message.error || message.content}</p>
                </div>
              </div>
            ) : (
              <div className="relative">
                <MarkdownRenderer content={message.content} />
                {message.status === 'streaming' && (
                  <span className="inline-block h-4 w-2 ml-1 bg-blue-500 animate-pulse rounded-sm align-middle" />
                )}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons Toolbar */}
        {!isEditing && (
          <div className="mt-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 sm:gap-2">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition"
              title="Copy message"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-[11px] text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span className="text-[11px]">Copy</span>
                </>
              )}
            </button>

            {isUser && onEdit && (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition"
                title="Edit message"
              >
                <Pencil className="h-3 w-3" />
                <span className="text-[11px]">Edit</span>
              </button>
            )}

            {!isUser && isLastAssistant && onRegenerate && (
              <button
                onClick={onRegenerate}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition"
                title="Regenerate response"
              >
                <RotateCcw className="h-3 w-3" />
                <span className="text-[11px]">Regenerate</span>
              </button>
            )}

            {onDelete && (
              <button
                onClick={() => onDelete(message.id)}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-400 hover:bg-red-950/40 hover:text-red-400 transition"
                title="Delete message"
              >
                <Trash2 className="h-3 w-3" />
                <span className="text-[11px]">Delete</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
