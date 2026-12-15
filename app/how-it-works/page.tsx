import React from 'react';
import Link from 'next/link';
import { GitBranch, ArrowRight, Layers, CheckCircle2, Server, Rocket } from 'lucide-react';

export default function HowItWorksPage() {
  const steps = [
    {
      step: '01',
      title: 'Create User Story & Generate Stage Ladder',
      desc: 'Define the feature and business objective. FlowTrack automatically provisions the standard 12 sequential delivery checkpoints.',
    },
    {
      step: '02',
      title: 'Plan Your Day With Active Next Actions',
      desc: 'Pull next actions directly into your My Day personal task planner with estimated focus minutes and time blocks.',
    },
    {
      step: '03',
      title: 'Promote Code Through DEV, UAT & N2P',
      desc: 'As tests pass, advance code across staging environments. Track versions, commit hashes, and rollback plans in real time.',
    },
    {
      step: '04',
      title: 'Resolve Blockers & Execute Live Cutover',
      desc: 'Generate instant polite or urgent reminders for pending stakeholder signoffs, audit CAB readiness, and celebrate zero-downtime Go Live.',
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

      <main className="flex-1 max-w-4xl mx-auto py-16 px-6 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-mono text-brand">Delivery Methodology</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-primary-color">
            How FlowTrack Coordinates Software Delivery
          </h1>
          <p className="text-xs sm:text-sm text-secondary-color max-w-xl mx-auto leading-relaxed">
            From initial business brief to production deployment, follow a predictable, disciplined path.
          </p>
        </div>

        <div className="space-y-6">
          {steps.map((st, i) => (
            <div key={i} className="p-6 rounded-2xl border border-subtle bg-surface flex items-start gap-4 shadow-xs">
              <span className="font-mono text-xl font-extrabold text-brand shrink-0">{st.step}</span>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-primary-color">{st.title}</h3>
                <p className="text-xs text-secondary-color leading-relaxed">{st.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center pt-4">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-white font-semibold text-xs shadow-md hover:opacity-90"
          >
            <span>Create Your FlowTrack Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
