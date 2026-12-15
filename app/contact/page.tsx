'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { GitBranch, Mail, MessageSquare, Check } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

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

      <main className="flex-1 max-w-xl mx-auto py-16 px-6 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-mono text-brand">Get in Touch</span>
          <h1 className="text-3xl font-extrabold tracking-tight text-primary-color">
            Contact FlowTrack Engineering
          </h1>
          <p className="text-xs text-secondary-color">
            Have questions about custom stage templates, enterprise integrations, or deployment automation?
          </p>
        </div>

        {submitted ? (
          <div className="p-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-center space-y-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto">
              <Check className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="text-base font-semibold text-emerald-400">Message Received</h3>
            <p className="text-xs text-secondary-color">
              Thank you for reaching out. An engineer will follow up with you within one business day.
            </p>
            <Link href="/" className="inline-block pt-2 text-xs text-brand hover:underline">
              Return to Homepage
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 rounded-2xl border border-subtle bg-surface space-y-4 shadow-sm">
            <div>
              <label className="block text-xs font-medium text-secondary-color mb-1">Your Name</label>
              <input
                type="text"
                required
                placeholder="Jane Doe"
                className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-secondary-color mb-1">Work Email</label>
              <input
                type="email"
                required
                placeholder="you@company.com"
                className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-secondary-color mb-1">Message</label>
              <textarea
                rows={4}
                required
                placeholder="How can we assist your software delivery team?"
                className="w-full p-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-brand text-white font-semibold text-xs hover:opacity-90 transition-opacity"
            >
              Send Message
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
