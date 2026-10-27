'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { GanttChart, ZoomIn, ZoomOut, Layers } from 'lucide-react';

export default function TimelinePage() {
  const [zoom, setZoom] = useState<'DAY' | 'WEEK' | 'MONTH'>('WEEK');

  const timelineRows = [
    {
      id: 'US-1042',
      name: 'US-1042 Payment Gateway Enhancement',
      stages: [
        { name: 'Dev', start: 1, end: 11, status: 'COMPLETED' },
        { name: 'Review', start: 14, end: 16, status: 'COMPLETED' },
        { name: 'UAT', start: 19, end: 28, status: 'COMPLETED' },
        { name: 'N2P', start: 29, end: 35, status: 'ACTIVE' },
        { name: 'Go Live', start: 38, end: 40, status: 'PENDING' },
      ],
    },
    {
      id: 'US-1045',
      name: 'US-1045 Multi-Factor Auth v2',
      stages: [
        { name: 'Dev', start: 10, end: 25, status: 'COMPLETED' },
        { name: 'Review', start: 26, end: 34, status: 'ACTIVE' },
        { name: 'UAT', start: 35, end: 42, status: 'PENDING' },
        { name: 'Go Live', start: 45, end: 47, status: 'PENDING' },
      ],
    },
    {
      id: 'US-1047',
      name: 'US-1047 Checkout Flow & Instant Order',
      stages: [
        { name: 'Dev', start: 5, end: 18, status: 'COMPLETED' },
        { name: 'IT UAT', start: 27, end: 31, status: 'COMPLETED' },
        { name: 'Biz UAT', start: 32, end: 38, status: 'DELAYED' },
        { name: 'N2P', start: 39, end: 44, status: 'PENDING' },
        { name: 'Go Live', start: 48, end: 50, status: 'PENDING' },
      ],
    },
    {
      id: 'US-1051',
      name: 'US-1051 Core Currency Microservice',
      stages: [
        { name: 'Dev', start: 20, end: 36, status: 'BLOCKED' },
        { name: 'Review', start: 37, end: 44, status: 'PENDING' },
        { name: 'UAT', start: 45, end: 55, status: 'PENDING' },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
            <GanttChart className="w-4 h-4" />
            <span>Interactive Gantt Delivery Matrix</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Cross-Story Stage Timeline
          </h1>
          <p className="text-xs text-secondary-color">
            Visualize stage handoffs, dependency alignment, and delivery schedule variances.
          </p>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1 p-1 rounded-lg border border-subtle bg-surface-subtle">
          <button
            onClick={() => setZoom('DAY')}
            className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
              zoom === 'DAY' ? 'bg-surface text-primary-color shadow-xs' : 'text-secondary-color hover:text-primary-color'
            }`}
          >
            Day
          </button>
          <button
            onClick={() => setZoom('WEEK')}
            className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
              zoom === 'WEEK' ? 'bg-surface text-primary-color shadow-xs' : 'text-secondary-color hover:text-primary-color'
            }`}
          >
            Week
          </button>
          <button
            onClick={() => setZoom('MONTH')}
            className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
              zoom === 'MONTH' ? 'bg-surface text-primary-color shadow-xs' : 'text-secondary-color hover:text-primary-color'
            }`}
          >
            Month
          </button>
        </div>
      </div>

      {/* Timeline Gantt Box */}
      <div className="rounded-xl border border-subtle bg-surface p-5 space-y-6 overflow-x-auto shadow-xs">
        <div className="min-w-[700px] space-y-6">
          {/* Header Axis */}
          <div className="flex items-center justify-between text-xs font-mono text-muted-color pb-2 border-b border-subtle">
            <span className="w-64 font-sans font-semibold text-secondary-color">Delivery Track</span>
            <div className="flex-1 flex justify-between px-4">
              <span>Sep 01</span>
              <span>Sep 15</span>
              <span>Oct 01</span>
              <span>Oct 15 (Cutover)</span>
              <span>Nov 01</span>
            </div>
          </div>

          {/* Rows */}
          <div className="space-y-4">
            {timelineRows.map((row) => (
              <div key={row.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-brand">{row.id}</span>
                    <span className="font-medium text-primary-color truncate max-w-sm">{row.name}</span>
                  </div>
                </div>

                <div className="relative h-8 bg-surface-subtle rounded-lg border border-subtle overflow-hidden flex items-center">
                  {row.stages.map((st, idx) => {
                    const widthPct = Math.max(8, (st.end - st.start) * 1.8);
                    const leftPct = Math.min(85, st.start * 1.6);

                    let barColor = 'bg-surface-elevated text-secondary-color border-subtle';
                    if (st.status === 'COMPLETED') barColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
                    if (st.status === 'ACTIVE') barColor = 'bg-brand text-white border-brand shadow-xs';
                    if (st.status === 'DELAYED') barColor = 'bg-rose-500/20 text-rose-400 border-rose-500/30';
                    if (st.status === 'BLOCKED') barColor = 'bg-red-600/30 text-red-400 border-red-500/40';

                    return (
                      <div
                        key={idx}
                        className={`absolute h-6 rounded px-2 flex items-center text-[10px] font-mono font-medium border truncate ${barColor}`}
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                        title={`${st.name} (${st.status})`}
                      >
                        {st.name}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
