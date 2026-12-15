'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GitBranch, ArrowRight, Lock, Mail, User, Briefcase, AlertCircle } from 'lucide-react';

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Delivery Lead');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          role: role.trim() || 'Delivery Lead',
          password,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error?.message || 'Unable to create account.');
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Network error while creating your account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-app text-primary-color flex flex-col items-center justify-center p-6 selection:bg-brand selection:text-white">
      <div className="w-full max-w-md rounded-2xl border border-subtle bg-surface p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex w-12 h-12 rounded-xl bg-brand text-white items-center justify-center mx-auto shadow-sm">
            <GitBranch className="w-6 h-6" />
          </Link>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Create Your FlowTrack Account
          </h1>
          <p className="text-xs text-secondary-color">
            Start tracking stories, environments, and releases in your private workspace
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-secondary-color mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-muted-color absolute left-3 top-2.5" />
              <input
                type="text"
                required
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
              />
            </div>
          </div>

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
              Role
            </label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-muted-color absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Delivery Lead"
                value={role}
                onChange={(e) => setRole(e.target.value)}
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
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-secondary-color mb-1.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted-color absolute left-3 top-2.5" />
              <input
                type="password"
                required
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        <div className="text-center pt-2 text-xs text-secondary-color">
          Already have an account?{' '}
          <Link href="/login" className="text-brand hover:underline font-medium">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
