'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X, Layers, SunMedium, Zap, Bell, Check } from 'lucide-react';
import { FunctionalTeam, Priority } from '@/types';

export function QuickCreateModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<'STORY' | 'DAILY_TASK' | 'QUICK_TASK' | 'REMINDER'>('STORY');
  const [teams, setTeams] = useState<FunctionalTeam[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Form states
  const [storyTitle, setStoryTitle] = useState('');
  const [storyTeamId, setStoryTeamId] = useState('');
  const [storyPriority, setStoryPriority] = useState<Priority>('HIGH');
  const [storyGoLive, setStoryGoLive] = useState(() => new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);

  const [dailyTaskTitle, setDailyTaskTitle] = useState('');
  const [dailyTaskBlock, setDailyTaskBlock] = useState<'MORNING' | 'AFTERNOON' | 'EVENING'>('MORNING');
  const [dailyTaskMinutes, setDailyTaskMinutes] = useState(30);
  const [dailyTaskPriority, setDailyTaskPriority] = useState<Priority>('MEDIUM');

  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [quickTaskEnv, setQuickTaskEnv] = useState<'DEV' | 'UAT' | 'N2P' | 'PROD'>('DEV');

  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderRecipient, setReminderRecipient] = useState('');
  const [reminderDate, setReminderDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Load teams for dropdown
  useEffect(() => {
    if (isOpen) {
      fetch('/api/teams')
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.data.length > 0) {
            setTeams(data.data);
            if (!storyTeamId) setStoryTeamId(data.data[0].id);
          }
        })
        .catch(console.error);
    }
  }, [isOpen, storyTeamId]);

  if (!isOpen) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');

    try {
      if (tab === 'STORY') {
        const selectedTeam = teams.find((t) => t.id === storyTeamId);
        const res = await fetch('/api/stories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: storyTitle,
            teamId: storyTeamId,
            teamName: selectedTeam?.name || 'Backend Engineering',
            priority: storyPriority,
            plannedGoLive: storyGoLive,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setSuccessMsg(`Created ${data.data.storyId}!`);
          setTimeout(() => {
            onClose();
            router.push(`/stories/${data.data.id}`);
            router.refresh();
          }, 600);
        }
      } else if (tab === 'DAILY_TASK') {
        const res = await fetch('/api/daily-tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: dailyTaskTitle,
            timeBlock: dailyTaskBlock,
            estimatedMinutes: dailyTaskMinutes,
            priority: dailyTaskPriority,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setSuccessMsg('Added to My Day planner!');
          setTimeout(() => {
            onClose();
            router.push('/my-day');
            router.refresh();
          }, 600);
        }
      } else if (tab === 'QUICK_TASK') {
        const res = await fetch('/api/quick-tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: quickTaskTitle,
            environment: quickTaskEnv,
            priority: 'HIGH',
          }),
        });
        const data = await res.json();
        if (data.success) {
          setSuccessMsg(`Created ${data.data.taskId}!`);
          setTimeout(() => {
            onClose();
            router.push('/quick-tasks');
            router.refresh();
          }, 600);
        }
      } else if (tab === 'REMINDER') {
        const res = await fetch('/api/reminders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: reminderTitle,
            recipientName: reminderRecipient,
            reminderDate,
            priority: 'HIGH',
          }),
        });
        const data = await res.json();
        if (data.success) {
          setSuccessMsg('Reminder scheduled!');
          setTimeout(() => {
            onClose();
            router.push('/reminders');
            router.refresh();
          }, 600);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-100">
      <div className="w-full max-w-lg rounded-xl border border-subtle bg-surface p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-subtle">
          <div>
            <h3 className="text-base font-semibold text-primary-color">Quick Create</h3>
            <p className="text-xs text-secondary-color">Instantly draft deliverables into FlowTrack</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-md text-secondary-color hover:text-primary-color">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-surface-subtle border border-subtle">
          <button
            type="button"
            onClick={() => setTab('STORY')}
            className={`py-1.5 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 transition-colors ${
              tab === 'STORY' ? 'bg-brand text-white shadow-xs' : 'text-secondary-color hover:text-primary-color'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Story</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('DAILY_TASK')}
            className={`py-1.5 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 transition-colors ${
              tab === 'DAILY_TASK' ? 'bg-brand text-white shadow-xs' : 'text-secondary-color hover:text-primary-color'
            }`}
          >
            <SunMedium className="w-3.5 h-3.5" />
            <span>My Day</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('QUICK_TASK')}
            className={`py-1.5 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 transition-colors ${
              tab === 'QUICK_TASK' ? 'bg-brand text-white shadow-xs' : 'text-secondary-color hover:text-primary-color'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Task</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('REMINDER')}
            className={`py-1.5 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 transition-colors ${
              tab === 'REMINDER' ? 'bg-brand text-white shadow-xs' : 'text-secondary-color hover:text-primary-color'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Reminder</span>
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          {tab === 'STORY' && (
            <>
              <div>
                <label className="block text-xs font-medium text-secondary-color mb-1.5">
                  Story Title *
                </label>
                <input
                  type="text"
                  required
                  value={storyTitle}
                  onChange={(e) => setStoryTitle(e.target.value)}
                  placeholder="e.g., Stripe Payment Intent Integration"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs focus:border-brand outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-secondary-color mb-1.5">
                    Functional Team *
                  </label>
                  <select
                    value={storyTeamId}
                    onChange={(e) => setStoryTeamId(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs focus:border-brand outline-none"
                  >
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-secondary-color mb-1.5">
                    Priority
                  </label>
                  <select
                    value={storyPriority}
                    onChange={(e) => setStoryPriority(e.target.value as Priority)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs focus:border-brand outline-none"
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-secondary-color mb-1.5">
                  Target Go-Live Date
                </label>
                <input
                  type="date"
                  value={storyGoLive}
                  onChange={(e) => setStoryGoLive(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs focus:border-brand outline-none"
                />
              </div>
            </>
          )}

          {tab === 'DAILY_TASK' && (
            <>
              <div>
                <label className="block text-xs font-medium text-secondary-color mb-1.5">
                  Task To Complete Today *
                </label>
                <input
                  type="text"
                  required
                  value={dailyTaskTitle}
                  onChange={(e) => setDailyTaskTitle(e.target.value)}
                  placeholder="e.g., Run UAT smoke test & review PR comments"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs focus:border-brand outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-secondary-color mb-1.5">
                    Time Block
                  </label>
                  <select
                    value={dailyTaskBlock}
                    onChange={(e) => setDailyTaskBlock(e.target.value as any)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs focus:border-brand outline-none"
                  >
                    <option value="MORNING">Morning Focus</option>
                    <option value="AFTERNOON">Afternoon Execution</option>
                    <option value="EVENING">Evening Wrap-up</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-secondary-color mb-1.5">
                    Est. Minutes
                  </label>
                  <input
                    type="number"
                    min={5}
                    step={5}
                    value={dailyTaskMinutes}
                    onChange={(e) => setDailyTaskMinutes(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs focus:border-brand outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {tab === 'QUICK_TASK' && (
            <>
              <div>
                <label className="block text-xs font-medium text-secondary-color mb-1.5">
                  Quick Task Title *
                </label>
                <input
                  type="text"
                  required
                  value={quickTaskTitle}
                  onChange={(e) => setQuickTaskTitle(e.target.value)}
                  placeholder="e.g., Bump Redis connection timeout on N2P"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs focus:border-brand outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-secondary-color mb-1.5">
                  Target Environment
                </label>
                <select
                  value={quickTaskEnv}
                  onChange={(e) => setQuickTaskEnv(e.target.value as any)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs focus:border-brand outline-none"
                >
                  <option value="DEV">DEV (Sandbox)</option>
                  <option value="UAT">UAT (Integration)</option>
                  <option value="N2P">N2P (Staging)</option>
                  <option value="PROD">PROD (Live)</option>
                </select>
              </div>
            </>
          )}

          {tab === 'REMINDER' && (
            <>
              <div>
                <label className="block text-xs font-medium text-secondary-color mb-1.5">
                  Follow-Up Objective *
                </label>
                <input
                  type="text"
                  required
                  value={reminderTitle}
                  onChange={(e) => setReminderTitle(e.target.value)}
                  placeholder="e.g., Code review signoff for US-1045 PR-412"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs focus:border-brand outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-secondary-color mb-1.5">
                    Follow-Up With
                  </label>
                  <input
                    type="text"
                    required
                    value={reminderRecipient}
                    onChange={(e) => setReminderRecipient(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs focus:border-brand outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-secondary-color mb-1.5">
                    Target Date
                  </label>
                  <input
                    type="date"
                    value={reminderDate}
                    onChange={(e) => setReminderDate(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs focus:border-brand outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {successMsg && (
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-subtle">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-subtle bg-surface-subtle text-xs text-secondary-color hover:text-primary-color"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-1.5 rounded-lg bg-brand text-white font-medium text-xs hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {submitting ? 'Creating...' : 'Create Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
