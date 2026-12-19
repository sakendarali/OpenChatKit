import React from 'react';
import Link from 'next/link';
import { getAllProviders } from '@/lib/ai/registry';
import {
  Sparkles,
  ArrowRight,
  Cpu,
  Shield,
  Zap,
  Terminal,
  History,
  Globe,
  Lock,
  CheckCircle2,
  Github,
  MessageSquare,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Cpu,
    title: 'Multi-Provider Architecture',
    description:
      'Switch seamlessly between Google Gemini, OpenAI, Anthropic Claude, and OpenRouter from a single unified workspace.',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/20',
  },
  {
    icon: Shield,
    title: 'AES-256-GCM Encryption',
    description:
      'API keys stored in your database are encrypted at rest with AES-256-GCM, or kept locally in browser storage.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
  },
  {
    icon: Zap,
    title: 'Real-Time Streaming',
    description:
      'Low-latency token streaming via Server-Sent Events with instant stop generation and response controls.',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10 border-amber-500/20',
  },
  {
    icon: History,
    title: 'Persistent Chat History',
    description:
      'Organize conversations with instant search, rename, archive, delete, and one-click Markdown or JSON export.',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10 border-indigo-500/20',
  },
  {
    icon: Terminal,
    title: 'Full Markdown & Code',
    description:
      'Clean syntax-highlighted code blocks with automatic language detection, tables, and one-click copy buttons.',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10 border-purple-500/20',
  },
  {
    icon: Globe,
    title: 'Guest, Demo & Account Modes',
    description:
      'Start immediately in local browser storage, use one-click Demo Login, or connect PostgreSQL for multi-device sync.',
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10 border-cyan-500/20',
  },
];

export default function HomeLandingPage() {
  const providers = getAllProviders();

  return (
    <div className="min-h-screen overflow-x-hidden bg-zinc-950 text-zinc-100 selection:bg-blue-600/30">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-900/30">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="truncate text-base sm:text-lg font-bold tracking-tight text-white">OpenChatKit</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-zinc-400 md:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#providers" className="transition hover:text-white">
              Providers
            </a>
            <a href="#security" className="transition hover:text-white">
              Security
            </a>
            <a
              href="https://github.com/sakendarali/OpenChatKit"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 transition hover:text-white"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/login"
              className="whitespace-nowrap rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800 hover:text-white"
            >
              Sign In
            </Link>
            <Link
              href="/chat"
              className="inline-flex whitespace-nowrap items-center gap-1 sm:gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-semibold text-white shadow-lg shadow-blue-900/25 transition hover:from-blue-500 hover:to-indigo-500"
            >
              <span className="sm:hidden">Chat</span>
              <span className="hidden sm:inline">Launch Chat</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-800/60">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.16),_transparent_60%)]" />
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-medium text-blue-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Open-Source Multi-Provider AI Chat Platform</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl leading-[1.12]">
              One Workspace for{' '}
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Every Frontier AI
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm text-zinc-400 sm:text-base leading-relaxed">
              Chat with Google Gemini, OpenAI, Anthropic Claude, and OpenRouter using your own API
              keys. Fast streaming, encrypted storage, markdown rendering, and full conversation
              control — built with Next.js 14 and TypeScript.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/chat"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-blue-900/30 transition hover:from-blue-500 hover:to-indigo-500 sm:w-auto"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Start Chatting</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/80 px-6 py-3 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800 hover:text-white sm:w-auto"
              >
                <span>Demo Login</span>
              </Link>
              <a
                href="https://github.com/sakendarali/OpenChatKit"
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 px-5 py-3 text-sm font-medium text-zinc-400 transition hover:border-zinc-700 hover:text-white sm:w-auto"
              >
                <Github className="h-4 w-4" />
                <span>View Source</span>
              </a>
            </div>
          </div>

          {/* App Preview Card */}
          <div className="mx-auto mt-14 max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950/80 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
              </div>
              <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-700/80 bg-zinc-900 px-3 py-1 text-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-zinc-400">Google Gemini:</span>
                <span className="font-semibold text-white">Gemini 4 Carbon</span>
              </div>
              <div className="text-[11px] text-zinc-500">OpenChatKit</div>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              <div className="flex justify-end">
                <div className="max-w-lg rounded-2xl rounded-tr-sm bg-blue-600/20 border border-blue-500/30 px-4 py-2.5 text-sm text-zinc-100">
                  Compare Gemini, OpenAI, and Claude inside one clean open-source interface.
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="max-w-2xl rounded-2xl rounded-tl-sm border border-zinc-800 bg-zinc-950/70 px-4 py-3 text-sm text-zinc-300 space-y-2">
                  <div className="text-xs font-semibold text-blue-400">OpenChatKit</div>
                  <p>
                    Add your API keys once in Settings. OpenChatKit automatically switches to your
                    configured provider, hides unconfigured models, streams responses in real time,
                    and keeps your chat history searchable.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Providers */}
      <section id="providers" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Supported AI Providers
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Configure only the keys you use — OpenChatKit automatically filters the model selector
            to your active providers.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {providers.map((provider) => (
            <div
              key={provider.id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 transition hover:border-zinc-700 hover:bg-zinc-900/70"
            >
              <div>
                <h3 className="text-base font-semibold text-white">{provider.name}</h3>
                <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                  {provider.description}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-zinc-800/80 pt-3">
                {provider.models.slice(0, 3).map((model) => (
                  <span
                    key={model.id}
                    className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-0.5 text-[10px] font-medium text-zinc-300"
                  >
                    {model.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="border-y border-zinc-800/60 bg-zinc-900/20">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Built for Speed, Control & Simplicity
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Everything you need for daily AI workflows without vendor lock-in.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-zinc-800/80 bg-zinc-950/60 p-5 transition hover:border-zinc-700"
                >
                  <div
                    className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border ${feature.bg}`}
                  >
                    <Icon className={`h-5 w-5 ${feature.color}`} />
                  </div>
                  <h3 className="text-sm font-semibold text-white">{feature.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900/80 to-zinc-950 p-8 sm:p-12">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
            <div>
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                <Lock className="h-3.5 w-3.5" />
                <span>Privacy First</span>
              </div>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">
                Your Keys. Your Data. Your Rules.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                OpenChatKit is MIT-licensed open-source software. Deploy it on your own Vercel
                account or run it locally with complete transparency.
              </p>
            </div>

            <div className="space-y-3">
              {[
                'AES-256-GCM encryption for stored API keys at rest',
                'Server-side streaming proxy — credentials are never exposed in logs',
                'Local browser storage mode for instant zero-database usage',
                'Export conversations anytime in Markdown or JSON',
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 rounded-xl border border-zinc-800/80 bg-zinc-950/60 px-4 py-3 text-xs text-zinc-300"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-zinc-800/60 bg-zinc-900/20">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Ready to start chatting?
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Open the workspace right away or sign in with the one-click demo account.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/chat"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-500"
            >
              <span>Open Chat</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-6 py-3 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800"
            >
              <span>Create Account</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/80 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-zinc-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span className="font-medium text-zinc-300">OpenChatKit</span>
            <span>· MIT License</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/chat" className="transition hover:text-zinc-300">
              Chat
            </Link>
            <Link href="/login" className="transition hover:text-zinc-300">
              Sign In
            </Link>
            <Link href="/register" className="transition hover:text-zinc-300">
              Register
            </Link>
            <a
              href="https://github.com/sakendarali/OpenChatKit"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-zinc-300"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
