import React from 'react';
import Link from 'next/link';
import { GitBranch, ArrowRight, ShieldCheck, Target, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-app text-primary-color flex flex-col">
      <header className="h-16 border-b border-subtle bg-surface px-6 md:px-12 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-white font-bold text-sm">
            <GitBranch className="w-4 h-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-primary-color">FlowTrack</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-xs font-medium text-secondary-color hover:text-primary-color">
            Sign In
          </Link>
          <Link
            href="/signup"
            className="px-4 py-2 rounded-lg bg-brand text-white font-semibold text-xs hover:opacity-90"
          >
            Get Started
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto py-16 px-6 space-y-10">
        <div className="space-y-3">
          <span className="text-xs font-mono text-brand">About FlowTrack</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-primary-color">
            Bridging the Gap from User Story to Production Go-Live
          </h1>
          <p className="text-sm text-secondary-color leading-relaxed">
            Software development breaks down at the handoffs: between dev and QA, between UAT and InfoSec, between staging clusters and CAB approvals. FlowTrack was designed to eliminate dropped balls and provide software engineers and delivery leads with a unified, personal delivery command center.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div className="p-5 rounded-xl border border-subtle bg-surface space-y-2">
            <Target className="w-5 h-5 text-brand" />
            <h3 className="text-sm font-semibold text-primary-color">Radical Clarity</h3>
            <p className="text-xs text-secondary-color leading-relaxed">
              Every deliverable has exactly one active stage, one responsible owner, and one explicit Next Action.
            </p>
          </div>
          <div className="p-5 rounded-xl border border-subtle bg-surface space-y-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-semibold text-primary-color">Environment Integrity</h3>
            <p className="text-xs text-secondary-color leading-relaxed">
              Verify code versions and test evidence on DEV, UAT, and N2P before pushing patches to production.
            </p>
          </div>
          <div className="p-5 rounded-xl border border-subtle bg-surface space-y-2">
            <Users className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-semibold text-primary-color">Cross-Functional Sync</h3>
            <p className="text-xs text-secondary-color leading-relaxed">
              Functional teams (BE, FE, QA, BIZ, OPS, SEC, REL) work with shared accountability and automated reminders.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
