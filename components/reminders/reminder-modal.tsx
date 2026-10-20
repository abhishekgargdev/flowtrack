'use client';

import React, { useState } from 'react';
import { X, Copy, Check, MessageSquareText, Sparkles, AlertCircle } from 'lucide-react';
import { generateReminderMessages } from '@/lib/calculations';

interface ReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  storyNumber: string;
  stageName: string;
  recipientName: string;
  plannedEnd: string;
  daysLate?: number;
}

export function ReminderModal({
  isOpen,
  onClose,
  storyNumber,
  stageName,
  recipientName,
  plannedEnd,
  daysLate = 0,
}: ReminderModalProps) {
  const [activeTone, setActiveTone] = useState<'friendly' | 'professional' | 'urgent'>('professional');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const messages = generateReminderMessages({
    storyNumber,
    stageName,
    recipientName,
    plannedEnd,
    daysLate,
  });

  const activeMessageText = messages[activeTone];

  const handleCopy = () => {
    navigator.clipboard.writeText(activeMessageText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-100">
      <div className="w-full max-w-lg rounded-xl border border-subtle bg-surface p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-subtle">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-primary-color">
                Reminder Message Generator
              </h3>
              <p className="text-xs text-secondary-color">
                Draft follow-up messages for {recipientName} ({storyNumber})
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-secondary-color hover:text-primary-color">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tone Selector */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-surface-subtle border border-subtle">
          <button
            onClick={() => setActiveTone('friendly')}
            className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTone === 'friendly' ? 'bg-surface-elevated text-emerald-400 font-semibold shadow-xs' : 'text-secondary-color hover:text-primary-color'
            }`}
          >
            Friendly Check-in
          </button>
          <button
            onClick={() => setActiveTone('professional')}
            className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTone === 'professional' ? 'bg-surface-elevated text-brand font-semibold shadow-xs' : 'text-secondary-color hover:text-primary-color'
            }`}
          >
            Professional Follow-up
          </button>
          <button
            onClick={() => setActiveTone('urgent')}
            className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTone === 'urgent' ? 'bg-surface-elevated text-rose-400 font-semibold shadow-xs' : 'text-secondary-color hover:text-primary-color'
            }`}
          >
            Urgent Escalation
          </button>
        </div>

        {/* Message Preview Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-color">
            <span>Prepared text (ready to paste in Teams / Slack / Email):</span>
            {daysLate > 0 && (
              <span className="font-semibold text-rose-400">+{daysLate} days past target</span>
            )}
          </div>
          <div className="p-4 rounded-xl border border-subtle bg-surface-subtle text-primary-color text-xs leading-relaxed font-sans min-h-[90px] select-all">
            {activeMessageText}
          </div>
        </div>

        {/* Notice */}
        <div className="p-2.5 rounded-lg bg-surface-subtle border border-subtle flex items-start gap-2 text-[11px] text-secondary-color">
          <Sparkles className="w-4 h-4 text-brand shrink-0 mt-0.5" />
          <p>
            FlowTrack never sends unauthorized messages automatically. Click below to copy this message to your clipboard and paste into your company communication tool.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-subtle">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg border border-subtle bg-surface-subtle text-xs text-secondary-color hover:text-primary-color"
          >
            Close
          </button>
          <button
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all ${
              copied ? 'bg-emerald-600' : 'bg-brand hover:opacity-90'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Message</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
