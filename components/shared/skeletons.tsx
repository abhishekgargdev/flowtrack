import React from 'react';

export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-subtle bg-surface p-5 space-y-4 animate-pulse">
      <div className="h-4 w-1/3 bg-surface-elevated rounded" />
      <div className="h-8 w-1/2 bg-surface-elevated rounded" />
      <div className="h-3 w-3/4 bg-surface-elevated rounded" />
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="rounded-xl border border-subtle bg-surface overflow-hidden">
      <div className="h-10 bg-surface-subtle border-b border-subtle px-4 flex items-center gap-4">
        <div className="h-3 w-16 bg-surface-elevated rounded" />
        <div className="h-3 w-32 bg-surface-elevated rounded" />
        <div className="h-3 w-20 bg-surface-elevated rounded" />
        <div className="h-3 w-24 bg-surface-elevated rounded" />
      </div>
      <div className="divide-y divide-subtle">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-4 py-3.5 flex items-center justify-between gap-4 animate-pulse">
            <div className="flex items-center gap-3 w-1/3">
              <div className="w-12 h-4 bg-surface-elevated rounded" />
              <div className="w-40 h-4 bg-surface-elevated rounded" />
            </div>
            <div className="w-20 h-4 bg-surface-elevated rounded" />
            <div className="w-16 h-4 bg-surface-elevated rounded" />
            <div className="w-24 h-4 bg-surface-elevated rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function LadderSkeleton() {
  return (
    <div className="rounded-xl border border-subtle bg-surface p-6 space-y-4 animate-pulse">
      <div className="h-5 w-48 bg-surface-elevated rounded" />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 bg-surface-subtle rounded-lg border border-subtle p-3 space-y-2">
            <div className="h-3 w-20 bg-surface-elevated rounded" />
            <div className="h-4 w-32 bg-surface-elevated rounded" />
            <div className="h-2 w-full bg-surface-elevated rounded mt-4" />
          </div>
        ))}
      </div>
    </div>
  );
}
