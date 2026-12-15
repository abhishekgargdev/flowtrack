'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { GitBranch, ArrowRight, Lock, Mail, AlertCircle } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message || 'Invalid email or password.');
        return;
      }

      const safeRedirect = redirectTarget.startsWith('/') ? redirectTarget : '/dashboard';
      router.push(safeRedirect);
      router.refresh();
    } catch {
      setError('Network error while signing in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-subtle bg-surface p-8 shadow-2xl space-y-6">
      <div className="text-center space-y-2">
        <Link href="/" className="inline-flex w-12 h-12 rounded-xl bg-brand text-white items-center justify-center mx-auto shadow-sm">
          <GitBranch className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-bold tracking-tight text-primary-color">
          Sign In to FlowTrack
        </h1>
        <p className="text-xs text-secondary-color">
          Personal software development delivery command center
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-secondary-color mb-1.5">
            Work Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-muted-color absolute left-3 top-2.5" />
            <input
              type="email"
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-secondary-color mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-muted-color absolute left-3 top-2.5" />
            <input
              type="password"
              required
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand text-white font-semibold text-xs shadow-md hover:opacity-95 transition-opacity disabled:opacity-60 cursor-pointer"
          >
            <span>{submitting ? 'Signing In...' : 'Sign In & Continue'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

      <div className="text-center pt-2 text-xs text-secondary-color">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="text-brand hover:underline font-medium">
          Sign Up
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-app text-primary-color flex flex-col items-center justify-center p-6 selection:bg-brand selection:text-white">
      <Suspense fallback={<div className="text-xs text-muted-color">Loading sign-in form...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
