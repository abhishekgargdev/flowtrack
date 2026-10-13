'use client';

import React from 'react';
import Link from 'next/link';
import { useTheme } from '@/components/theme/theme-context';
import { Settings, Palette, Check, Users2, Database, Sparkles, Shield, Server } from 'lucide-react';

export default function SettingsPage() {
  const { currentTheme, setTheme, availableThemes } = useTheme();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
            <Settings className="w-4 h-4" />
            <span>Preferences & Customization</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            System Settings & Themes
          </h1>
          <p className="text-xs text-secondary-color">
            Customize your visual theme, manage functional teams, and inspect deployment database connectors.
          </p>
        </div>
      </div>

      {/* Theme Selector Section (Explicit User Request) */}
      <div className="rounded-xl border border-subtle bg-surface p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-subtle">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-brand/10 text-brand">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-primary-color">
                Theme Gallery & Appearance
              </h2>
              <p className="text-xs text-secondary-color">
                Choose from curated themes tailored for engineering command centers. Changes persist automatically.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-brand uppercase font-semibold">
            Active: {currentTheme}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
          {availableThemes.map((theme) => {
            const isSelected = currentTheme === theme.id;
            return (
              <button
                key={theme.id}
                onClick={() => setTheme(theme.id)}
                className={`relative text-left p-4 rounded-xl border transition-all flex flex-col justify-between space-y-3 cursor-pointer group ${
                  isSelected
                    ? 'border-brand bg-surface-elevated shadow-md ring-1 ring-brand/30'
                    : 'border-subtle bg-surface-subtle hover:border-hover hover:bg-surface-elevated'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-4 h-4 rounded-full shadow-xs ring-1 ring-white/10 shrink-0"
                        style={{ backgroundColor: theme.primaryHex }}
                      />
                      <span className="text-xs font-semibold text-primary-color group-hover:text-brand transition-colors">
                        {theme.name}
                      </span>
                    </div>
                    {isSelected && (
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-brand text-white">
                        <Check className="w-3 h-3 stroke-[2.5]" />
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-secondary-color leading-relaxed">
                    {theme.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-subtle text-[11px] text-muted-color">
                  <span>Accent: <strong className="text-primary-color">{theme.accentLabel}</strong></span>
                  <span className="capitalize">{theme.mode}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Functional Teams Management Quick Link */}
      <div className="rounded-xl border border-subtle bg-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Users2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-primary-color">
              Functional Teams Management
            </h3>
            <p className="text-xs text-secondary-color">
              Add or edit engineering, QA, DevOps, and UAT functional teams. Dropdowns across all forms update in real-time.
            </p>
          </div>
        </div>

        <Link
          href="/teams"
          className="px-4 py-2 rounded-lg bg-surface-subtle hover:bg-surface-elevated border border-subtle text-primary-color text-xs font-medium transition-colors shrink-0"
        >
          Manage Teams Directory →
        </Link>
      </div>

      {/* Database & Infrastructure Status */}
      <div className="rounded-xl border border-subtle bg-surface p-6 space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-subtle">
          <Database className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-primary-color">Database & Runtime State</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-surface-subtle border border-subtle space-y-1">
            <span className="text-muted-color text-[11px]">Storage Engine</span>
            <div className="font-semibold text-primary-color flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Hybrid DAL (Active)</span>
            </div>
            <p className="text-[10px] text-muted-color">Mongoose Models + Resilient In-Memory Fallback</p>
          </div>

          <div className="p-3 rounded-lg bg-surface-subtle border border-subtle space-y-1">
            <span className="text-muted-color text-[11px]">Seeded Deliverables</span>
            <div className="font-semibold text-primary-color font-mono">10 Stories · 120 Stages</div>
            <p className="text-[10px] text-muted-color">Full realistic SDLC test data preloaded</p>
          </div>

          <div className="p-3 rounded-lg bg-surface-subtle border border-subtle space-y-1">
            <span className="text-muted-color text-[11px]">Environment Status</span>
            <div className="font-semibold text-emerald-400 font-mono">DEV → UAT → N2P → PROD</div>
            <p className="text-[10px] text-muted-color">4 cluster gateways online</p>
          </div>
        </div>
      </div>
    </div>
  );
}
