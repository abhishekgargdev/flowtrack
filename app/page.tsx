import React from 'react';
import Link from 'next/link';
import {
  GitBranch,
  ArrowRight,
  Layers,
  Server,
  ListTodo,
  AlertTriangle,
  MessageSquareText,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Check,
  Zap,
} from 'lucide-react';

export default function LandingPage() {
  const deliveryStages = [
    'Partner Discussion',
    'Development',
    'Program Specification',
    'Code Review',
    'Test Scenario Delivery',
    'IT UAT',
    'Business UAT',
    'N2P Patch Delivery',
    'N2P Testing',
    'InfoSec',
    'Production Patch Delivery',
    'Go Live',
  ];

  return (
    <div className="min-h-screen bg-app flex flex-col text-primary-color selection:bg-brand selection:text-white">
      {/* Top Bar Contract: Brand - 4-6 Nav Links - Primary Actions */}
      <header className="h-16 border-b border-subtle bg-surface/80 backdrop-blur-md sticky top-0 z-40 px-6 md:px-12 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center text-white font-bold text-sm shadow-sm">
            <GitBranch className="w-4 h-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-primary-color group-hover:text-brand transition-colors">
            FlowTrack
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-secondary-color">
          <Link href="/features" className="hover:text-primary-color transition-colors">Features</Link>
          <Link href="/how-it-works" className="hover:text-primary-color transition-colors">How It Works</Link>
          <Link href="/about" className="hover:text-primary-color transition-colors">About</Link>
          <Link href="/contact" className="hover:text-primary-color transition-colors">Contact</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-3.5 py-1.5 text-xs font-medium text-secondary-color hover:text-primary-color transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand text-white font-semibold text-xs shadow-sm hover:opacity-90 transition-opacity"
          >
            <span>Sign Up</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 md:py-28 px-6 md:px-12 max-w-6xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand/30 bg-brand/10 text-brand text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Personal Software Delivery Command Center</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-primary-color max-w-4xl mx-auto leading-tight text-balance">
          Track every stage. Miss nothing. <span className="text-brand">Ship on time.</span>
        </h1>

        <p className="text-base md:text-lg text-secondary-color max-w-2xl mx-auto leading-relaxed">
          FlowTrack is your personal command center for tracking software delivery from initial partner discussion to production go-live.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-brand text-white font-semibold text-sm shadow-md hover:opacity-95 transition-opacity"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-subtle bg-surface hover:bg-surface-elevated text-primary-color text-sm font-medium transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/features"
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-subtle bg-surface hover:bg-surface-elevated text-secondary-color hover:text-primary-color text-sm font-medium transition-colors"
          >
            Explore Features
          </Link>
        </div>
      </section>

      {/* Flagship Story Ladder Interactive Preview Card */}
      <section className="px-6 md:px-12 max-w-6xl mx-auto w-full pb-20">
        <div className="rounded-2xl border border-subtle bg-surface p-6 md:p-8 shadow-2xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-subtle">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-brand">US-1042</span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  N2P Testing (78%)
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/25">
                  +2 days late
                </span>
              </div>
              <h3 className="text-lg font-bold text-primary-color">
                Payment Gateway Enhancement & 3DS Fallback
              </h3>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-secondary-color">
              <span>Environment:</span>
              <span className="px-2 py-1 rounded bg-violet-500/15 text-violet-400 border border-violet-500/30 font-semibold">
                N2P Staging
              </span>
            </div>
          </div>

          {/* Sequential 12 Stages Horizontal Micro-Timeline */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-muted-color uppercase tracking-wider">
              12 Sequential Delivery Stages
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-1.5 text-center">
              {deliveryStages.map((stage, idx) => {
                const isPassed = idx < 8;
                const isCurrent = idx === 8; // N2P Testing

                return (
                  <div
                    key={idx}
                    className={`p-2 rounded-lg border text-[11px] font-medium transition-all ${
                      isPassed
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                        : isCurrent
                        ? 'border-brand bg-brand text-white shadow-md animate-pulse'
                        : 'border-subtle bg-surface-subtle text-muted-color'
                    }`}
                  >
                    <div className="text-[9px] font-mono opacity-80">{idx + 1}</div>
                    <div className="truncate leading-tight mt-0.5">{stage}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Next Action & Waiting For Previews */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl border border-brand/30 bg-surface-subtle space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-brand">
                <ListTodo className="w-4 h-4" />
                <span>Next Action Checkpoint</span>
              </div>
              <div className="text-sm font-medium text-primary-color">
                Validate N2P cluster build v2.4.1-patch.1 and 3DS response
              </div>
              <p className="text-xs text-secondary-color">
                Checklist: 1 of 5 items completed · Target completion today
              </p>
            </div>

            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-950/10 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                <Clock className="w-4 h-4" />
                <span>Waiting For Stakeholder</span>
              </div>
              <div className="text-sm font-medium text-primary-color">
                Rahul Verma (QA) & Neha Sharma (Business UAT)
              </div>
              <p className="text-xs text-amber-200/80">
                Awaiting Business UAT edge case confirmation on cross-border currencies.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Differentiation Pillars */}
      <section className="py-16 px-6 md:px-12 max-w-6xl mx-auto w-full space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-2xl md:text-3xl font-bold text-primary-color">
            Built Specifically for Software Product Delivery
          </h2>
          <p className="text-xs md:text-sm text-secondary-color max-w-xl mx-auto">
            Not generic project management. FlowTrack is tailored to the exact lifecycle of code, testing, environments, and releases.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl border border-subtle bg-surface space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-primary-color">Story Ladder</h3>
            <p className="text-xs text-secondary-color leading-relaxed">
              Standardize your delivery through 12 rigorous sequential stages from business brief to production go-live with full visibility into who owns what.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-subtle bg-surface space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <Server className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-primary-color">Environment Movement</h3>
            <p className="text-xs text-secondary-color leading-relaxed">
              Always know which code commit and version is running on DEV, UAT, N2P, and PROD with one-click deployment recording and rollback tracking.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-subtle bg-surface space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-primary-color">Reminder Generator</h3>
            <p className="text-xs text-secondary-color leading-relaxed">
              Generate polite, professional, or urgent reminders for pending stages in 1 click ready to paste into Slack or Teams without awkward confrontation.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-subtle bg-surface py-8 px-6 md:px-12 text-xs text-secondary-color">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-brand flex items-center justify-center text-white text-xs font-bold">
              <GitBranch className="w-3 h-3" />
            </div>
            <span className="font-semibold text-primary-color">FlowTrack</span>
            <span>· Track every stage. Miss nothing. Ship on time.</span>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/about" className="hover:text-primary-color">About</Link>
            <Link href="/features" className="hover:text-primary-color">Features</Link>
            <Link href="/how-it-works" className="hover:text-primary-color">How It Works</Link>
            <Link href="/contact" className="hover:text-primary-color">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
