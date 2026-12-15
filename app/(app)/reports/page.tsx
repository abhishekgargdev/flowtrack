import React from 'react';
import { redirect } from 'next/navigation';
import { dataStore } from '@/lib/db/data-store';
import { BarChart3 } from 'lucide-react';
import { getSessionUser } from '@/lib/auth-server';

export const dynamic = 'force-dynamic';

export default async function ReportsPage() {
  const session = await getSessionUser();
  if (!session) {
    redirect('/login');
  }

  const reports = await dataStore.getReportsData(session.userId);
  const maxStageCount = Math.max(1, ...reports.stageDistribution.map((s) => s.count));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
            <BarChart3 className="w-4 h-4" />
            <span>Velocity & Reliability Metrics</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Delivery Performance Reports
          </h1>
          <p className="text-xs text-secondary-color">
            Stage duration variance, blocker resolution time, and throughput by functional team.
          </p>
        </div>
      </div>

      {/* Top Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-1">
          <span className="text-xs text-secondary-color">Total Tracked Stories</span>
          <div className="text-2xl font-bold font-mono text-primary-color">{reports.overview.totalStories}</div>
          <span className="text-[11px] text-muted-color">Across all quarterly releases</span>
        </div>

        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-1">
          <span className="text-xs text-secondary-color">Completed Signoffs</span>
          <div className="text-2xl font-bold font-mono text-emerald-400">{reports.overview.completedStories}</div>
          <span className="text-[11px] text-muted-color">Shipped to production</span>
        </div>

        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-1">
          <span className="text-xs text-secondary-color">Active in Pipeline</span>
          <div className="text-2xl font-bold font-mono text-brand">{reports.overview.inProgress}</div>
          <span className="text-[11px] text-muted-color">Under development or testing</span>
        </div>

        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-1">
          <span className="text-xs text-secondary-color">Completion Rate</span>
          <div className="text-2xl font-bold font-mono text-sky-400">{reports.overview.completionRate}%</div>
          <span className="text-[11px] text-muted-color">Velocity index</span>
        </div>
      </div>

      {/* Breakdown by Stage & Team Velocity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Stage Distribution */}
        <div className="rounded-xl border border-subtle bg-surface p-5 space-y-4">
          <h3 className="text-sm font-semibold text-primary-color">Stories by Delivery Stage</h3>
          <div className="space-y-2.5">
            {reports.stageDistribution.length === 0 ? (
              <p className="text-xs text-muted-color py-4 text-center">No stories in database yet.</p>
            ) : (
              reports.stageDistribution.map((item, i) => (
                <div key={i} className="space-y-1 text-xs">
                  <div className="flex justify-between text-secondary-color">
                    <span>{item.stage}</span>
                    <span className="font-mono text-primary-color font-semibold">{item.count}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className="h-full bg-brand rounded-full"
                      style={{ width: `${Math.min(100, (item.count / maxStageCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Team Velocity */}
        <div className="rounded-xl border border-subtle bg-surface p-5 space-y-4">
          <h3 className="text-sm font-semibold text-primary-color">Active Load by Functional Team</h3>
          <div className="divide-y divide-subtle">
            {reports.teamVelocity.length === 0 ? (
              <p className="text-xs text-muted-color py-4 text-center">No functional teams configured yet.</p>
            ) : (
              reports.teamVelocity.map((t, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono px-1.5 py-0.5 rounded bg-surface-subtle border border-subtle text-brand text-[11px]">
                      {t.code}
                    </span>
                    <span className="text-primary-color font-medium">{t.team}</span>
                  </div>
                  <span className="font-mono font-semibold text-primary-color">
                    {t.activeStories} active stories
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
