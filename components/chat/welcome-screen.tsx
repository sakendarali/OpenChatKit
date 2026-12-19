'use client';

import React from 'react';
import { PROMPT_TEMPLATES } from '@/lib/templates';
import { PromptTemplate, ProviderId } from '@/types';
import { Sparkles, Terminal, Shield, Cpu, MessageSquare } from 'lucide-react';

interface WelcomeScreenProps {
  provider: ProviderId;
  model: string;
  onSelectPrompt: (prompt: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onSelectPrompt,
}) => {
  return (
    <div className="flex min-h-full flex-col items-center justify-start px-4 pt-8 pb-12 text-center max-w-4xl mx-auto">
      {/* Brand Badge */}
      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-medium text-blue-400 backdrop-blur-md">
        <Sparkles className="h-3.5 w-3.5" />
        <span>Open-Source Multi-Provider AI Platform</span>
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl leading-normal py-1">
        Welcome to{' '}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 pb-1 inline-block">
          OpenChatKit
        </span>
      </h1>

      {/* Feature Highlights Grid */}
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-2xl text-left">
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-400">
            <Cpu className="h-4 w-4" />
            Multi-Provider Ready
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            OpenAI, Claude, Gemini & OpenRouter under a single seamless interface.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
            <Shield className="h-4 w-4" />
            AES-256 Encryption
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Your API keys are encrypted at rest with AES-GCM and never leaked to browsers.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-400">
            <Terminal className="h-4 w-4" />
            Full Markdown & Code
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Code syntax blocks, copy buttons, live streaming, and markdown tables.
          </p>
        </div>
      </div>

      {/* Quick Starter Templates */}
      <div className="mt-10 w-full text-left">
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5 text-blue-400" />
            Starter Prompts
          </span>
          <span className="text-[11px] text-zinc-400">Click to load</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {PROMPT_TEMPLATES.map((tmpl) => (
            <button
              key={tmpl.id}
              onClick={() => onSelectPrompt(tmpl.prompt)}
              className="group flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5 text-left transition hover:border-zinc-700 hover:bg-zinc-800/60"
            >
              <div>
                <span className="text-xs font-medium text-white group-hover:text-blue-400 transition">
                  {tmpl.title}
                </span>
                <p className="mt-1 text-xs text-zinc-400 line-clamp-2">
                  {tmpl.description}
                </p>
              </div>
              <span className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                {tmpl.category}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
