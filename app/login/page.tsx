'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GitBranch, ArrowRight, Lock, Mail } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-app text-primary-color flex flex-col items-center justify-center p-6 selection:bg-brand selection:text-white">
      <div className="w-full max-w-md rounded-2xl border border-subtle bg-surface p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-brand text-white flex items-center justify-center mx-auto shadow-sm">
            <GitBranch className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Sign In to FlowTrack
          </h1>
          <p className="text-xs text-secondary-color">
            Personal software development delivery command center
          </p>
        </div>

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
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand text-white font-semibold text-xs shadow-md hover:opacity-95 transition-opacity"
            >
              <span>Sign In & Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        <div className="text-center pt-2">
          <Link
            href="/dashboard"
            className="text-xs text-brand hover:underline font-medium"
          >
            Direct Guest Access to Command Center →
          </Link>
        </div>
      </div>
    </div>
  );
}
