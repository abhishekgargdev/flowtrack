'use client';

import React from 'react';
import { useTheme } from './theme-context';
import { Check, Palette, X, Sparkles } from 'lucide-react';

export function ThemeModal() {
  const { currentTheme, setTheme, availableThemes, isThemeModalOpen, setIsThemeModalOpen } = useTheme();

  if (!isThemeModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className="w-full max-w-xl rounded-xl border border-subtle bg-surface p-6 shadow-2xl space-y-5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="theme-modal-title"
      >
        <div className="flex items-center justify-between pb-3 border-b border-subtle">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-brand/10 text-brand">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 id="theme-modal-title" className="text-base font-semibold text-primary-color">
                Choose FlowTrack Theme
              </h2>
              <p className="text-xs text-secondary-color">
                Select your preferred visual style. Changes apply immediately.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsThemeModalOpen(false)}
            className="p-1.5 rounded-lg text-secondary-color hover:text-primary-color hover:bg-surface-elevated transition-colors"
            aria-label="Close theme modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
          {availableThemes.map((theme) => {
            const isSelected = currentTheme === theme.id;
            return (
              <button
                key={theme.id}
                onClick={() => {
                  setTheme(theme.id);
                }}
                className={`relative text-left p-3.5 rounded-lg border transition-all duration-150 flex flex-col justify-between group ${
                  isSelected
                    ? 'border-brand bg-surface-elevated shadow-md'
                    : 'border-subtle bg-surface-subtle hover:border-hover hover:bg-surface-elevated'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3.5 h-3.5 rounded-full shadow-sm ring-1 ring-white/10"
                      style={{ backgroundColor: theme.primaryHex }}
                    />
                    <span className="text-sm font-medium text-primary-color group-hover:text-brand transition-colors">
                      {theme.name}
                    </span>
                  </div>
                  {isSelected ? (
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-brand text-white">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </span>
                  ) : null}
                </div>

                <p className="text-xs text-secondary-color mb-3 leading-relaxed">
                  {theme.description}
                </p>

                <div className="flex items-center justify-between text-[11px] text-muted-color pt-2 border-t border-subtle">
                  <span>Accent: <strong className="font-medium text-primary-color">{theme.accentLabel}</strong></span>
                  <span className="capitalize">{theme.mode} Mode</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-subtle text-xs text-secondary-color">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand" />
            <span>Theme choice is persisted automatically</span>
          </div>
          <button
            onClick={() => setIsThemeModalOpen(false)}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-surface-elevated text-primary-color hover:bg-surface-subtle border border-subtle transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
