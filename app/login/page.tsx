'use client';

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, Loader2, AlertCircle, UserCheck, Mail, Lock, LogIn, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DEMO_USER } from '@/lib/auth/demo';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleDemoLogin = async () => {
    setError(null);
    setDemoLoading(true);

    try {
      const res = await signIn('credentials', {
        email: DEMO_USER.displayEmail,
        password: 'demo-click-login',
        demo: 'true',
        redirect: false,
      });

      if (res?.error) {
        setError(res.error);
      } else {
        router.push('/chat');
        router.refresh();
      }
    } catch {
      setError('An unexpected error occurred during demo login');
    } finally {
      setDemoLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError(res.error);
      } else {
        router.push('/chat');
        router.refresh();
      }
    } catch {
      setError('An unexpected error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center overflow-x-hidden bg-zinc-950 p-3 sm:p-4 text-zinc-100 selection:bg-blue-600/30">
      <div className="w-full max-w-md space-y-5 sm:space-y-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Back link */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </Link>
        </div>

        {/* Brand header */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">OpenChatKit</span>
          </Link>
          <h1 className="text-lg font-semibold text-zinc-200">Welcome Back</h1>
          <p className="mt-1 text-xs text-zinc-400">Sign in to sync your conversations and secure API keys.</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-900/50 bg-red-950/20 p-3 text-xs text-red-400">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-zinc-300">Email Address</label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <Input
                type="email"
                required
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-300">Password</label>
            </div>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <Input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <Button type="submit" className="w-full flex items-center justify-center gap-2" disabled={loading || demoLoading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                <span>Sign In</span>
              </>
            )}
          </Button>
        </form>

        <div className="space-y-3 border-t border-zinc-800 pt-4">
          <Button
            type="button"
            variant="secondary"
            className="w-full flex items-center justify-center gap-2 border border-blue-500/30 bg-blue-600/10 text-blue-300 hover:bg-blue-600/20 hover:text-blue-200"
            onClick={handleDemoLogin}
            disabled={loading || demoLoading}
          >
            {demoLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <UserCheck className="h-4 w-4" />
                <span>Demo Login: {DEMO_USER.name}</span>
              </>
            )}
          </Button>
          <p className="text-center text-[11px] text-zinc-500">
            Click to sign in as <span className="text-zinc-300">{DEMO_USER.displayEmail}</span> (no password required)
          </p>
        </div>

        <div className="relative border-t border-zinc-800 pt-4 text-center">
          <p className="text-xs text-zinc-400">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="font-semibold text-blue-400 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
