'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { GanttChart, Layers } from 'lucide-react';
import { UserStory } from '@/types';

export default function TimelinePage() {
  const [zoom, setZoom] = useState<'DAY' | 'WEEK' | 'MONTH'>('WEEK');
  const [stories, setStories] = useState<UserStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [fallbackNow] = useState(() => Date.now());

  useEffect(() => {
    let active = true;
    fetch('/api/stories')
      .then((r) => r.json())
      .then((res) => {
        if (active && res.success && Array.isArray(res.data)) {
          setStories(res.data);
        }
      })
      .catch(console.error)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const { minMs, totalSpanMs, axisLabels } = useMemo(() => {
    const timestamps: number[] = [];
    stories.forEach((s) => {
      if (s.plannedStart) timestamps.push(new Date(s.plannedStart).getTime());
      if (s.plannedEnd) timestamps.push(new Date(s.plannedEnd).getTime());
      s.stages?.forEach((st) => {
        if (st.plannedStart) timestamps.push(new Date(st.plannedStart).getTime());
        if (st.plannedEnd) timestamps.push(new Date(st.plannedEnd).getTime());
      });
    });

    const valid = timestamps.filter((t) => !isNaN(t));
    const min = valid.length > 0 ? Math.min(...valid) : fallbackNow;
    const max = valid.length > 0 ? Math.max(...valid) : fallbackNow + 30 * 86400000;

    const baseSpan = Math.max(7 * 86400000, max - min);
    const zoomMultiplier = zoom === 'DAY' ? 0.5 : zoom === 'MONTH' ? 1.5 : 1;
    const span = Math.max(7 * 86400000, baseSpan * zoomMultiplier);

    const labels = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
      const d = new Date(min + span * ratio);
      return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
    });

    return { minMs: min, totalSpanMs: span, axisLabels: labels };
  }, [stories, zoom, fallbackNow]);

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
            Visualize stage handoffs, dependency alignment, and delivery schedule variances from live database records.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg border border-subtle bg-surface-subtle">
          {(['DAY', 'WEEK', 'MONTH'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setZoom(mode)}
              className={`px-2.5 py-1 text-xs rounded font-medium transition-colors cursor-pointer ${
                zoom === mode ? 'bg-surface text-primary-color shadow-xs' : 'text-secondary-color hover:text-primary-color'
              }`}
            >
              {mode === 'DAY' ? 'Day' : mode === 'WEEK' ? 'Week' : 'Month'}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Gantt Box */}
      <div className="rounded-xl border border-subtle bg-surface p-5 space-y-6 overflow-x-auto shadow-xs">
        {loading ? (
          <div className="py-12 text-center text-xs text-muted-color">Loading timeline tracks from database...</div>
        ) : stories.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <Layers className="w-8 h-8 text-muted-color mx-auto opacity-50" />
            <p className="text-xs text-secondary-color">No user stories found in the database yet.</p>
            <Link
              href="/stories/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-medium"
            >
              Create First Story
            </Link>
          </div>
        ) : (
          <div className="min-w-[700px] space-y-6">
            {/* Header Axis */}
            <div className="flex items-center justify-between text-xs font-mono text-muted-color pb-2 border-b border-subtle">
              <span className="w-64 font-sans font-semibold text-secondary-color">Delivery Track</span>
              <div className="flex-1 flex justify-between px-4">
                {axisLabels.map((lbl, idx) => (
                  <span key={idx}>{lbl}</span>
                ))}
              </div>
            </div>

            {/* Rows */}
            <div className="space-y-4">
              {stories.map((story) => {
                const stages = story.stages || [];
                return (
                  <div key={story.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <Link href={`/stories/${story.id}`} className="flex items-center gap-2 hover:underline">
                        <span className="font-mono font-bold text-brand">{story.storyId}</span>
                        <span className="font-medium text-primary-color truncate max-w-sm">{story.title}</span>
                      </Link>
                      <span className="text-[11px] font-mono text-muted-color">
                        {story.plannedStart} → {story.plannedEnd}
                      </span>
                    </div>

                    <div className="relative h-8 bg-surface-subtle rounded-lg border border-subtle overflow-hidden flex items-center">
                      {stages.map((st) => {
                        const sStart = new Date(st.plannedStart || story.plannedStart).getTime();
                        const sEnd = new Date(st.plannedEnd || story.plannedEnd).getTime();
                        const leftPct = Math.max(0, Math.min(92, ((sStart - minMs) / totalSpanMs) * 100));
                        const rawWidth = Math.max(4, ((Math.max(sEnd, sStart + 86400000) - sStart) / totalSpanMs) * 100);
                        const widthPct = Math.min(100 - leftPct, rawWidth);

                        let barColor = 'bg-surface-elevated text-secondary-color border-subtle';
                        if (st.status === 'COMPLETED') barColor = 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
                        else if (st.status === 'IN_PROGRESS' || st.status === 'READY') barColor = 'bg-brand text-white border-brand shadow-xs';
                        else if (st.status === 'WAITING') barColor = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
                        else if (st.status === 'BLOCKED') barColor = 'bg-red-600/30 text-red-400 border-red-500/40';
                        else if (st.delayDays > 0) barColor = 'bg-rose-500/20 text-rose-400 border-rose-500/30';

                        return (
                          <div
                            key={st.id}
                            className={`absolute h-6 rounded px-1.5 flex items-center text-[10px] font-mono font-medium border truncate ${barColor}`}
                            style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                            title={`${st.name} (${st.status}) · ${st.plannedStart} to ${st.plannedEnd}`}
                          >
                            {st.name}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
