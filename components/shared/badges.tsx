import React from 'react';
import { StoryStatus, Priority, HealthStatus, EnvironmentCode } from '@/types';
import { AlertCircle, AlertTriangle, CheckCircle2, Clock, PauseCircle, PlayCircle, ShieldAlert, XCircle } from 'lucide-react';

export function StatusBadge({ status }: { status: StoryStatus }) {
  switch (status) {
    case 'COMPLETED':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          Completed
        </span>
      );
    case 'IN_PROGRESS':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-sky-500/10 text-sky-400 border border-sky-500/20">
          <PlayCircle className="w-3 h-3 text-sky-400" />
          In Progress
        </span>
      );
    case 'WAITING':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Clock className="w-3 h-3 text-amber-400" />
          Waiting
        </span>
      );
    case 'BLOCKED':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
          <ShieldAlert className="w-3 h-3 text-rose-400" />
          Blocked
        </span>
      );
    case 'READY':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
          <PlayCircle className="w-3 h-3 text-indigo-400" />
          Ready
        </span>
      );
    case 'SKIPPED':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-slate-500/10 text-slate-400 border border-slate-500/20">
          <PauseCircle className="w-3 h-3 text-slate-400" />
          Skipped
        </span>
      );
    case 'CANCELLED':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-zinc-500/10 text-zinc-400 border border-zinc-500/20">
          <XCircle className="w-3 h-3 text-zinc-400" />
          Cancelled
        </span>
      );
    case 'NOT_STARTED':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-slate-500/10 text-slate-400 border border-slate-500/20">
          <Clock className="w-3 h-3 text-slate-400" />
          Not Started
        </span>
      );
  }
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  switch (priority) {
    case 'CRITICAL':
      return (
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
          <AlertCircle className="w-3 h-3" />
          Critical
        </span>
      );
    case 'HIGH':
      return (
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-amber-500/15 text-amber-400 border border-amber-500/25">
          <AlertTriangle className="w-3 h-3" />
          High
        </span>
      );
    case 'MEDIUM':
      return (
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-sky-500/10 text-sky-400 border border-sky-500/20">
          Medium
        </span>
      );
    case 'LOW':
    default:
      return (
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-slate-500/10 text-slate-400 border border-slate-500/20">
          Low
        </span>
      );
  }
}

export function HealthBadge({ health, delayDays = 0 }: { health: HealthStatus; delayDays?: number }) {
  switch (health) {
    case 'ON_TRACK':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          On Track
        </span>
      );
    case 'AT_RISK':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          At Risk {delayDays > 0 ? `(+${delayDays}d)` : ''}
        </span>
      );
    case 'DELAYED':
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/25">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
          Delayed (+{delayDays}d)
        </span>
      );
    case 'BLOCKED':
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-red-600/20 text-red-400 border border-red-500/30">
          <ShieldAlert className="w-3 h-3" />
          Blocked
        </span>
      );
  }
}

export function EnvironmentBadge({ env }: { env: EnvironmentCode | 'NONE' }) {
  if (env === 'NONE' || !env) {
    return <span className="text-xs text-muted-color">-</span>;
  }
  const colorMap: Record<EnvironmentCode, string> = {
    DEV: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    UAT: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    N2P: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
    PROD: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 font-semibold',
  };

  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-mono border ${colorMap[env] || 'bg-slate-500/10 text-slate-400'}`}>
      {env}
    </span>
  );
}

export function TeamBadge({ name, code, color = 'blue' }: { name: string; code: string; color?: string }) {
  const colorStyles: Record<string, string> = {
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    violet: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs border ${
        colorStyles[color] || colorStyles.blue
      }`}
      title={name}
    >
      <span className="font-mono font-semibold">{code}</span>
      <span className="hidden sm:inline text-slate-300">· {name}</span>
    </span>
  );
}
