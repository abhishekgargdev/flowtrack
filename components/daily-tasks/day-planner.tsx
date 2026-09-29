'use client';

import React, { useState, useEffect } from 'react';
import { DailyTask, Priority } from '@/types';
import { PriorityBadge } from '@/components/shared/badges';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Pagination } from '@/components/shared/pagination';
import confetti from 'canvas-confetti';
import {
  SunMedium,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
  Target,
  Check,
  ChevronDown,
  ChevronUp,
  Edit2,
  X,
} from 'lucide-react';

export function DayPlanner() {
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [activeTab, setActiveTab] = useState<'ALL' | 'MORNING' | 'AFTERNOON' | 'EVENING' | 'FOCUS'>('ALL');

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newBlock, setNewBlock] = useState<'MORNING' | 'AFTERNOON' | 'EVENING'>('MORNING');
  const [newMinutes, setNewMinutes] = useState(30);
  const [newPriority, setNewPriority] = useState<Priority>('HIGH');
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  // Edit task state
  const [editingTask, setEditingTask] = useState<DailyTask | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBlock, setEditBlock] = useState<'MORNING' | 'AFTERNOON' | 'EVENING'>('MORNING');
  const [editMinutes, setEditMinutes] = useState(30);
  const [editPriority, setEditPriority] = useState<Priority>('HIGH');
  const [editNotes, setEditNotes] = useState('');

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const todayDateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  useEffect(() => {
    let active = true;
    fetch('/api/daily-tasks')
      .then((r) => r.json())
      .then((json) => {
        if (active && json.success) {
          setTasks(json.data.tasks);
        }
      })
      .catch(console.error);

    return () => {
      active = false;
    };
  }, []);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch('/api/daily-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          timeBlock: newBlock,
          estimatedMinutes: newMinutes,
          priority: newPriority,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setTasks((prev) => [json.data, ...prev]);
        setNewTitle('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleTask = async (task: DailyTask) => {
    const updatedStatus = !task.completed;

    if (updatedStatus) {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 },
      });
    }

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, completed: updatedStatus } : t))
    );

    try {
      await fetch(`/api/daily-tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: updatedStatus }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const openDeleteDialog = (task: DailyTask) => {
    setDeleteTarget({ id: task.id, title: task.title });
  };

  const confirmDeleteTask = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/daily-tasks/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setTasks((prev) => prev.filter((t) => t.id !== deleteTarget.id));
        setDeleteTarget(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const startEditTask = (task: DailyTask) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditBlock(task.timeBlock);
    setEditMinutes(task.estimatedMinutes || 30);
    setEditPriority(task.priority);
    setEditNotes(task.notes || '');
  };

  const handleSaveEditTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim()) return;

    try {
      const res = await fetch(`/api/daily-tasks/${editingTask.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle.trim(),
          timeBlock: editBlock,
          estimatedMinutes: editMinutes,
          priority: editPriority,
          notes: editNotes.trim(),
        }),
      });
      const json = await res.json();
      if (json.success) {
        setTasks((prev) => prev.map((t) => (t.id === editingTask.id ? json.data : t)));
        setEditingTask(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSetFocus = async (task: DailyTask) => {
    const updated = !task.isFocusTarget;
    setTasks((prev) =>
      prev.map((t) => ({ ...t, isFocusTarget: t.id === task.id ? updated : false }))
    );
    try {
      await fetch(`/api/daily-tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFocusTarget: updated }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Calculations for Overview
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const remainingCount = totalCount - completedCount;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const totalMinutes = tasks.reduce((sum, t) => sum + (t.estimatedMinutes || 30), 0);
  const remainingMinutes = tasks
    .filter((t) => !t.completed)
    .reduce((sum, t) => sum + (t.estimatedMinutes || 30), 0);

  const focusTarget = tasks.find((t) => t.isFocusTarget && !t.completed) || tasks.find((t) => !t.completed);

  const filteredTasks = tasks.filter((t) => {
    if (activeTab === 'MORNING') return t.timeBlock === 'MORNING';
    if (activeTab === 'AFTERNOON') return t.timeBlock === 'AFTERNOON';
    if (activeTab === 'EVENING') return t.timeBlock === 'EVENING';
    if (activeTab === 'FOCUS') return t.isFocusTarget || t.id === focusTarget?.id;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Hero Day Header */}
      <div className="rounded-2xl border border-subtle bg-gradient-to-br from-surface via-surface to-surface-elevated p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-brand">
              <SunMedium className="w-4 h-4" />
              <span suppressHydrationWarning>{todayDateStr}</span>
              <span className="text-muted-color">·</span>
              <span className="text-secondary-color">Personal Day Planner</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-primary-color">
              Plan Your Day & Command Center
            </h1>
            <p className="text-xs text-secondary-color max-w-xl">
              Organize today&apos;s critical actions, pull next actions from user stories, and ship with uninterrupted focus.
            </p>
          </div>

          {/* Quick Metrics Badge */}
          <div className="flex items-center gap-4 bg-surface-subtle p-3 rounded-xl border border-subtle">
            <div className="text-center px-2">
              <div className="text-xl font-bold font-mono text-primary-color">{progressPct}%</div>
              <div className="text-[10px] text-muted-color uppercase">Completed</div>
            </div>
            <div className="h-8 w-px bg-subtle" />
            <div className="text-center px-2">
              <div className="text-xl font-bold font-mono text-brand">{remainingCount}</div>
              <div className="text-[10px] text-muted-color uppercase">Remaining</div>
            </div>
            <div className="h-8 w-px bg-subtle" />
            <div className="text-center px-2">
              <div className="text-xl font-bold font-mono text-emerald-400">{(remainingMinutes / 60).toFixed(1)}h</div>
              <div className="text-[10px] text-muted-color uppercase">Focus Time</div>
            </div>
          </div>
        </div>

        {/* Day Progress Bar */}
        <div className="mt-5 space-y-1.5">
          <div className="flex justify-between text-xs text-secondary-color">
            <span>Overall Day Progress</span>
            <span className="font-mono text-primary-color font-semibold">
              {completedCount} of {totalCount} tasks completed
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden border border-subtle">
            <div
              className="h-full bg-brand rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Day Overview / Briefing Box */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <h3 className="text-xs font-semibold text-primary-color uppercase tracking-wider">
                Morning Focus
              </h3>
            </div>
            <span className="text-xs font-mono text-muted-color">
              {tasks.filter((t) => t.timeBlock === 'MORNING').length} tasks
            </span>
          </div>
          <p className="text-xs text-secondary-color">
            High-leverage tasks: Testing N2P deployments, PR code reviews, and unblocking downstream environments.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
              <h3 className="text-xs font-semibold text-primary-color uppercase tracking-wider">
                Afternoon Execution
              </h3>
            </div>
            <span className="text-xs font-mono text-muted-color">
              {tasks.filter((t) => t.timeBlock === 'AFTERNOON').length} tasks
            </span>
          </div>
          <p className="text-xs text-secondary-color">
            Cross-team syncs: Business UAT scenario follow-ups with Neha, DBA reviews with David.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-subtle bg-surface space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-violet-400" />
              <h3 className="text-xs font-semibold text-primary-color uppercase tracking-wider">
                Evening Wrap-up
              </h3>
            </div>
            <span className="text-xs font-mono text-muted-color">
              {tasks.filter((t) => t.timeBlock === 'EVENING').length} tasks
            </span>
          </div>
          <p className="text-xs text-secondary-color">
            Packaging release changelogs, staging checklist audits, and setting tomorrow&apos;s targets.
          </p>
        </div>
      </div>

      {/* Primary Focus Spotlight */}
      {focusTarget && (
        <div className="p-4 rounded-xl border border-brand/40 bg-brand/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-brand text-white shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-brand">
                  Current Target Focus
                </span>
                {focusTarget.storyNumber && (
                  <span className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-surface border border-subtle text-primary-color">
                    {focusTarget.storyNumber}
                  </span>
                )}
              </div>
              <h4 className="text-sm font-semibold text-primary-color mt-0.5">
                {focusTarget.title}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleToggleTask(focusTarget)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand text-white font-medium text-xs hover:opacity-90 transition-opacity"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Mark Done</span>
            </button>
          </div>
        </div>
      )}

      {/* Task Creation Form */}
      <div className="rounded-xl border border-subtle bg-surface p-4 space-y-3">
        <h3 className="text-xs font-semibold text-secondary-color uppercase tracking-wider">
          Add Task To Your Day
        </h3>
        <form onSubmit={handleCreateTask} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="What do you need to accomplish? (e.g., Verify 3DS refund edge case on N2P)"
            className="flex-1 h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
          />

          <select
            value={newBlock}
            onChange={(e) => setNewBlock(e.target.value as any)}
            className="h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
          >
            <option value="MORNING">Morning Focus</option>
            <option value="AFTERNOON">Afternoon</option>
            <option value="EVENING">Evening</option>
          </select>

          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as Priority)}
            className="h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
          >
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <button
            type="submit"
            className="flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-brand text-white text-xs font-medium hover:opacity-90 transition-opacity shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Task</span>
          </button>
        </form>
      </div>

      {/* Task List Controls & Filters */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-subtle">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-subtle border border-subtle">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                activeTab === 'ALL' ? 'bg-surface text-primary-color shadow-xs' : 'text-secondary-color hover:text-primary-color'
              }`}
            >
              All Today ({tasks.length})
            </button>
            <button
              onClick={() => setActiveTab('MORNING')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                activeTab === 'MORNING' ? 'bg-surface text-primary-color shadow-xs' : 'text-secondary-color hover:text-primary-color'
              }`}
            >
              Morning
            </button>
            <button
              onClick={() => setActiveTab('AFTERNOON')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                activeTab === 'AFTERNOON' ? 'bg-surface text-primary-color shadow-xs' : 'text-secondary-color hover:text-primary-color'
              }`}
            >
              Afternoon
            </button>
            <button
              onClick={() => setActiveTab('EVENING')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                activeTab === 'EVENING' ? 'bg-surface text-primary-color shadow-xs' : 'text-secondary-color hover:text-primary-color'
              }`}
            >
              Evening
            </button>
            <button
              onClick={() => setActiveTab('FOCUS')}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                activeTab === 'FOCUS' ? 'bg-surface text-brand shadow-xs' : 'text-secondary-color hover:text-primary-color'
              }`}
            >
              Focus Target
            </button>
          </div>
        </div>

        {/* Task Items */}
        <div className="space-y-2">
          {filteredTasks.length === 0 ? (
            <div className="py-12 text-center rounded-xl border border-subtle bg-surface p-6 space-y-2">
              <SunMedium className="w-8 h-8 text-muted-color mx-auto" />
              <div className="text-sm font-semibold text-primary-color">No tasks in this block</div>
              <p className="text-xs text-secondary-color">
                Add an item above to structure your day effectively.
              </p>
            </div>
          ) : (
            filteredTasks.map((task) => {
              const isExpanded = expandedTaskId === task.id;

              return (
                <div
                  key={task.id}
                  className={`rounded-xl border transition-all ${
                    task.completed
                      ? 'border-subtle bg-surface-subtle/50 opacity-75'
                      : task.isFocusTarget
                      ? 'border-brand bg-surface shadow-xs'
                      : 'border-subtle bg-surface hover:border-hover'
                  }`}
                >
                  <div className="p-3.5 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1">
                      <button
                        onClick={() => handleToggleTask(task)}
                        className="mt-0.5 text-secondary-color hover:text-brand transition-colors cursor-pointer"
                        title={task.completed ? 'Mark incomplete' : 'Mark completed'}
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Circle className="w-5 h-5 text-muted-color hover:text-primary-color" />
                        )}
                      </button>

                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-xs font-medium ${
                              task.completed ? 'line-through text-muted-color' : 'text-primary-color'
                            }`}
                          >
                            {task.title}
                          </span>

                          {task.storyNumber && (
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-brand/10 text-brand border border-brand/20 font-semibold">
                              {task.storyNumber}
                            </span>
                          )}

                          <PriorityBadge priority={task.priority} />
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-color">
                          <span className="capitalize">{task.timeBlock.toLowerCase()}</span>
                          <span>·</span>
                          <span className="flex items-center gap-1 font-mono">
                            <Clock className="w-3 h-3" />
                            {task.estimatedMinutes}m
                          </span>
                          {task.checklist && task.checklist.length > 0 && (
                            <>
                              <span>·</span>
                              <span>
                                {task.checklist.filter((c) => c.completed).length}/{task.checklist.length} sub-tasks
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleSetFocus(task)}
                        className={`p-1.5 rounded-lg text-xs transition-colors ${
                          task.isFocusTarget
                            ? 'bg-brand/10 text-brand'
                            : 'text-muted-color hover:text-primary-color hover:bg-surface-elevated'
                        }`}
                        title={task.isFocusTarget ? 'Active Focus' : 'Set as Focus Target'}
                      >
                        <Target className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => startEditTask(task)}
                        className="p-1.5 rounded-lg text-muted-color hover:text-brand hover:bg-surface-elevated transition-colors"
                        title="Edit Task"
                      >
                        <Edit2 className="w-4 h-4 text-brand" />
                      </button>

                      <button
                        onClick={() => openDeleteDialog(task)}
                        className="p-1.5 rounded-lg text-muted-color hover:text-rose-400 hover:bg-surface-elevated transition-colors cursor-pointer"
                        title="Delete Task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      {task.checklist && task.checklist.length > 0 && (
                        <button
                          onClick={() => setExpandedTaskId(isExpanded ? null : task.id)}
                          className="p-1.5 rounded-lg text-muted-color hover:text-primary-color"
                        >
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expanded Sub-task checklist */}
                  {isExpanded && task.checklist && (
                    <div className="px-4 pb-3.5 pt-1 border-t border-subtle bg-surface-subtle/50 space-y-1.5 text-xs">
                      <div className="text-[11px] font-semibold text-muted-color uppercase tracking-wider mb-1">
                        Sub-tasks Checklist
                      </div>
                      {task.checklist.map((item) => (
                        <div key={item.id} className="flex items-center gap-2 text-secondary-color">
                          <Check className={`w-3.5 h-3.5 ${item.completed ? 'text-emerald-400' : 'text-muted-color'}`} />
                          <span className={item.completed ? 'line-through text-muted-color' : ''}>
                            {item.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {filteredTasks.length > pageSize && (
          <div className="pt-2">
            <Pagination
              currentPage={currentPage}
              totalPages={Math.max(1, Math.ceil(filteredTasks.length / pageSize))}
              totalItems={filteredTasks.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={setPageSize}
              pageSizeOptions={[6, 8, 12, 20]}
            />
          </div>
        )}
      </div>

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-primary-color">Edit Daily Task</h3>
                  <span className="text-[11px] text-muted-color font-mono">ID: {editingTask.id}</span>
                </div>
              </div>
              <button
                onClick={() => setEditingTask(null)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color hover:bg-surface-elevated transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditTask} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Task Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Time Block</label>
                  <select
                    value={editBlock}
                    onChange={(e) => setEditBlock(e.target.value as any)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    <option value="MORNING">Morning</option>
                    <option value="AFTERNOON">Afternoon</option>
                    <option value="EVENING">Evening</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Priority</label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as Priority)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Est. Minutes</label>
                  <input
                    type="number"
                    min="5"
                    max="480"
                    step="5"
                    value={editMinutes}
                    onChange={(e) => setEditMinutes(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Notes / Context</label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Additional context or criteria for this task..."
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-subtle bg-surface-subtle hover:bg-surface-elevated text-secondary-color"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-brand text-white hover:opacity-90"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Popup */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Daily Task"
        message="Are you sure you want to remove this task from today's plan? This action cannot be undone."
        itemName={deleteTarget?.title}
        itemType="Daily Task"
        isLoading={isDeleting}
        onConfirm={confirmDeleteTask}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
