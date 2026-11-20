import React from 'react';
import Link from 'next/link';
import { GitBranch, ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-app text-primary-color flex flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-md rounded-2xl border border-subtle bg-surface p-8 shadow-2xl space-y-5">
        <div className="w-12 h-12 rounded-xl bg-surface-elevated border border-subtle flex items-center justify-center mx-auto text-brand">
          <GitBranch className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <span className="font-mono text-xs font-semibold text-brand">404 ERROR</span>
          <h1 className="text-2xl font-bold tracking-tight text-primary-color">
            Page Not Found
          </h1>
          <p className="text-xs text-secondary-color leading-relaxed">
            The delivery route or deliverable you are looking for does not exist or may have been moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
          <Link
            href="/dashboard"
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-brand text-white text-xs font-semibold hover:opacity-90"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Go to Dashboard</span>
          </Link>
          <Link
            href="/"
            className="w-full sm:w-auto px-4 py-2 rounded-lg border border-subtle bg-surface-subtle text-secondary-color hover:text-primary-color text-xs font-medium"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
