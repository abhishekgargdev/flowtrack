'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { UserStory, Release, Reminder } from '@/types';

interface CalendarEvent {
  dateStr: string;
  id: string;
  href?: string;
  title: string;
  type: 'STORY' | 'GOLIVE' | 'RELEASE' | 'REMINDER';
  color: string;
}

export default function CalendarPage() {
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [stories, setStories] = useState<UserStory[]>([]);
  const [releases, setReleases] = useState<Release[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/stories').then((r) => r.json()).catch(() => ({ success: false })),
      fetch('/api/releases').then((r) => r.json()).catch(() => ({ success: false })),
      fetch('/api/reminders').then((r) => r.json()).catch(() => ({ success: false })),
    ])
      .then(([storiesRes, releasesRes, remindersRes]) => {
        if (!active) return;
        if (storiesRes.success && Array.isArray(storiesRes.data)) setStories(storiesRes.data);
        if (releasesRes.success && Array.isArray(releasesRes.data)) setReleases(releasesRes.data);
        if (remindersRes.success && Array.isArray(remindersRes.data)) setReminders(remindersRes.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const events = useMemo<CalendarEvent[]>(() => {
    const list: CalendarEvent[] = [];

    stories.forEach((story) => {
      if (story.plannedEnd) {
        list.push({
          dateStr: story.plannedEnd.slice(0, 10),
          id: story.id,
          href: `/stories/${story.id}`,
          title: `${story.storyId}: ${story.title}`,
          type: 'STORY',
          color: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
        });
      }
      if (story.plannedGoLive) {
        list.push({
          dateStr: story.plannedGoLive.slice(0, 10),
          id: `${story.id}-golive`,
          href: `/stories/${story.id}`,
          title: `${story.storyId} Go-Live Target`,
          type: 'GOLIVE',
          color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
        });
      }
    });

    releases.forEach((rel) => {
      const target = rel.targetDate || rel.goLive || rel.plannedEnd;
      if (target) {
        list.push({
          dateStr: target.slice(0, 10),
          id: rel.id,
          href: '/releases',
          title: `${rel.releaseId}: ${rel.name}`,
          type: 'RELEASE',
          color: 'text-brand bg-brand/10 border-brand/20',
        });
      }
    });

    reminders.forEach((rem) => {
      if (rem.reminderDate && rem.status === 'PENDING') {
        list.push({
          dateStr: rem.reminderDate.slice(0, 10),
          id: rem.id,
          href: '/reminders',
          title: rem.title,
          type: 'REMINDER',
          color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
        });
      }
    });

    return list;
  }, [stories, releases, reminders]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthLabel = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const firstDayOffset = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = new Date().toISOString().split('T')[0];

  const leadingBlanks = Array.from({ length: firstDayOffset }, (_, i) => i);
  const daysInMonth = Array.from({ length: totalDaysInMonth }, (_, i) => i + 1);

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const monthEventsCount = events.filter((e) => e.dateStr.startsWith(monthPrefix)).length;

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
            Live story deadlines, scheduled production Go-Live targets, releases, and pending reminders ({monthEventsCount} this month).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            className="p-1.5 rounded-lg border border-subtle bg-surface text-secondary-color hover:text-primary-color cursor-pointer"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              const now = new Date();
              setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
            }}
            className="text-xs font-semibold text-primary-color px-2.5 py-1 rounded-lg hover:bg-surface-subtle cursor-pointer"
          >
            {monthLabel}
          </button>
          <button
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            className="p-1.5 rounded-lg border border-subtle bg-surface text-secondary-color hover:text-primary-color cursor-pointer"
            aria-label="Next month"
          >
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

        {loading ? (
          <div className="p-10 text-center text-xs text-muted-color">Loading calendar milestones from database...</div>
        ) : (
          <div className="grid grid-cols-7 auto-rows-[110px] divide-x divide-y divide-subtle">
            {leadingBlanks.map((blank) => (
              <div key={`blank-${blank}`} className="p-2 bg-surface-subtle/30" />
            ))}

            {daysInMonth.map((day) => {
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayEvents = events.filter((e) => e.dateStr === dateStr);
              const isToday = dateStr === todayStr;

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
                      <Link
                        key={`${evt.id}-${idx}`}
                        href={evt.href || '/stories'}
                        className={`block px-1.5 py-0.5 rounded text-[10px] font-medium border truncate hover:opacity-90 ${evt.color}`}
                        title={evt.title}
                      >
                        {evt.title}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
