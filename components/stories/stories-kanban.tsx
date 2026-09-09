'use client';

import React from 'react';
import Link from 'next/link';
import { UserStory, StoryStatus } from '@/types';
import { HealthBadge, PriorityBadge, EnvironmentBadge, TeamBadge } from '@/components/shared/badges';
import { GitBranch, Clock, AlertTriangle, ArrowRight, MoveRight, CheckCircle2 } from 'lucide-react';

interface StoriesKanbanProps {
  stories: UserStory[];
  onStatusChange?: (storyId: string, newStatus: StoryStatus) => void;
}

const KANBAN_COLUMNS: {
  status: StoryStatus;
  title: string;
  color: string;
  badgeBg: string;
  description: string;
}[] = [
  {
    status: 'READY',
    title: 'Ready / Scoping',
    color: 'text-indigo-400',
    badgeBg: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
    description: 'Partner discussions & specs signed off',
  },
  {
    status: 'IN_PROGRESS',
    title: 'In Active Delivery',
    color: 'text-sky-400',
    badgeBg: 'bg-sky-500/10 border-sky-500/20 text-sky-400',
    description: 'Development, review, or N2P testing',
  },
  {
    status: 'WAITING',
    title: 'Waiting for Input',
    color: 'text-amber-400',
    badgeBg: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    description: 'Awaiting Business UAT or QA review',
  },
  {
    status: 'BLOCKED',
    title: 'Blocked / Blocker',
    color: 'text-rose-400',
    badgeBg: 'bg-rose-500/15 border-rose-500/30 text-rose-400',
    description: 'Blocked by dependency or schema',
  },
  {
    status: 'COMPLETED',
    title: 'Completed / Shipped',
    color: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    description: 'Passed InfoSec & deployed live',
  },
];

export function StoriesKanban({ stories, onStatusChange }: StoriesKanbanProps) {
  const handleTransition = async (story: UserStory, targetStatus: StoryStatus) => {
    if (onStatusChange) {
      onStatusChange(story.id, targetStatus);
    }
    try {
      await fetch(`/api/stories/${story.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x snap-mandatory">
      {KANBAN_COLUMNS.map((col) => {
        const columnStories = stories.filter((s) => {
          if (col.status === 'READY') {
            return s.status === 'READY' || s.status === 'NOT_STARTED';
          }
          return s.status === col.status;
        });

        return (
          <div
            key={col.status}
            className="flex-1 min-w-[280px] sm:min-w-[320px] max-w-[360px] rounded-xl border border-subtle bg-surface-subtle/50 flex flex-col shrink-0 snap-start shadow-xs"
          >
            {/* Column Header */}
            <div className="p-3.5 border-b border-subtle bg-surface rounded-t-xl space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${col.color.replace('text-', 'bg-')}`} />
                  <h3 className="text-xs font-semibold text-primary-color uppercase tracking-wider">
                    {col.title}
                  </h3>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold border ${col.badgeBg}`}>
                  {columnStories.length}
                </span>
              </div>
              <p className="text-[11px] text-muted-color">{col.description}</p>
            </div>

            {/* Column Cards Container */}
            <div className="p-2.5 flex-1 space-y-2.5 overflow-y-auto max-h-[calc(100vh-280px)] min-h-[160px]">
              {columnStories.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-color border border-dashed border-subtle rounded-lg">
                  No deliverables in this lane
                </div>
              ) : (
                columnStories.map((story) => (
                  <div
                    key={story.id}
                    className="p-3.5 rounded-lg border border-subtle bg-surface hover:border-hover hover:bg-surface-elevated transition-all space-y-3 shadow-xs group"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Link
                          href={`/stories/${story.id}`}
                          className="font-mono text-xs font-bold text-brand hover:underline"
                        >
                          {story.storyId}
                        </Link>
                        <HealthBadge health={story.health} delayDays={story.delayDays} />
                      </div>

                      <Link
                        href={`/stories/${story.id}`}
                        className="text-xs font-semibold text-primary-color group-hover:text-brand transition-colors block line-clamp-2 leading-snug"
                      >
                        {story.title}
                      </Link>

                      <div className="flex items-center gap-1.5 text-[11px] text-muted-color pt-0.5">
                        <GitBranch className="w-3 h-3 text-brand" />
                        <span className="truncate">{story.currentStageName || 'Development'}</span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-muted-color">
                        <span>Progress</span>
                        <span className="font-mono">{story.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-surface-subtle rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand rounded-full"
                          style={{ width: `${story.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Footer & Quick Transition Menu */}
                    <div className="pt-2 border-t border-subtle flex items-center justify-between text-[11px]">
                      <span className="text-secondary-color font-medium truncate max-w-[120px]">
                        {story.teamName}
                      </span>

                      <div className="flex items-center gap-1">
                        <select
                          value={story.status}
                          onChange={(e) => handleTransition(story, e.target.value as StoryStatus)}
                          className="h-6 px-1.5 rounded bg-surface-subtle border border-subtle text-[10px] text-secondary-color hover:text-primary-color outline-none focus:border-brand cursor-pointer"
                          title="Move card to different column"
                        >
                          <option value="NOT_STARTED">Move: Ready</option>
                          <option value="IN_PROGRESS">Move: In Progress</option>
                          <option value="WAITING">Move: Waiting</option>
                          <option value="BLOCKED">Move: Blocked</option>
                          <option value="COMPLETED">Move: Completed</option>
                        </select>

                        <Link
                          href={`/stories/${story.id}/ladder`}
                          className="p-1 rounded text-muted-color hover:text-brand hover:bg-surface-subtle"
                          title="Open Story Ladder"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
