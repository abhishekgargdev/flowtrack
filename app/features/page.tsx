import React from 'react';
import Link from 'next/link';
import { GitBranch, Layers, Server, ListTodo, SunMedium, MessageSquareText, Shield, BarChart3, Users2 } from 'lucide-react';

export default function FeaturesPage() {
  const features = [
    {
      icon: Layers,
      title: 'Story Ladder (12 Checkpoints)',
      desc: 'Partner Discussion → Development → Program Spec → Code Review → Test Scenarios → IT UAT → Business UAT → N2P Patch → N2P Testing → InfoSec → Production Patch → Go Live.',
    },
    {
      icon: SunMedium,
      title: 'My Day Daily Task Planner',
      desc: 'Plan your workday with dedicated time blocks (Morning, Afternoon, Evening), focus targets, and 1-click import from story next actions.',
    },
    {
      icon: Users2,
      title: 'Functional Teams Directory',
      desc: 'Manage engineering, QA, DevOps, InfoSec, and business teams. Every team is seamlessly populated across all assignment dropdowns.',
    },
    {
      icon: Server,
      title: 'Environment Movement Board',
      desc: 'Track software builds across DEV, UAT, N2P Staging, and Production with real-time commit hashes, deployment dates, and rollback versions.',
    },
    {
      icon: ListTodo,
      title: 'Next Action & Waiting For Engine',
      desc: 'Never wonder what to do next. Every story maintains an actionable checklist and identifies the exact stakeholder responsible for unblocking it.',
    },
    {
      icon: MessageSquareText,
      title: 'Reminder Message Generator',
      desc: 'Generate friendly, professional, or urgent reminders with 1-click copy for delayed deliverables without manual typing.',
    },
  ];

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
          <Link href="/signup" className="px-4 py-2 rounded-lg bg-brand text-white font-semibold text-xs">
            Get Started
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto py-16 px-6 space-y-10">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-primary-color">
            Engineered for High-Reliability Delivery
          </h1>
          <p className="text-xs sm:text-sm text-secondary-color leading-relaxed">
            Every feature in FlowTrack is purpose-built to eliminate coordination friction, maintain staging environment integrity, and ensure zero-delay releases.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="p-6 rounded-2xl border border-subtle bg-surface space-y-3 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-semibold text-primary-color">{f.title}</h3>
                <p className="text-xs text-secondary-color leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
