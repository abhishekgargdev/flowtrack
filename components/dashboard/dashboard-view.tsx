'use client';

import React from 'react';
import Link from 'next/link';
import {
  Layers,
  Clock,
  AlertTriangle,
  ShieldAlert,
  Calendar,
  Rocket,
  ArrowRight,
  SunMedium,
  CheckCircle2,
  ListTodo,
  Server,
  Activity,
  ChevronRight,
} from 'lucide-react';
import { HealthBadge, StatusBadge } from '@/components/shared/badges';
import { EnvironmentBoard } from '@/components/environments/environment-board';

interface DashboardViewProps {
  data: any;
  userName?: string;
}

export function DashboardView({ data, userName }: DashboardViewProps) {
  const { kpis, attentionItems, storiesHealth, environments, recentDeployments, recentActivity, dailyBrief, dayOverview } = data;

  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-brand">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Delivery Pipeline Active</span>
            <span className="text-muted-color">·</span>
            <span className="text-secondary-color" suppressHydrationWarning>{todayStr}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-primary-color">
            {userName ? `Welcome back, ${userName}` : 'Delivery Command Center'}
          </h1>
          <p className="text-xs text-secondary-color">
            You have <strong className="text-primary-color">{kpis?.dueTodayCount ?? 0} items</strong> due today and <strong className="text-amber-400">{kpis?.overdueCount ?? 0} items</strong> requiring attention.
          </p>
        </div>

        {/* Quick Day Plan Button */}
        <Link
          href="/my-day"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-white text-xs font-medium shadow-sm hover:opacity-95 transition-opacity shrink-0"
        >
          <SunMedium className="w-4 h-4" />
          <span>Open My Day Planner ({dayOverview?.remaining ?? 0} left)</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-1 hover:border-hover transition-colors">
          <div className="flex items-center justify-between text-muted-color">
            <span className="text-xs font-medium">Active Stories</span>
            <Layers className="w-4 h-4 text-brand" />
          </div>
          <div className="text-2xl font-bold font-mono text-primary-color">{kpis?.activeStoriesCount ?? 0}</div>
          <div className="text-[11px] text-secondary-color">In pipeline</div>
        </div>

        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-1 hover:border-hover transition-colors">
          <div className="flex items-center justify-between text-muted-color">
            <span className="text-xs font-medium">Due Today</span>
            <Clock className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-sky-400">{kpis?.dueTodayCount ?? 0}</div>
          <div className="text-[11px] text-secondary-color">Target signoffs</div>
        </div>

        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-1 hover:border-hover transition-colors">
          <div className="flex items-center justify-between text-muted-color">
            <span className="text-xs font-medium">Overdue</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400">{kpis?.overdueCount ?? 0}</div>
          <div className="text-[11px] text-secondary-color">Require follow-up</div>
        </div>

        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-1 hover:border-hover transition-colors">
          <div className="flex items-center justify-between text-muted-color">
            <span className="text-xs font-medium">Blocked</span>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400">{kpis?.blockedCount ?? 0}</div>
          <div className="text-[11px] text-secondary-color">Action needed</div>
        </div>

        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-1 hover:border-hover transition-colors">
          <div className="flex items-center justify-between text-muted-color">
            <span className="text-xs font-medium">Due This Week</span>
            <Calendar className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-primary-color">{kpis?.dueThisWeekCount ?? 0}</div>
          <div className="text-[11px] text-secondary-color">Scheduled milestones</div>
        </div>

        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-1 hover:border-hover transition-colors">
          <div className="flex items-center justify-between text-muted-color">
            <span className="text-xs font-medium">Go Live Soon</span>
            <Rocket className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">{kpis?.goLiveSoonCount ?? 0}</div>
          <div className="text-[11px] text-secondary-color">Within 7 days</div>
        </div>
      </div>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Today's Attention & Story Health */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Attention */}
          <div className="rounded-xl border border-subtle bg-surface p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-subtle">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-primary-color">
                  Today&apos;s Immediate Attention
                </h3>
              </div>
              <Link href="/my-work" className="text-xs text-brand hover:underline flex items-center gap-1">
                <span>View all in My Work</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-subtle">
              {(!attentionItems || attentionItems.length === 0) ? (
                <p className="py-4 text-xs text-muted-color text-center">No overdue or blocked deliverables.</p>
              ) : (
                attentionItems.slice(0, 4).map((item: any) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/stories/${item.id}`}
                        className="font-mono font-semibold text-brand hover:underline"
                      >
                        {item.storyId}
                      </Link>
                      <span className="font-medium text-primary-color">{item.title}</span>
                    </div>
                    <div className="text-[11px] text-secondary-color flex items-center gap-2">
                      <span>Stage: <strong className="text-primary-color">{item.stage}</strong></span>
                      <span>·</span>
                      <span>Owner: {item.owner}</span>
                      <span>·</span>
                      <span className="font-mono text-rose-400 font-semibold">{item.delay}</span>
                    </div>
                  </div>

                  <Link
                    href={`/stories/${item.id}/ladder`}
                    className="px-2.5 py-1 rounded bg-surface-subtle hover:bg-surface-elevated border border-subtle text-primary-color shrink-0 transition-colors"
                  >
                    Open Ladder
                  </Link>
                </div>
              ))
              )}
            </div>
          </div>

          {/* Story Delivery Health & Next Actions */}
          <div className="rounded-xl border border-subtle bg-surface p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-subtle">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-brand" />
                <h3 className="text-sm font-semibold text-primary-color">
                  Story Delivery Health & Next Actions
                </h3>
              </div>
              <Link href="/stories" className="text-xs text-brand hover:underline flex items-center gap-1">
                <span>All stories</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(!storiesHealth || storiesHealth.length === 0) ? (
                <p className="col-span-full py-4 text-xs text-muted-color text-center">No stories tracked in the database yet.</p>
              ) : (
                storiesHealth.map((story: any) => (
                <Link
                  key={story.id}
                  href={`/stories/${story.id}`}
                  className="p-3.5 rounded-lg border border-subtle bg-surface-subtle hover:border-hover hover:bg-surface-elevated transition-all flex flex-col justify-between space-y-3 group"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-brand text-xs">
                        {story.storyId}
                      </span>
                      <HealthBadge health={story.health} delayDays={story.delayDays} />
                    </div>

                    <h4 className="text-xs font-semibold text-primary-color group-hover:text-brand transition-colors line-clamp-1">
                      {story.title}
                    </h4>

                    <div className="flex items-center justify-between text-[11px] text-muted-color">
                      <span>Stage: {story.currentStage}</span>
                      <span className="font-mono">{story.progress}%</span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-surface overflow-hidden">
                      <div className="h-full bg-brand rounded-full" style={{ width: `${story.progress}%` }} />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-subtle text-[11px] text-secondary-color flex items-start gap-1.5">
                    <ListTodo className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{story.nextAction}</span>
                  </div>
                </Link>
              ))
              )}
            </div>
          </div>

          {/* Environment Movement Pipeline */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-primary-color flex items-center gap-2">
                <Server className="w-4 h-4 text-emerald-400" />
                <span>Environment Movement (DEV → UAT → N2P → PROD)</span>
              </h3>
              <Link href="/environments" className="text-xs text-brand hover:underline">
                View matrix board
              </Link>
            </div>
            <EnvironmentBoard environments={environments || []} deployments={recentDeployments || []} />
          </div>
        </div>

        {/* Right Col: Daily Brief & Activity Log */}
        <div className="space-y-6">
          {/* Daily Brief Box */}
          <div className="rounded-xl border border-brand/30 bg-surface-elevated p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-subtle">
              <div className="flex items-center gap-2">
                <SunMedium className="w-4 h-4 text-brand" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-color">
                  Today&apos;s Focus Brief
                </h3>
              </div>
              <Link href="/my-day" className="text-xs text-brand font-medium hover:underline">
                Edit Plan
              </Link>
            </div>

            <p className="text-xs text-secondary-color leading-relaxed">
              Prioritize unblocking the downstream pipeline today before the release cutover.
            </p>

            <div className="space-y-2 pt-1">
              {(!dailyBrief || dailyBrief.length === 0) ? (
                <p className="text-xs text-muted-color py-2">No pending items in today&apos;s brief.</p>
              ) : (
                dailyBrief.map((item: string, i: number) => (
                <div key={i} className="flex items-start gap-2.5 p-2 rounded-lg bg-surface border border-subtle text-xs">
                  <span className="font-mono text-brand font-bold shrink-0">{i + 1}.</span>
                  <span className="text-primary-color leading-snug">{item}</span>
                </div>
              ))
              )}
            </div>
          </div>

          {/* Recent Live Activity Stream */}
          <div className="rounded-xl border border-subtle bg-surface p-5 space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-subtle">
              <Activity className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-color">
                Recent Delivery Activity
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              {(!recentActivity || recentActivity.length === 0) ? (
                <p className="text-xs text-muted-color py-2">No recent activity logged yet.</p>
              ) : (
                recentActivity.map((act: any) => (
                <div key={act.id} className="space-y-1 pb-2 border-b border-subtle last:border-0 last:pb-0">
                  <div className="flex items-center justify-between text-[11px] text-muted-color">
                    <span className="font-medium text-primary-color">{act.user}</span>
                    <span>
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-secondary-color leading-snug">{act.action}</p>
                </div>
              ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
