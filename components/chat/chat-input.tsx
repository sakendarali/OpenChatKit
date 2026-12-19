'use client';

import React, { useRef, useEffect } from 'react';
import { ArrowUp, Square, Sparkles } from 'lucide-react';
import { estimateTokenCount } from '@/lib/utils';

interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  isLoading: boolean;
  disabled?: boolean;
  placeholder?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  input,
  setInput,
  onSend,
  onStop,
  isLoading,
  disabled = false,
  placeholder = 'Ask anything or type a prompt...',
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(Math.max(scrollHeight, 48), 220)}px`;
    }
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && input.trim()) {
        onSend();
      }
    }
  };

  const estimatedTokens = estimateTokenCount(input);

  return (
    <div className="relative mx-auto w-full max-w-4xl px-4 sm:px-6">
      <div className="relative flex flex-col rounded-2xl border border-zinc-700/80 bg-zinc-900/90 shadow-2xl backdrop-blur-xl transition-all focus-within:border-blue-500/80 focus-within:ring-2 focus-within:ring-blue-500/20">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          rows={1}
          className="w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-[15px] text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
        />

        <div className="flex items-center justify-between px-3 pb-2.5 pt-1 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            {input.trim() ? (
              <span className="text-[11px] text-zinc-400 font-mono">
                {input.length} chars (~{estimatedTokens} tokens)
              </span>
            ) : (
              <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-mono text-zinc-400">
                  Enter
                </kbd>
                to send,
                <kbd className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-mono text-zinc-400">
                  Shift+Enter
                </kbd>
                newline
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {isLoading ? (
              <button
                type="button"
                onClick={onStop}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-600/90 text-white shadow-md transition hover:bg-red-500 active:scale-95"
                title="Stop generation"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!input.trim() || disabled}
                onClick={onSend}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md transition hover:bg-blue-500 active:scale-95 disabled:pointer-events-none disabled:opacity-40"
                title="Send message"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
      <p className="mt-2 text-center text-[11px] text-zinc-400">
        OpenChatKit can make mistakes. Verify critical facts and do not input sensitive secrets.
      </p>
    </div>
  );
};
