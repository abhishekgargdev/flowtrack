'use client';

import React, { useState } from 'react';
import { usePWAInstall } from '@/hooks/use-pwa-install';
import { Download, Smartphone, X, Check } from 'lucide-react';

export function PWAInstallButton({ variant = 'compact' }: { variant?: 'compact' | 'full' }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // If already running as an installed PWA, hide the button
  if (isInstalled) {
    return null;
  }

  // Chromium / Android / Desktop flow
  if (isInstallable) {
    if (variant === 'full') {
      return (
        <button
          onClick={install}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-brand text-white text-xs font-semibold shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Install FlowTrack App</span>
        </button>
      );
    }

    return (
      <button
        onClick={install}
        className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-brand/30 bg-brand/10 text-brand hover:bg-brand/20 text-xs font-medium transition-colors cursor-pointer"
        title="Install FlowTrack PWA on your device"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  // iOS Safari flow
  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-subtle bg-surface-subtle hover:bg-surface-elevated text-secondary-color hover:text-primary-color text-xs font-medium transition-colors cursor-pointer"
          title="Install FlowTrack on iOS"
        >
          <Smartphone className="w-3.5 h-3.5 text-brand" />
          <span className="hidden sm:inline">Add to Home</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-100">
            <div className="w-full max-w-sm rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-subtle">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-brand" />
                  <h3 className="text-sm font-semibold text-primary-color">Install on iPhone / iPad</h3>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded-md text-secondary-color hover:text-primary-color"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="text-xs text-secondary-color space-y-2.5 leading-relaxed">
                <p>To install FlowTrack on your home screen for quick offline access:</p>
                <ol className="list-decimal pl-4 space-y-1.5 text-primary-color font-medium">
                  <li>Tap the <strong>Share</strong> button in the Safari bottom toolbar.</li>
                  <li>Scroll down and select <strong>Add to Home Screen</strong>.</li>
                  <li>Tap <strong>Add</strong> in the top-right corner.</li>
                </ol>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2 rounded-lg bg-surface-elevated text-xs font-medium text-primary-color border border-subtle hover:bg-surface-subtle"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Fallback desktop / browser trigger button
  return (
    <button
      onClick={() => alert('To install FlowTrack, click the install icon in your browser address bar or use Add to Home Screen on mobile.')}
      className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-subtle bg-surface-subtle hover:bg-surface-elevated text-secondary-color hover:text-primary-color text-xs font-medium transition-colors"
      title="Install App"
    >
      <Download className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">PWA</span>
    </button>
  );
}
