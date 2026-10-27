'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Rocket, AlertTriangle, Layers } from 'lucide-react';

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState('October 2026');

  const events = [
    { day: 5, id: 'US-1042', title: 'US-1042 N2P Staging Testing Target', type: 'STAGE', color: 'text-violet-400 bg-violet-500/10 border-violet-500/20' },
    { day: 6, id: 'US-1047', title: 'US-1047 Business UAT Review with Neha', type: 'DEADLINE', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    { day: 8, id: 'US-1042', title: 'US-1042 Target Production Go-Live', type: 'GOLIVE', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { day: 12, id: 'US-1045', title: 'US-1045 Passkeys MFA Code Review Signoff', type: 'STAGE', color: 'text-sky-400 bg-sky-500/10 border-sky-500/20' },
    { day: 20, id: 'REL-1', title: 'Release 2026.09 Production Cutover Window', type: 'RELEASE', color: 'text-brand bg-brand/10 border-brand/20' },
  ];

  // Simple clean 31-day calendar grid for October 2026
  const daysInMonth = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
            <CalendarIcon className="w-4 h-4" />
            <span>Delivery Schedule</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Milestones & Deadlines Calendar
          </h1>
          <p className="text-xs text-secondary-color">
            Story deadlines, environment freezes, and scheduled production Go-Live events.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-1.5 rounded-lg border border-subtle bg-surface text-secondary-color hover:text-primary-color">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-primary-color px-2">{currentMonth}</span>
          <button className="p-1.5 rounded-lg border border-subtle bg-surface text-secondary-color hover:text-primary-color">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-xl border border-subtle bg-surface overflow-hidden shadow-xs">
        <div className="grid grid-cols-7 border-b border-subtle bg-surface-subtle text-center text-xs font-medium text-muted-color py-2.5">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        <div className="grid grid-cols-7 auto-rows-[110px] divide-x divide-y divide-subtle">
          {daysInMonth.map((day) => {
            const dayEvents = events.filter((e) => e.day === day);
            const isToday = day === 5;

            return (
              <div
                key={day}
                className={`p-2 transition-colors relative flex flex-col justify-between ${
                  isToday ? 'bg-brand/5' : 'hover:bg-surface-subtle'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-mono font-medium ${
                      isToday
                        ? 'w-5 h-5 rounded-full bg-brand text-white flex items-center justify-center font-bold'
                        : 'text-secondary-color'
                    }`}
                  >
                    {day}
                  </span>
                  {isToday && <span className="text-[10px] font-mono text-brand">Today</span>}
                </div>

                <div className="space-y-1 overflow-y-auto max-h-[75px]">
                  {dayEvents.map((evt, idx) => (
                    <div
                      key={idx}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium border truncate ${evt.color}`}
                      title={evt.title}
                    >
                      {evt.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
