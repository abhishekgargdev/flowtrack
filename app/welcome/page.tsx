import React from 'react';
import Link from 'next/link';
import { GitBranch, ArrowRight, Layers, ShieldCheck, Check } from 'lucide-react';

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-app text-primary-color flex flex-col items-center justify-center p-6 selection:bg-brand selection:text-white">
      <div className="w-full max-w-md rounded-2xl border border-subtle bg-surface p-8 shadow-2xl text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-brand text-white flex items-center justify-center mx-auto shadow-md">
          <GitBranch className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-primary-color">
            FlowTrack
          </h1>
          <p className="text-sm font-semibold text-brand">
            Track every stage. Miss nothing. Ship on time.
          </p>
          <p className="text-xs text-secondary-color leading-relaxed pt-1">
            Your personal command center for tracking software delivery from discussion to production.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-surface-subtle border border-subtle text-left space-y-2 text-xs text-secondary-color">
          <div className="flex items-center gap-2 text-primary-color font-medium">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>12 Sequential Delivery Stages</span>
          </div>
          <div className="flex items-center gap-2 text-primary-color font-medium">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>DEV → UAT → N2P → PROD Tracking</span>
          </div>
          <div className="flex items-center gap-2 text-primary-color font-medium">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Daily Task List & Next Actions</span>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <Link
            href="/dashboard"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-brand text-white font-semibold text-sm shadow-md hover:opacity-95 transition-opacity"
          >
            <span>Continue to FlowTrack</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/login"
            className="block text-xs text-secondary-color hover:text-primary-color"
          >
            Sign in with credentials
          </Link>
        </div>
      </div>
    </div>
  );
}
