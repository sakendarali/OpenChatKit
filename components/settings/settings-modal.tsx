'use client';

import React, { useState, useEffect } from 'react';
import { ProviderId, UserSettings, ProviderDefinition } from '@/types';
import { getAllProviders, getDefaultModel, PROVIDERS } from '@/lib/ai/registry';
import { DEMO_USER } from '@/lib/auth/demo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  X,
  Sliders,
  Key,
  Palette,
  ShieldCheck,
  User,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  ExternalLink,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: { id: string; name?: string | null; email?: string | null } | null;
  settings: UserSettings;
  onUpdateSettings: (newSettings: Partial<UserSettings>) => Promise<void>;
  onSignOut?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  settings,
  onUpdateSettings,
  onSignOut,
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'providers' | 'appearance' | 'privacy' | 'account'>('general');
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Provider keys management state
  const [providers, setProviders] = useState<(ProviderDefinition & { hasKey?: boolean; isUserKey?: boolean; isServerKey?: boolean })[]>([]);
  const [keyInputs, setKeyInputs] = useState<Record<string, string>>({});
  const [keySaving, setKeySaving] = useState<Record<string, boolean>>({});
  const [keyStatus, setKeyStatus] = useState<Record<string, { success?: boolean; message?: string }>>({});

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (isOpen) {
      fetchProviders();
    }
  }, [isOpen]);

  const fetchProviders = async () => {
    try {
      const res = await fetch('/api/providers');
      if (res.ok) {
        const data = await res.json();
        const { getGuestApiKey } = await import('@/lib/storage/local-chat');
        const enriched = data.map((p: any) => {
          const guestKey = getGuestApiKey(p.id);
          return {
            ...p,
            hasKey: Boolean(p.hasKey || guestKey),
            isUserKey: Boolean(p.isUserKey || guestKey),
          };
        });
        setProviders(enriched);

        // Auto-align General Default AI Provider & Model to a configured provider
        const configured = enriched.filter((p: any) => p.hasKey);
        if (configured.length > 0 && !configured.some((p: any) => p.id === settings.defaultProvider)) {
          const targetProvider = configured[0].id as ProviderId;
          const defaultModel = getDefaultModel(targetProvider);
          setLocalSettings((prev) => ({
            ...prev,
            defaultProvider: targetProvider,
            defaultModel: defaultModel.id,
          }));
          onUpdateSettings({
            defaultProvider: targetProvider,
            defaultModel: defaultModel.id,
          });
        }
      }
    } catch (err) {
      console.error('Failed to load providers:', err);
    }
  };

  if (!isOpen) return null;

  const handleSaveGeneral = async () => {
    setSavingSettings(true);
    try {
      await onUpdateSettings(localSettings);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveKey = async (providerId: ProviderId) => {
    const key = keyInputs[providerId]?.trim();
    if (!key) return;

    setKeySaving((prev) => ({ ...prev, [providerId]: true }));
    setKeyStatus((prev) => ({ ...prev, [providerId]: {} }));

    try {
      if (currentUser && currentUser.id !== DEMO_USER.id) {
        // Save to database
        const res = await fetch('/api/providers/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: providerId, apiKey: key }),
        });
        const data = await res.json();
        if (res.ok) {
          const defaultModel = getDefaultModel(providerId);
          setLocalSettings((prev) => ({
            ...prev,
            defaultProvider: providerId,
            defaultModel: defaultModel.id,
          }));
          await onUpdateSettings({
            defaultProvider: providerId,
            defaultModel: defaultModel.id,
          });
          setKeyStatus((prev) => ({
            ...prev,
            [providerId]: {
              success: true,
              message: `Key saved & active model set to ${defaultModel.name}.`,
            },
          }));
          setKeyInputs((prev) => ({ ...prev, [providerId]: '' }));
          await fetchProviders();
          window.dispatchEvent(new Event('openchatkit:providers-updated'));
        } else {
          setKeyStatus((prev) => ({
            ...prev,
            [providerId]: { success: false, message: data.error || 'Failed to save key' },
          }));
        }
      } else {
        // Guest / Demo mode: save to local storage
        const { setGuestApiKey } = await import('@/lib/storage/local-chat');
        setGuestApiKey(providerId, key);
        const defaultModel = getDefaultModel(providerId);
        setLocalSettings((prev) => ({
          ...prev,
          defaultProvider: providerId,
          defaultModel: defaultModel.id,
        }));
        await onUpdateSettings({
          defaultProvider: providerId,
          defaultModel: defaultModel.id,
        });
        setKeyStatus((prev) => ({
          ...prev,
          [providerId]: {
            success: true,
            message: `Key saved & active model set to ${defaultModel.name}.`,
          },
        }));
        setKeyInputs((prev) => ({ ...prev, [providerId]: '' }));
        await fetchProviders();
        window.dispatchEvent(new Event('openchatkit:providers-updated'));
      }
    } finally {
      setKeySaving((prev) => ({ ...prev, [providerId]: false }));
    }
  };

  const handleDeleteKey = async (providerId: ProviderId) => {
    if (!confirm(`Are you sure you want to remove the API key for ${providerId.toUpperCase()}?`)) return;

    try {
      if (currentUser && currentUser.id !== DEMO_USER.id) {
        await fetch(`/api/providers/config/${providerId}`, { method: 'DELETE' });
      } else {
        const { removeGuestApiKey } = await import('@/lib/storage/local-chat');
        removeGuestApiKey(providerId);
      }
      setKeyStatus((prev) => ({
        ...prev,
        [providerId]: { success: true, message: 'Key removed.' },
      }));
      fetchProviders();
      window.dispatchEvent(new Event('openchatkit:providers-updated'));
    } catch (err) {
      console.error('Failed to remove key:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 sm:p-4 backdrop-blur-sm">
      <div className="relative flex h-[92dvh] sm:h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-700/80 bg-zinc-950 text-zinc-100 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 sm:px-6 py-3 sm:py-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Sliders className="h-5 w-5 text-blue-400" />
            Settings
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content with Responsive Tabs */}
        <div className="flex flex-1 flex-col sm:flex-row overflow-hidden">
          {/* Sidebar / Mobile Top Nav */}
          <div className="flex sm:flex-col w-full sm:w-48 shrink-0 overflow-x-auto sm:overflow-x-visible border-b sm:border-b-0 sm:border-r border-zinc-800 p-2 sm:p-3 gap-1 sm:space-y-1 sm:gap-0 bg-zinc-900/30">
            <button
              onClick={() => setActiveTab('general')}
              className={`flex shrink-0 sm:w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition ${
                activeTab === 'general' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
              }`}
            >
              <Sliders className="h-4 w-4" />
              General
            </button>
            <button
              onClick={() => setActiveTab('providers')}
              className={`flex shrink-0 sm:w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition ${
                activeTab === 'providers' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
              }`}
            >
              <Key className="h-4 w-4" />
              AI Providers
            </button>
            <button
              onClick={() => setActiveTab('appearance')}
              className={`flex shrink-0 sm:w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition ${
                activeTab === 'appearance' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
              }`}
            >
              <Palette className="h-4 w-4" />
              Appearance
            </button>
            <button
              onClick={() => setActiveTab('privacy')}
              className={`flex shrink-0 sm:w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition ${
                activeTab === 'privacy' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Security & Privacy
            </button>
            <button
              onClick={() => setActiveTab('account')}
              className={`flex shrink-0 sm:w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap transition ${
                activeTab === 'account' ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
              }`}
            >
              <User className="h-4 w-4" />
              Account
            </button>
          </div>

          {/* Tab Body */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 space-y-6">
            {/* GENERAL TAB */}
            {activeTab === 'general' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-semibold text-white">Default AI Provider & Model</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Select your preferred provider and model for newly initialized conversations.
                  </p>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-zinc-300">Default Provider</label>
                      <select
                        value={localSettings.defaultProvider}
                        onChange={(e) => {
                          const prov = e.target.value as ProviderId;
                          setLocalSettings((prev) => ({
                            ...prev,
                            defaultProvider: prov,
                            defaultModel: PROVIDERS[prov]?.models[0]?.id || 'gpt-6.2-sol',
                          }));
                        }}
                        className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {getAllProviders().map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-zinc-300">Default Model</label>
                      <select
                        value={localSettings.defaultModel}
                        onChange={(e) =>
                          setLocalSettings((prev) => ({ ...prev, defaultModel: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {(PROVIDERS[localSettings.defaultProvider] || PROVIDERS.openai).models.map(
                          (m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="border-t border-zinc-800 pt-5">
                  <label className="text-xs font-semibold text-zinc-300">System Instructions (Prompt)</label>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Custom persistent instructions prepended to the AI context.
                  </p>
                  <textarea
                    rows={4}
                    value={localSettings.systemPrompt || ''}
                    onChange={(e) =>
                      setLocalSettings((prev) => ({ ...prev, systemPrompt: e.target.value }))
                    }
                    placeholder="e.g. You are an expert TypeScript engineer. Always write clean, modular, and type-safe code."
                    className="mt-2 w-full rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>

                <div className="border-t border-zinc-800 pt-5 space-y-4">
                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-zinc-300">Temperature</span>
                      <span className="font-mono text-blue-400">{localSettings.temperature}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="2"
                      step="0.05"
                      value={localSettings.temperature}
                      onChange={(e) =>
                        setLocalSettings((prev) => ({
                          ...prev,
                          temperature: parseFloat(e.target.value),
                        }))
                      }
                      className="mt-2 w-full accent-blue-500"
                    />
                    <div className="flex justify-between text-[10px] text-zinc-500">
                      <span>0.0 (Precise / Deterministic)</span>
                      <span>2.0 (Creative / Exploratory)</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-zinc-300">Max Tokens</span>
                      <span className="font-mono text-blue-400">{localSettings.maxTokens}</span>
                    </div>
                    <input
                      type="range"
                      min="256"
                      max="16384"
                      step="256"
                      value={localSettings.maxTokens}
                      onChange={(e) =>
                        setLocalSettings((prev) => ({
                          ...prev,
                          maxTokens: parseInt(e.target.value),
                        }))
                      }
                      className="mt-2 w-full accent-blue-500"
                    />
                  </div>
                </div>

                <Button onClick={handleSaveGeneral} disabled={savingSettings}>
                  {savingSettings ? 'Saving...' : 'Save Preferences'}
                </Button>
              </div>
            )}

            {/* AI PROVIDERS & API KEYS TAB */}
            {activeTab === 'providers' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-semibold text-white">AI Provider Keys</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Connect your API keys. Stored keys are encrypted with AES-256-GCM and never exposed to the client.
                  </p>
                </div>

                <div className="space-y-4">
                  {getAllProviders().map((p) => {
                    const status = keyStatus[p.id];
                    const isSaving = keySaving[p.id];
                    const providerInfo = providers.find((item) => item.id === p.id);
                    const isConfigured = providerInfo?.hasKey;

                    return (
                      <div
                        key={p.id}
                        className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 transition hover:border-zinc-700"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white text-sm">{p.name}</span>
                            {isConfigured ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                                <CheckCircle2 className="h-3 w-3" />
                                Configured
                              </span>
                            ) : (
                              <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-400">
                                Missing Key
                              </span>
                            )}
                          </div>
                          <a
                            href={p.docsUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] text-blue-400 hover:underline flex items-center gap-1"
                          >
                            Get Key <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>

                        <p className="text-xs text-zinc-400 mb-3">{p.description}</p>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <Input
                            type="password"
                            placeholder={isConfigured ? '•••••••••••••••• (Key Configured)' : p.keyPlaceholder}
                            value={keyInputs[p.id] || ''}
                            onChange={(e) =>
                              setKeyInputs((prev) => ({ ...prev, [p.id]: e.target.value }))
                            }
                            className="font-mono text-xs"
                          />
                          <Button
                            size="sm"
                            onClick={() => handleSaveKey(p.id)}
                            disabled={!keyInputs[p.id]?.trim() || isSaving}
                          >
                            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
                          </Button>
                          {isConfigured && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteKey(p.id)}
                              className="text-red-400 hover:text-red-300 hover:bg-red-950/30"
                              title="Delete stored key"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>

                        {status?.message && (
                          <div
                            className={`mt-2 flex items-center gap-1.5 text-xs ${
                              status.success ? 'text-emerald-400' : 'text-red-400'
                            }`}
                          >
                            {status.success ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <AlertCircle className="h-3.5 w-3.5" />
                            )}
                            <span>{status.message}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* APPEARANCE TAB */}
            {activeTab === 'appearance' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-semibold text-white">Appearance</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">Customize your interface theme.</p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {(['dark', 'light', 'system'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => {
                        setLocalSettings((prev) => ({ ...prev, theme: t }));
                        onUpdateSettings({ theme: t });
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl border p-4 text-xs font-medium capitalize transition ${
                        localSettings.theme === t
                          ? 'border-blue-500 bg-blue-500/10 text-white'
                          : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-white'
                      }`}
                    >
                      <Palette className="h-5 w-5 mb-2" />
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* PRIVACY & SECURITY TAB */}
            {activeTab === 'privacy' && (
              <div className="space-y-5 text-xs text-zinc-300 leading-relaxed">
                <div>
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-emerald-400" />
                    Security & Privacy Architecture
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    OpenChatKit is built with zero-trust principles for credentials and conversations.
                  </p>
                </div>

                <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
                  <h4 className="font-semibold text-zinc-100">1. AES-256-GCM Key Encryption</h4>
                  <p>
                    User API keys are encrypted at rest using industry-standard AES-256-GCM with unique initialization vectors (IV). Decryption keys are held strictly in server-side memory during active stream requests. Raw keys are never logged or returned to frontend browsers.
                  </p>
                </div>

                <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
                  <h4 className="font-semibold text-zinc-100">2. Server-to-Server Streaming</h4>
                  <p>
                    All communication with AI providers (OpenAI, Anthropic, Google, OpenRouter) occurs directly between your server and the provider endpoint. There are no intermediary third-party analytics proxies or tracking telemetry.
                  </p>
                </div>

                <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
                  <h4 className="font-semibold text-zinc-100">3. Guest Mode & Account Sync</h4>
                  <p>
                    When using OpenChatKit without an account, chat history is stored strictly in your browser&apos;s local storage. When you register or sign in, you can seamlessly synchronize your chat history with your private database account.
                  </p>
                </div>
              </div>
            )}

            {/* ACCOUNT TAB */}
            {activeTab === 'account' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-semibold text-white">Account Management</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">Manage your profile and session.</p>
                </div>

                {currentUser ? (
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-4">
                    <div>
                      <span className="text-xs text-zinc-500">Signed in as</span>
                      <p className="text-sm font-semibold text-white">{currentUser.name || 'User'}</p>
                      <p className="text-xs text-zinc-400">{currentUser.email}</p>
                    </div>

                    <Button variant="destructive" size="sm" onClick={onSignOut}>
                      Sign Out
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 space-y-3">
                    <p className="text-xs text-zinc-300">
                      You are currently using OpenChatKit in Guest Mode. Conversations are kept in your browser.
                    </p>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => (window.location.href = '/login')}>
                        Sign In
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => (window.location.href = '/register')}
                      >
                        Create Account
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
