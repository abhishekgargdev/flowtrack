'use client';

import React, { useState } from 'react';
import { WaitingFor } from '@/types';
import { Clock, MessageSquareText, UserCheck, Calendar } from 'lucide-react';
import { ReminderModal } from '@/components/reminders/reminder-modal';

interface WaitingForCardProps {
  storyId: string;
  storyNumber?: string;
  stageName?: string;
  waitingFor?: WaitingFor;
  plannedEnd?: string;
  delayDays?: number;
}

export function WaitingForCard({
  storyId,
  storyNumber = '',
  stageName = 'Current Stage',
  waitingFor,
  plannedEnd = new Date().toISOString().split('T')[0],
  delayDays = 0,
}: WaitingForCardProps) {
  const [isReminderOpen, setIsReminderOpen] = useState(false);

  if (!waitingFor || !waitingFor.who) {
    return null;
  }

  return (
    <>
      <div className="rounded-xl border border-amber-500/30 bg-amber-950/10 p-4 space-y-3">
        <div className="flex items-start justify-between gap-3 pb-2 border-b border-amber-500/20">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-amber-500/20 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                Waiting For Input
              </span>
              <div className="text-sm font-semibold text-primary-color mt-0.5">
                {waitingFor.who}
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsReminderOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors shadow-xs"
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>Generate Reminder</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs pt-1">
          <div>
            <span className="text-muted-color text-[11px] block">Waiting Since</span>
            <span className="font-mono text-primary-color">{waitingFor.since}</span>
          </div>
          <div>
            <span className="text-muted-color text-[11px] block">Expected Response</span>
            <span className="font-mono text-primary-color">{waitingFor.expectedDate || 'ASAP'}</span>
          </div>
        </div>

        {waitingFor.reason && (
          <div className="p-2.5 rounded-lg bg-surface border border-subtle text-xs text-secondary-color leading-relaxed">
            <strong className="text-primary-color font-medium block mb-0.5">Context / Blocker:</strong>
            {waitingFor.reason}
          </div>
        )}
      </div>

      <ReminderModal
        isOpen={isReminderOpen}
        onClose={() => setIsReminderOpen(false)}
        storyNumber={storyNumber}
        stageName={stageName}
        recipientName={waitingFor.who}
        plannedEnd={waitingFor.expectedDate || plannedEnd}
        daysLate={delayDays}
      />
    </>
  );
}
