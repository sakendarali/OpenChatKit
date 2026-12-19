'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ProviderId } from '@/types';
import { PROVIDERS, getAllProviders, getDefaultModel } from '@/lib/ai/registry';
import { getGuestApiKey } from '@/lib/storage/local-chat';
import { ChevronDown, Cpu, Layers } from 'lucide-react';

interface ModelSelectorProps {
  selectedProvider: ProviderId;
  selectedModel: string;
  onSelect: (provider: ProviderId, modelId: string) => void;
  disabled?: boolean;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedProvider,
  selectedModel,
  onSelect,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [configuredIds, setConfiguredIds] = useState<ProviderId[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const allProviders = getAllProviders();

  const refreshConfiguredProviders = useCallback(async () => {
    const configured = new Set<ProviderId>();

    // Check browser-stored keys (guest & demo mode)
    for (const p of allProviders) {
      if (getGuestApiKey(p.id)) {
        configured.add(p.id);
      }
    }

    // Check server/account configured keys
    try {
      const res = await fetch('/api/providers');
      if (res.ok) {
        const data = await res.json();
        for (const item of data) {
          if (item.hasKey) {
            configured.add(item.id as ProviderId);
          }
        }
      }
    } catch {}

    setConfiguredIds(Array.from(configured));
  }, []);

  useEffect(() => {
    refreshConfiguredProviders();
    window.addEventListener('openchatkit:providers-updated', refreshConfiguredProviders);
    return () => {
      window.removeEventListener('openchatkit:providers-updated', refreshConfiguredProviders);
    };
  }, [refreshConfiguredProviders]);

  useEffect(() => {
    if (isOpen) {
      refreshConfiguredProviders();
    }
  }, [isOpen, refreshConfiguredProviders]);

  // If one or more providers have keys configured, show only those and hide the rest
  const providers =
    configuredIds.length > 0
      ? allProviders.filter((p) => configuredIds.includes(p.id))
      : allProviders;

  // Auto-switch active selection if the current provider isn't configured after refresh
  useEffect(() => {
    if (configuredIds.length > 0 && !configuredIds.includes(selectedProvider)) {
      const targetProvider = configuredIds[0];
      const defaultModel = getDefaultModel(targetProvider);
      onSelect(targetProvider, defaultModel.id);
    }
  }, [configuredIds, selectedProvider, onSelect]);

  const effectiveProvider =
    configuredIds.length > 0 && !configuredIds.includes(selectedProvider)
      ? configuredIds[0]
      : selectedProvider;

  const currentProviderDef = PROVIDERS[effectiveProvider] || providers[0] || PROVIDERS.openai;
  const currentModelDef =
    currentProviderDef.models.find((m) => m.id === selectedModel) ||
    getDefaultModel(currentProviderDef.id);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex max-w-[calc(100vw-5rem)] sm:max-w-none items-center gap-2 rounded-xl border border-zinc-700/80 bg-zinc-900/90 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-zinc-100 shadow-sm transition hover:bg-zinc-800 disabled:opacity-50"
      >
        <span className="flex h-2 w-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
        <span className="hidden sm:inline text-zinc-400 font-semibold truncate">{currentProviderDef.name}:</span>
        <span className="font-semibold text-white truncate">{currentModelDef.name}</span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-2 z-50 w-[min(20rem,calc(100vw-2rem))] sm:w-80 rounded-2xl border border-zinc-700 bg-zinc-950 p-2 shadow-2xl backdrop-blur-xl">
          <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 border-b border-zinc-800/80 mb-1">
            <Cpu className="h-3.5 w-3.5 text-blue-400" />
            Select Model & Provider
          </div>

          <div className="max-h-[360px] overflow-y-auto space-y-3 p-1">
            {providers.map((p) => (
              <div key={p.id} className="space-y-1">
                <div className="px-2 pt-1 text-[11px] font-medium text-zinc-400 flex items-center gap-1">
                  <Layers className="h-3 w-3 text-indigo-400" />
                  {p.name}
                </div>
                <div className="space-y-1">
                  {p.models.map((m) => {
                    const isSelected = selectedProvider === p.id && selectedModel === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          onSelect(p.id, m.id);
                          setIsOpen(false);
                        }}
                        className={`w-full text-left rounded-lg px-2.5 py-2 transition flex items-start justify-between gap-2 ${
                          isSelected
                            ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40'
                            : 'hover:bg-zinc-800/80 text-zinc-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-medium text-white">{m.name}</span>
                            {m.recommended && (
                              <span className="rounded bg-blue-500/20 px-1 py-0.2 text-[9px] font-medium text-blue-400">
                                Recommended
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                            {m.description}
                          </p>
                        </div>
                        <span className="text-[10px] text-zinc-500 whitespace-nowrap mt-0.5">
                          {Math.round(m.contextWindow / 1000)}k ctx
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
