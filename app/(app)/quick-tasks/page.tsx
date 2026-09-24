'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { QuickTask, Priority, StoryStatus, CodeEnvironment, TaskPullRequest, TaskCommit, TaskComment } from '@/types';
import { StatusBadge } from '@/components/shared/badges';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Pagination } from '@/components/shared/pagination';
import {
  Zap,
  Plus,
  CheckCircle2,
  Circle,
  Edit2,
  Trash2,
  X,
  Clock,
  Calendar,
  GitBranch,
  Copy,
  Check,
  Sparkles,
  GitPullRequest,
  ExternalLink,
  GitCommit,
  MessageSquare,
  Send,
  ArrowRight,
  Search,
  Filter,
  Layers,
  Laptop,
  Server,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  AlertCircle,
  Hash,
} from 'lucide-react';

function generateRandomHash(): string {
  return Math.random().toString(36).substring(2, 9);
}

function generatePrNumber(): string {
  return `PR #${Math.floor(180 + Math.random() * 50)}`;
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
}

function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}

function getIsoTimestamp(): string {
  return new Date().toISOString();
}

function generateBranchName(inputTitle: string, p: Priority = 'HIGH'): string {
  if (!inputTitle.trim()) return '';
  const clean = inputTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const prefix = p === 'CRITICAL' ? 'hotfix' : 'fix';
  return `${prefix}/qt-${clean}`;
}

const ENVIRONMENTS: { code: CodeEnvironment; label: string; color: string; bg: string; border: string }[] = [
  { code: 'LOCAL', label: 'Local Dev', color: 'text-zinc-400', bg: 'bg-zinc-500/10', border: 'border-zinc-500/30' },
  { code: 'DEV', label: 'DEV Sandbox', color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
  { code: 'UAT', label: 'UAT Integration', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
  { code: 'N2P', label: 'N2P Staging', color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/30' },
  { code: 'PROD', label: 'PROD Live', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
];

export default function QuickTasksPage() {
  const [tasks, setTasks] = useState<QuickTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [envFilter, setEnvFilter] = useState<'ALL' | CodeEnvironment>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED' | 'BLOCKED'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | Priority>('ALL');
  const [viewMode, setViewMode] = useState<'CARDS' | 'COMPACT'>('CARDS');

  // Expanded commits/comments section on cards
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  // Inline Add PR form state for specific task
  const [addingPrTaskId, setAddingPrTaskId] = useState<string | null>(null);
  const [inlinePrUrl, setInlinePrUrl] = useState('');
  const [inlinePrTitle, setInlinePrTitle] = useState('');
  const [inlinePrEnv, setInlinePrEnv] = useState<CodeEnvironment>('DEV');

  // Inline Add Commit state for specific task
  const [commitInputs, setCommitInputs] = useState<Record<string, { message: string; hash: string; env: CodeEnvironment }>>({});

  // Inline Add Comment state for specific task
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // New Task Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newBranch, setNewBranch] = useState('');
  const [newCurrentEnv, setNewCurrentEnv] = useState<CodeEnvironment>('LOCAL');
  const [newPushedEnvs, setNewPushedEnvs] = useState<CodeEnvironment[]>(['LOCAL']);
  const [newPriority, setNewPriority] = useState<Priority>('HIGH');
  const [newPlannedEnd, setNewPlannedEnd] = useState(getTodayDateString);
  const [newPrUrl, setNewPrUrl] = useState('');
  const [newPrTitle, setNewPrTitle] = useState('');
  const [newInitialCommitMsg, setNewInitialCommitMsg] = useState('');

  // Edit Task Modal State
  const [editingTask, setEditingTask] = useState<QuickTask | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editBranch, setEditBranch] = useState('');
  const [editCurrentEnv, setEditCurrentEnv] = useState<CodeEnvironment>('LOCAL');
  const [editPushedEnvs, setEditPushedEnvs] = useState<CodeEnvironment[]>([]);
  const [editPriority, setEditPriority] = useState<Priority>('HIGH');
  const [editStatus, setEditStatus] = useState<StoryStatus>('IN_PROGRESS');
  const [editPlannedEnd, setEditPlannedEnd] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Delete Target Dialog
  const [deleteTarget, setDeleteTarget] = useState<QuickTask | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  useEffect(() => {
    let active = true;
    fetch('/api/quick-tasks')
      .then((r) => r.json())
      .then((json) => {
        if (active && json.success) {
          // Normalize tasks to ensure currentEnvironment and pushedEnvironments exist
          const normalized = json.data.map((t: QuickTask) => {
            const currentEnv: CodeEnvironment =
              t.currentEnvironment || (t.environment as CodeEnvironment) || 'LOCAL';
            const pushedEnvs: CodeEnvironment[] =
              t.pushedEnvironments && t.pushedEnvironments.length > 0
                ? t.pushedEnvironments
                : [currentEnv];
            return {
              ...t,
              currentEnvironment: currentEnv,
              pushedEnvironments: pushedEnvs,
              commits: t.commits || [],
              comments: t.comments || [],
              prLinks: t.prLinks || (t.prLink ? [{ id: `pr-${t.id}`, url: t.prLink, title: 'Pull Request', environment: currentEnv, status: 'OPEN' }] : []),
            };
          });
          setTasks(normalized);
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

  const copyToClipboard = (text: string, id: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Toggle Pushed Environment in New Task form
  const toggleNewPushedEnv = (env: CodeEnvironment) => {
    if (newPushedEnvs.includes(env)) {
      if (newPushedEnvs.length === 1) return; // keep at least one
      setNewPushedEnvs(newPushedEnvs.filter((e) => e !== env));
    } else {
      setNewPushedEnvs([...newPushedEnvs, env]);
    }
  };

  // Toggle Pushed Environment in Edit Task form
  const toggleEditPushedEnv = (env: CodeEnvironment) => {
    if (editPushedEnvs.includes(env)) {
      if (editPushedEnvs.length === 1) return;
      setEditPushedEnvs(editPushedEnvs.filter((e) => e !== env));
    } else {
      setEditPushedEnvs([...editPushedEnvs, env]);
    }
  };

  // Toggle Pushed Environment directly on a card
  const handleToggleCardPushedEnv = async (task: QuickTask, env: CodeEnvironment) => {
    const currentPushed = task.pushedEnvironments || [task.currentEnvironment || 'LOCAL'];
    const updatedPushed = currentPushed.includes(env)
      ? currentPushed.length > 1
        ? currentPushed.filter((e) => e !== env)
        : currentPushed
      : [...currentPushed, env];

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, pushedEnvironments: updatedPushed } : t))
    );

    try {
      await fetch(`/api/quick-tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pushedEnvironments: updatedPushed }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Set Current Environment directly on a card
  const handleSetCardCurrentEnv = async (task: QuickTask, env: CodeEnvironment) => {
    const currentPushed = task.pushedEnvironments || [];
    const updatedPushed = currentPushed.includes(env) ? currentPushed : [...currentPushed, env];

    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? {
              ...t,
              currentEnvironment: env,
              environment: env === 'LOCAL' ? 'DEV' : env,
              pushedEnvironments: updatedPushed,
            }
          : t
      )
    );

    try {
      await fetch(`/api/quick-tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentEnvironment: env,
          environment: env === 'LOCAL' ? 'DEV' : env,
          pushedEnvironments: updatedPushed,
        }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Create Quick Task Handler
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const branchName = newBranch.trim() || generateBranchName(newTitle, newPriority);
    const initialPrLinks: TaskPullRequest[] = [];
    if (newPrUrl.trim()) {
      initialPrLinks.push({
        id: generateId('pr'),
        url: newPrUrl.trim(),
        title: newPrTitle.trim() || 'Initial Pull Request',
        prNumber: generatePrNumber(),
        environment: newCurrentEnv !== 'LOCAL' ? newCurrentEnv : 'DEV',
        status: 'OPEN',
        createdAt: getIsoTimestamp(),
      });
    }

    const initialCommits: TaskCommit[] = [];
    if (newInitialCommitMsg.trim()) {
      initialCommits.push({
        id: generateId('cm'),
        hash: generateRandomHash(),
        message: newInitialCommitMsg.trim(),
        author: 'Current User',
        timestamp: getIsoTimestamp(),
        environment: newCurrentEnv,
      });
    }

    try {
      const res = await fetch('/api/quick-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          description: newDescription.trim(),
          branch: branchName,
          currentEnvironment: newCurrentEnv,
          environment: newCurrentEnv === 'LOCAL' ? 'DEV' : newCurrentEnv,
          pushedEnvironments: newPushedEnvs,
          priority: newPriority,
          plannedEnd: newPlannedEnd,
          prLinks: initialPrLinks,
          commits: initialCommits,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setTasks((prev) => [json.data, ...prev]);
        setShowAddModal(false);
        setNewTitle('');
        setNewDescription('');
        setNewBranch('');
        setNewPrUrl('');
        setNewPrTitle('');
        setNewInitialCommitMsg('');
        setNewCurrentEnv('LOCAL');
        setNewPushedEnvs(['LOCAL']);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Edit Task Handlers
  const startEditTask = (task: QuickTask) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setEditBranch(task.branch || `fix/${task.taskId.toLowerCase()}`);
    setEditCurrentEnv(task.currentEnvironment || (task.environment as CodeEnvironment) || 'LOCAL');
    setEditPushedEnvs(task.pushedEnvironments || [task.currentEnvironment || 'LOCAL']);
    setEditPriority(task.priority);
    setEditStatus(task.status);
    setEditPlannedEnd(task.plannedEnd || new Date().toISOString().split('T')[0]);
    setEditNotes(task.notes || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim()) return;

    try {
      const res = await fetch(`/api/quick-tasks/${editingTask.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim(),
          branch: editBranch.trim(),
          currentEnvironment: editCurrentEnv,
          environment: editCurrentEnv === 'LOCAL' ? 'DEV' : editCurrentEnv,
          pushedEnvironments: editPushedEnvs,
          priority: editPriority,
          status: editStatus,
          plannedEnd: editPlannedEnd,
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

  // Toggle Complete
  const toggleTaskStatus = async (task: QuickTask) => {
    const updatedStatus = task.status === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED';
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: updatedStatus } : t))
    );
    try {
      await fetch(`/api/quick-tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: updatedStatus }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Add Pull Request to Task
  const handleAddPr = async (taskId: string) => {
    if (!inlinePrUrl.trim()) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const newPr: TaskPullRequest = {
      id: generateId('pr'),
      url: inlinePrUrl.trim(),
      title: inlinePrTitle.trim() || `PR for ${task.taskId}`,
      prNumber: generatePrNumber(),
      environment: inlinePrEnv,
      status: 'OPEN',
      createdAt: getIsoTimestamp(),
    };

    const updatedPrs = [...(task.prLinks || []), newPr];

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, prLinks: updatedPrs, prLink: newPr.url } : t))
    );

    try {
      await fetch(`/api/quick-tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prLinks: updatedPrs, prLink: newPr.url }),
      });
      setAddingPrTaskId(null);
      setInlinePrUrl('');
      setInlinePrTitle('');
    } catch (err) {
      console.error(err);
    }
  };

  // Delete PR from Task
  const handleDeletePr = async (taskId: string, prId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const updatedPrs = (task.prLinks || []).filter((p) => p.id !== prId);

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, prLinks: updatedPrs, prLink: updatedPrs[0]?.url } : t
      )
    );

    try {
      await fetch(`/api/quick-tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prLinks: updatedPrs, prLink: updatedPrs[0]?.url || '' }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Add Commit to Task (Comment box commit addition)
  const handleAddCommit = async (taskId: string) => {
    const input = commitInputs[taskId];
    if (!input || !input.message.trim()) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const hash = input.hash.trim() || generateRandomHash();
    const newCommit: TaskCommit = {
      id: generateId('cm'),
      hash,
      message: input.message.trim(),
      author: 'Current User',
      timestamp: getIsoTimestamp(),
      environment: input.env || task.currentEnvironment || 'LOCAL',
    };

    const updatedCommits = [newCommit, ...(task.commits || [])];

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, commits: updatedCommits } : t))
    );

    try {
      await fetch(`/api/quick-tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commits: updatedCommits }),
      });
      setCommitInputs((prev) => ({
        ...prev,
        [taskId]: { message: '', hash: '', env: task.currentEnvironment || 'LOCAL' },
      }));
    } catch (err) {
      console.error(err);
    }
  };

  // Add Comment Note to Task
  const handleAddComment = async (taskId: string) => {
    const text = commentInputs[taskId];
    if (!text || !text.trim()) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const newComment: TaskComment = {
      id: generateId('com'),
      author: 'Current User',
      text: text.trim(),
      createdAt: getIsoTimestamp(),
    };

    const updatedComments = [...(task.comments || []), newComment];

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, comments: updatedComments } : t))
    );

    try {
      await fetch(`/api/quick-tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comments: updatedComments }),
      });
      setCommentInputs((prev) => ({ ...prev, [taskId]: '' }));
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Task
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/quick-tasks/${deleteTarget.id}`, { method: 'DELETE' });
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

  // Metrics Calculation
  const metrics = useMemo(() => {
    const total = tasks.length;
    const localCount = tasks.filter((t) => t.currentEnvironment === 'LOCAL').length;
    const devUatCount = tasks.filter((t) => t.currentEnvironment === 'DEV' || t.currentEnvironment === 'UAT').length;
    const n2pCount = tasks.filter((t) => t.currentEnvironment === 'N2P').length;
    const prodCount = tasks.filter((t) => t.currentEnvironment === 'PROD').length;
    const totalCommits = tasks.reduce((sum, t) => sum + (t.commits?.length || 0), 0);
    return { total, localCount, devUatCount, n2pCount, prodCount, totalCommits };
  }, [tasks]);

  // Filtering
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = t.title.toLowerCase().includes(q);
        const matchesDesc = (t.description || '').toLowerCase().includes(q);
        const matchesId = t.taskId.toLowerCase().includes(q);
        const matchesBranch = (t.branch || '').toLowerCase().includes(q);
        const matchesCommits = (t.commits || []).some((c) => c.message.toLowerCase().includes(q) || c.hash.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDesc && !matchesId && !matchesBranch && !matchesCommits) {
          return false;
        }
      }

      // Environment filter
      if (envFilter !== 'ALL') {
        const matchesCurrent = t.currentEnvironment === envFilter;
        const matchesPushed = t.pushedEnvironments?.includes(envFilter);
        if (!matchesCurrent && !matchesPushed) return false;
      }

      // Status filter
      if (statusFilter === 'ACTIVE') {
        if (t.status === 'COMPLETED' || t.status === 'CANCELLED') return false;
      } else if (statusFilter === 'COMPLETED') {
        if (t.status !== 'COMPLETED') return false;
      } else if (statusFilter === 'BLOCKED') {
        if (t.status !== 'BLOCKED') return false;
      }

      // Priority filter
      if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) {
        return false;
      }

      return true;
    });
  }, [tasks, searchQuery, envFilter, statusFilter, priorityFilter]);

  const paginatedTasks = useMemo(() => {
    return filteredTasks.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filteredTasks, currentPage, pageSize]);

  return (
    <div className="space-y-6">
      {/* Top Banner & KPI Strip */}
      <div className="p-6 rounded-2xl border border-subtle bg-surface shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-1">
              <Zap className="w-4 h-4 fill-amber-400" />
              <span>Fast Track & Hotfix Pipeline</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-primary-color">
              Quick Tasks & Code Environment Flow
            </h1>
            <p className="text-xs text-secondary-color mt-1 max-w-2xl leading-relaxed">
              Track ad-hoc developer tickets, manage git branches, monitor where code currently lies
              across <span className="font-mono text-primary-color font-semibold">LOCAL ➔ DEV ➔ UAT ➔ N2P ➔ PROD</span>,
              attach pull requests, and maintain multiple commits and handover notes.
            </p>
          </div>

          <button
            onClick={() => {
              setShowAddModal(true);
              setNewBranch('fix/qt-');
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-white text-xs font-semibold hover:opacity-90 transition-all shrink-0 cursor-pointer shadow-md hover:shadow-brand/20"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New Quick Task</span>
          </button>
        </div>

        {/* KPI Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-4 border-t border-subtle">
          <div className="p-3 rounded-xl bg-surface-subtle border border-subtle">
            <div className="text-[10px] text-muted-color uppercase font-bold tracking-wider">Total Tasks</div>
            <div className="text-xl font-bold font-mono text-primary-color mt-1">{metrics.total}</div>
          </div>
          <div className="p-3 rounded-xl bg-zinc-500/5 border border-zinc-500/20">
            <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider flex items-center gap-1">
              <Laptop className="w-3 h-3" />
              <span>In LOCAL</span>
            </div>
            <div className="text-xl font-bold font-mono text-zinc-300 mt-1">{metrics.localCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/20">
            <div className="text-[10px] text-blue-400 uppercase font-bold tracking-wider flex items-center gap-1">
              <Server className="w-3 h-3" />
              <span>DEV / UAT</span>
            </div>
            <div className="text-xl font-bold font-mono text-blue-400 mt-1">{metrics.devUatCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-violet-500/5 border border-violet-500/20">
            <div className="text-[10px] text-violet-400 uppercase font-bold tracking-wider flex items-center gap-1">
              <Layers className="w-3 h-3" />
              <span>N2P Staging</span>
            </div>
            <div className="text-xl font-bold font-mono text-violet-400 mt-1">{metrics.n2pCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
            <div className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>In PROD</span>
            </div>
            <div className="text-xl font-bold font-mono text-emerald-400 mt-1">{metrics.prodCount}</div>
          </div>
          <div className="p-3 rounded-xl bg-surface-subtle border border-subtle">
            <div className="text-[10px] text-muted-color uppercase font-bold tracking-wider flex items-center gap-1">
              <GitCommit className="w-3 h-3 text-brand" />
              <span>Total Commits</span>
            </div>
            <div className="text-xl font-bold font-mono text-primary-color mt-1">{metrics.totalCommits}</div>
          </div>
        </div>
      </div>

      {/* Control Toolbar: Search, Filters, Environment Pills & View Mode */}
      <div className="flex flex-col gap-3 p-4 rounded-xl border border-subtle bg-surface">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted-color absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by title, description, branch name, commit message..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-muted-color hover:text-primary-color"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as any);
                setCurrentPage(1);
              }}
              className="h-9 px-2.5 rounded-lg border border-subtle bg-surface-subtle text-xs text-primary-color outline-none focus:border-brand"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active (In Progress)</option>
              <option value="COMPLETED">Completed</option>
              <option value="BLOCKED">Blocked</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center rounded-lg border border-subtle bg-surface-subtle p-0.5">
              <button
                onClick={() => setViewMode('CARDS')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'CARDS'
                    ? 'bg-surface text-brand shadow-xs'
                    : 'text-muted-color hover:text-primary-color'
                }`}
                title="Detailed Pipeline Card View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('COMPACT')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'COMPACT'
                    ? 'bg-surface text-brand shadow-xs'
                    : 'text-muted-color hover:text-primary-color'
                }`}
                title="Compact Table View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Code Location Environment Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-subtle text-xs">
          <span className="text-[11px] font-medium text-secondary-color mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3 text-brand" />
            <span>Code Environment:</span>
          </span>

          <button
            onClick={() => {
              setEnvFilter('ALL');
              setCurrentPage(1);
            }}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              envFilter === 'ALL'
                ? 'bg-brand text-white font-semibold shadow-xs'
                : 'bg-surface-subtle text-secondary-color hover:text-primary-color border border-subtle'
            }`}
          >
            All Environments ({tasks.length})
          </button>

          {ENVIRONMENTS.map((env) => {
            const count = tasks.filter(
              (t) => t.currentEnvironment === env.code || t.pushedEnvironments?.includes(env.code)
            ).length;
            const isSelected = envFilter === env.code;
            return (
              <button
                key={env.code}
                onClick={() => {
                  setEnvFilter(env.code);
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors border flex items-center gap-1.5 ${
                  isSelected
                    ? `${env.bg} ${env.color} ${env.border} ring-1 font-bold`
                    : 'bg-surface-subtle text-secondary-color hover:text-primary-color border-subtle'
                }`}
              >
                <span>{env.code}</span>
                <span className="text-[10px] opacity-70">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Task List Render */}
      {loading ? (
        <div className="py-20 text-center text-xs text-secondary-color rounded-2xl border border-subtle bg-surface">
          Loading quick tasks and environment pipeline...
        </div>
      ) : paginatedTasks.length === 0 ? (
        <div className="py-20 text-center rounded-2xl border border-subtle bg-surface space-y-3">
          <div className="text-sm font-semibold text-primary-color">No quick tasks found</div>
          <p className="text-xs text-secondary-color max-w-sm mx-auto">
            No items matched your search query or environment filter. Create a new task or adjust filters.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setEnvFilter('ALL');
              setStatusFilter('ALL');
              setPriorityFilter('ALL');
            }}
            className="px-3 py-1.5 rounded-lg border border-subtle text-xs text-brand hover:underline"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'CARDS' ? (
        /* Detailed Pipeline Cards View */
        <div className="space-y-4">
          {paginatedTasks.map((task) => {
            const taskBranch = task.branch || `fix/${task.taskId.toLowerCase()}`;
            const currentEnv: CodeEnvironment =
              task.currentEnvironment || (task.environment as CodeEnvironment) || 'LOCAL';
            const pushedEnvs: CodeEnvironment[] = task.pushedEnvironments || [currentEnv];
            const isCompleted = task.status === 'COMPLETED';
            const isExpanded = !!expandedCards[task.id];
            const prList = task.prLinks || [];
            const commitList = task.commits || [];
            const commentList = task.comments || [];

            const currentCommitInput = commitInputs[task.id] || { message: '', hash: '', env: currentEnv };
            const currentCommentInput = commentInputs[task.id] || '';

            return (
              <div
                key={task.id}
                className={`rounded-2xl border transition-all p-5 shadow-xs space-y-4 ${
                  isCompleted
                    ? 'border-subtle bg-surface opacity-90'
                    : 'border-subtle bg-surface hover:border-brand/30 hover:shadow-md'
                }`}
              >
                {/* Card Header: Checkbox, Task ID, Title, Status & Actions */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-subtle">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      onClick={() => toggleTaskStatus(task)}
                      className="mt-0.5 text-muted-color hover:text-brand transition-colors shrink-0 cursor-pointer"
                      title={isCompleted ? 'Mark Active' : 'Mark Completed'}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          {task.taskId}
                        </span>
                        <StatusBadge status={task.status} />
                        <span className="text-[11px] text-muted-color font-mono">
                          Due: {task.plannedEnd}
                        </span>
                      </div>

                      <h2
                        className={`text-base font-bold tracking-tight ${
                          isCompleted ? 'line-through text-muted-color' : 'text-primary-color'
                        }`}
                      >
                        {task.title}
                      </h2>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-start">
                    <button
                      onClick={() => startEditTask(task)}
                      className="p-1.5 rounded-lg border border-subtle text-secondary-color hover:text-brand hover:bg-surface-subtle transition-colors cursor-pointer"
                      title="Edit Task Details"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(task)}
                      className="p-1.5 rounded-lg border border-subtle text-muted-color hover:text-rose-400 hover:bg-surface-subtle transition-colors cursor-pointer"
                      title="Delete Task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Description */}
                {task.description && (
                  <div className="text-xs text-secondary-color leading-relaxed bg-surface-subtle p-3 rounded-xl border border-subtle/60 whitespace-pre-line">
                    {task.description}
                  </div>
                )}

                {/* Git Branch Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-subtle border border-subtle">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="p-1 rounded bg-brand/10 text-brand shrink-0">
                      <GitBranch className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase font-bold text-muted-color tracking-wider block">
                        Git Branch
                      </span>
                      <span className="font-mono text-xs font-semibold text-primary-color truncate block">
                        {taskBranch}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => copyToClipboard(`git checkout -b ${taskBranch}`, `cmd-${task.id}`)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-subtle text-[11px] font-mono text-secondary-color hover:text-primary-color hover:border-brand/40 transition-colors"
                      title="Copy git checkout -b command"
                    >
                      {copiedId === `cmd-${task.id}` ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>git checkout -b</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => copyToClipboard(taskBranch, `branch-${task.id}`)}
                      className="p-1 rounded text-secondary-color hover:text-primary-color"
                      title="Copy branch name only"
                    >
                      {copiedId === `branch-${task.id}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* CODE ENVIRONMENT PIPELINE (Interactive Pipeline Tracker) */}
                <div className="p-3.5 rounded-xl border border-subtle bg-surface-elevated space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-primary-color flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-brand" />
                        <span>Code Deployment Pipeline</span>
                      </span>
                      <span className="text-[11px] text-secondary-color">
                        Current code resides in:{' '}
                        <strong className="text-primary-color font-mono uppercase bg-brand/10 text-brand px-1.5 py-0.2 rounded">
                          {currentEnv}
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-muted-color">
                      <span className="text-[10px] font-medium">Quick Move Code To:</span>
                      <div className="inline-flex rounded-lg border border-subtle bg-surface p-0.5">
                        {ENVIRONMENTS.map((env) => (
                          <button
                            key={env.code}
                            onClick={() => handleSetCardCurrentEnv(task, env.code)}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition-colors ${
                              currentEnv === env.code
                                ? 'bg-brand text-white shadow-xs'
                                : 'text-secondary-color hover:text-primary-color'
                            }`}
                            title={`Set Current Code Location to ${env.code}`}
                          >
                            {env.code}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 5-Step Pipeline Flow Bar */}
                  <div className="grid grid-cols-5 gap-1.5">
                    {ENVIRONMENTS.map((env, idx) => {
                      const isCurrent = currentEnv === env.code;
                      const isPushed = pushedEnvs.includes(env.code);

                      return (
                        <div
                          key={env.code}
                          className={`relative p-2.5 rounded-xl border transition-all text-center flex flex-col justify-between ${
                            isCurrent
                              ? 'bg-brand/10 border-brand shadow-xs ring-1 ring-brand/30'
                              : isPushed
                              ? 'bg-emerald-500/5 border-emerald-500/25'
                              : 'bg-surface-subtle border-subtle opacity-70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="text-[9px] font-mono text-muted-color">#{idx + 1}</span>
                            {isCurrent ? (
                              <span className="px-1 py-0.2 rounded text-[8px] font-bold bg-brand text-white uppercase tracking-wider">
                                Current
                              </span>
                            ) : isPushed ? (
                              <span className="px-1 py-0.2 rounded text-[8px] font-bold bg-emerald-500/20 text-emerald-400 flex items-center gap-0.5">
                                <Check className="w-2.5 h-2.5" />
                                <span>Pushed</span>
                              </span>
                            ) : null}
                          </div>

                          <div className="font-mono font-bold text-xs text-primary-color">
                            {env.code}
                          </div>

                          <div className="text-[10px] text-muted-color truncate mt-0.5 hidden sm:block">
                            {env.label.split(' ')[1] || env.label}
                          </div>

                          {/* Toggle Pushed Button */}
                          <button
                            onClick={() => handleToggleCardPushedEnv(task, env.code)}
                            className={`mt-2 pt-1 border-t border-subtle/50 text-[10px] font-medium transition-colors ${
                              isPushed
                                ? 'text-emerald-400 hover:text-emerald-300'
                                : 'text-muted-color hover:text-primary-color'
                            }`}
                            title={isPushed ? `Unmark pushed to ${env.code}` : `Mark code pushed to ${env.code}`}
                          >
                            {isPushed ? '✓ In Env' : '+ Mark Pushed'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* PULL REQUESTS SECTION */}
                <div className="p-3.5 rounded-xl border border-subtle bg-surface-subtle space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-primary-color flex items-center gap-1.5">
                      <GitPullRequest className="w-3.5 h-3.5 text-brand" />
                      <span>Attached Pull Requests ({prList.length})</span>
                    </span>

                    <button
                      onClick={() => {
                        setAddingPrTaskId(addingPrTaskId === task.id ? null : task.id);
                        setInlinePrEnv(currentEnv !== 'LOCAL' ? currentEnv : 'DEV');
                        setInlinePrTitle(`fix(${taskBranch.replace('fix/', '')}): merge to ${currentEnv}`);
                      }}
                      className="flex items-center gap-1 text-[11px] text-brand hover:underline font-medium cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add PR Link</span>
                    </button>
                  </div>

                  {/* Inline PR Add Form */}
                  {addingPrTaskId === task.id && (
                    <div className="p-3 rounded-lg border border-brand/30 bg-surface space-y-2.5 animate-in fade-in duration-150">
                      <div className="text-xs font-semibold text-primary-color">Link Pull Request</div>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <div className="sm:col-span-6 space-y-1">
                          <input
                            type="url"
                            required
                            value={inlinePrUrl}
                            onChange={(e) => setInlinePrUrl(e.target.value)}
                            placeholder="https://github.com/flowtrack/platform/pull/190"
                            className="w-full h-8 px-2.5 rounded-md border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                          />
                        </div>
                        <div className="sm:col-span-4 space-y-1">
                          <input
                            type="text"
                            value={inlinePrTitle}
                            onChange={(e) => setInlinePrTitle(e.target.value)}
                            placeholder="PR Title / Description"
                            className="w-full h-8 px-2.5 rounded-md border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                          />
                        </div>
                        <div className="sm:col-span-2 space-y-1">
                          <select
                            value={inlinePrEnv}
                            onChange={(e) => setInlinePrEnv(e.target.value as any)}
                            className="w-full h-8 px-1.5 rounded-md border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                          >
                            <option value="DEV">DEV</option>
                            <option value="UAT">UAT</option>
                            <option value="N2P">N2P</option>
                            <option value="PROD">PROD</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setAddingPrTaskId(null)}
                          className="px-2.5 py-1 text-xs text-muted-color hover:text-primary-color"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddPr(task.id)}
                          className="px-3 py-1 rounded-md bg-brand text-white text-xs font-medium hover:opacity-90"
                        >
                          Save PR
                        </button>
                      </div>
                    </div>
                  )}

                  {/* List of PRs */}
                  {prList.length === 0 ? (
                    <div className="text-[11px] text-muted-color italic py-1">
                      No pull requests linked yet. Click &quot;Add PR Link&quot; to attach a PR.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {prList.map((pr) => (
                        <div
                          key={pr.id}
                          className="flex items-center justify-between gap-2 p-2 rounded-lg bg-surface border border-subtle text-xs group"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-brand/10 text-brand">
                              {pr.prNumber || 'PR'}
                            </span>
                            {pr.environment && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-surface-subtle text-muted-color border border-subtle">
                                {pr.environment}
                              </span>
                            )}
                            <a
                              href={pr.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-primary-color hover:text-brand hover:underline truncate"
                              title={pr.url}
                            >
                              {pr.title || pr.url}
                            </a>
                            <span className="text-[9px] px-1 py-0.2 rounded font-bold bg-emerald-500/10 text-emerald-400">
                              {pr.status || 'OPEN'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <a
                              href={pr.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 text-muted-color hover:text-brand"
                              title="Open PR in new tab"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                            <button
                              onClick={() => copyToClipboard(pr.url, `pr-${pr.id}`)}
                              className="p-1 text-muted-color hover:text-primary-color"
                              title="Copy PR URL"
                            >
                              {copiedId === `pr-${pr.id}` ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              onClick={() => handleDeletePr(task.id, pr.id)}
                              className="p-1 text-muted-color hover:text-rose-400 opacity-60 hover:opacity-100"
                              title="Remove PR"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* COMMITS & COMMENTS BOX (Requested multiple commits comment box) */}
                <div className="rounded-xl border border-subtle bg-surface-subtle p-3.5 space-y-3">
                  <div
                    onClick={() =>
                      setExpandedCards((prev) => ({ ...prev, [task.id]: !prev[task.id] }))
                    }
                    className="flex items-center justify-between cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-primary-color">
                      <GitCommit className="w-3.5 h-3.5 text-brand" />
                      <span>
                        Commits & Activity Stream ({commitList.length} commits, {commentList.length} notes)
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-muted-color group-hover:text-primary-color">
                      <span>{isExpanded ? 'Collapse' : 'Expand Stream'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </div>
                  </div>

                  {/* Always show latest commit preview when collapsed */}
                  {!isExpanded && commitList.length > 0 && (
                    <div className="flex items-center gap-2 text-xs font-mono text-secondary-color truncate bg-surface px-2.5 py-1.5 rounded-lg border border-subtle">
                      <span className="font-bold text-brand">Latest commit:</span>
                      <span className="px-1 rounded bg-brand/10 text-brand text-[10px]">
                        #{commitList[0].hash}
                      </span>
                      <span className="truncate">{commitList[0].message}</span>
                    </div>
                  )}

                  {/* Expanded Stream & Interactive Input Box */}
                  {isExpanded && (
                    <div className="space-y-3 pt-2 border-t border-subtle/70">
                      {/* Commits List */}
                      {commitList.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-color">
                            Commit History
                          </span>
                          <div className="space-y-1">
                            {commitList.map((c) => (
                              <div
                                key={c.id}
                                className="flex items-center justify-between gap-2 p-2 rounded-lg bg-surface border border-subtle text-xs"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="px-1.5 py-0.5 rounded font-mono font-bold text-[10px] bg-brand/10 text-brand">
                                    #{c.hash}
                                  </span>
                                  {c.environment && (
                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-surface-subtle text-secondary-color border border-subtle">
                                      {c.environment}
                                    </span>
                                  )}
                                  <span className="font-medium text-primary-color truncate">
                                    {c.message}
                                  </span>
                                </div>
                                <div className="text-[10px] text-muted-color font-mono shrink-0">
                                  {c.timestamp.split('T')[0]}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Developer Comments List */}
                      {commentList.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-color">
                            Discussion & Handover Notes
                          </span>
                          <div className="space-y-1">
                            {commentList.map((com) => (
                              <div
                                key={com.id}
                                className="p-2 rounded-lg bg-surface border border-subtle text-xs space-y-0.5"
                              >
                                <div className="flex items-center justify-between text-[10px] text-muted-color">
                                  <span className="font-semibold text-primary-color">{com.author}</span>
                                  <span className="font-mono">{com.createdAt.split('T')[0]}</span>
                                </div>
                                <p className="text-secondary-color text-xs leading-relaxed">{com.text}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Interactive Commit Input Box */}
                      <div className="p-3 rounded-xl border border-brand/20 bg-surface space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-primary-color flex items-center gap-1.5">
                            <Plus className="w-3.5 h-3.5 text-brand" />
                            <span>Add New Commit to Task</span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setCommitInputs((prev) => ({
                                ...prev,
                                [task.id]: {
                                  ...currentCommitInput,
                                  hash: generateRandomHash(),
                                },
                              }))
                            }
                            className="text-[10px] text-brand hover:underline font-mono"
                          >
                            + Auto hash
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                          <div className="sm:col-span-7 space-y-1">
                            <input
                              type="text"
                              value={currentCommitInput.message}
                              onChange={(e) =>
                                setCommitInputs((prev) => ({
                                  ...prev,
                                  [task.id]: { ...currentCommitInput, message: e.target.value },
                                }))
                              }
                              placeholder="Commit message (e.g. Bump socket timeout to 5000ms)"
                              className="w-full h-8 px-2.5 rounded-md border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                            />
                          </div>
                          <div className="sm:col-span-3 space-y-1">
                            <input
                              type="text"
                              value={currentCommitInput.hash}
                              onChange={(e) =>
                                setCommitInputs((prev) => ({
                                  ...prev,
                                  [task.id]: { ...currentCommitInput, hash: e.target.value },
                                }))
                              }
                              placeholder="Hash (e.g. 7f9a2b1)"
                              className="w-full h-8 px-2.5 rounded-md border border-subtle bg-surface-subtle text-primary-color text-xs font-mono outline-none focus:border-brand"
                            />
                          </div>
                          <div className="sm:col-span-2 space-y-1">
                            <button
                              type="button"
                              onClick={() => handleAddCommit(task.id)}
                              className="w-full h-8 px-2 rounded-md bg-brand text-white text-xs font-semibold hover:opacity-90 flex items-center justify-center gap-1"
                            >
                              <GitCommit className="w-3 h-3" />
                              <span>Commit</span>
                            </button>
                          </div>
                        </div>

                        {/* Comment Note Input */}
                        <div className="pt-2 border-t border-subtle/50 flex gap-2">
                          <input
                            type="text"
                            value={currentCommentInput}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({ ...prev, [task.id]: e.target.value }))
                            }
                            placeholder="Add developer note or handover comment..."
                            className="flex-1 h-8 px-2.5 rounded-md border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddComment(task.id);
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleAddComment(task.id)}
                            className="px-3 h-8 rounded-md bg-surface border border-subtle text-primary-color hover:text-brand hover:border-brand/40 text-xs font-medium flex items-center gap-1"
                          >
                            <Send className="w-3 h-3" />
                            <span>Post</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Info: Owner, Dates */}
                <div className="flex items-center justify-between text-[11px] text-muted-color pt-1">
                  <span>Assigned: {task.ownerName || 'Backend Engineering'}</span>
                  <span>Created: {task.createdAt?.split('T')[0]}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Compact Table View */
        <div className="rounded-xl border border-subtle bg-surface divide-y divide-subtle shadow-xs overflow-x-auto">
          {paginatedTasks.map((task) => {
            const taskBranch = task.branch || `fix/${task.taskId.toLowerCase()}`;
            const currentEnv = task.currentEnvironment || (task.environment as CodeEnvironment) || 'LOCAL';
            const isCompleted = task.status === 'COMPLETED';

            return (
              <div
                key={task.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs hover:bg-surface-subtle transition-colors group"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => toggleTaskStatus(task)}
                    className="text-muted-color hover:text-brand transition-colors shrink-0"
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </button>

                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-amber-400">{task.taskId}</span>
                      <span className={`font-semibold truncate ${isCompleted ? 'line-through text-muted-color' : 'text-primary-color'}`}>
                        {task.title}
                      </span>
                      {/* Current Environment Badge */}
                      <span className="px-1.5 py-0.5 rounded font-mono text-[10px] font-bold bg-brand/10 text-brand border border-brand/20">
                        {currentEnv}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-color">
                      <span className="font-mono">{taskBranch}</span>
                      <span>·</span>
                      <span>Commits: {task.commits?.length || 0}</span>
                      <span>·</span>
                      <span>PRs: {task.prLinks?.length || 0}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={task.status} />

                  <div className="flex items-center gap-1 pl-2 border-l border-subtle">
                    <button
                      onClick={() => startEditTask(task)}
                      className="p-1 rounded text-secondary-color hover:text-brand"
                      title="Edit Task"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(task)}
                      className="p-1 text-muted-color hover:text-rose-400"
                      title="Delete Task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {filteredTasks.length > pageSize && (
        <Pagination
          currentPage={currentPage}
          totalPages={Math.max(1, Math.ceil(filteredTasks.length / pageSize))}
          totalItems={filteredTasks.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[6, 10, 15, 25]}
        />
      )}

      {/* NEW QUICK TASK MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-2xl rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-primary-color">New Quick Task & Hotfix</h3>
                  <p className="text-xs text-secondary-color">
                    Track title, description, code location, branch, and initial PR/commit.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              {/* Title */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Task Title / Summary *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => {
                    setNewTitle(e.target.value);
                    if (!newBranch || newBranch === 'fix/qt-') {
                      const auto = generateBranchName(e.target.value, newPriority);
                      if (auto) setNewBranch(auto);
                    }
                  }}
                  placeholder="e.g. Bump HTTP socket timeout in payment proxy gateway"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Task Description *</label>
                <textarea
                  rows={3}
                  required
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Explain why this change is needed, root cause details, and expected behavior..."
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              {/* Git Branch */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-secondary-color flex items-center gap-1">
                    <GitBranch className="w-3 h-3 text-brand" />
                    <span>Git Branch Name *</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const auto = generateBranchName(newTitle, newPriority);
                      if (auto) setNewBranch(auto);
                    }}
                    className="text-[10px] text-brand hover:underline flex items-center gap-0.5"
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>Auto-suggest branch</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={newBranch}
                  onChange={(e) => setNewBranch(e.target.value)}
                  placeholder="fix/qt-socket-timeout"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs font-mono outline-none focus:border-brand"
                />
              </div>

              {/* Current Environment & Pushed Environments */}
              <div className="p-3.5 rounded-xl border border-subtle bg-surface-subtle space-y-3">
                <div className="text-xs font-semibold text-primary-color flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-brand" />
                  <span>Code Environment Assignment</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-secondary-color">
                      Where Does Current Code Lie? *
                    </label>
                    <select
                      value={newCurrentEnv}
                      onChange={(e) => {
                        const val = e.target.value as CodeEnvironment;
                        setNewCurrentEnv(val);
                        if (!newPushedEnvs.includes(val)) {
                          setNewPushedEnvs([...newPushedEnvs, val]);
                        }
                      }}
                      className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-mono"
                    >
                      <option value="LOCAL">LOCAL (Developer Machine)</option>
                      <option value="DEV">DEV (Sandbox Cluster)</option>
                      <option value="UAT">UAT (Integration & QA)</option>
                      <option value="N2P">N2P (Near-Production Staging)</option>
                      <option value="PROD">PROD (Production Live)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-secondary-color">
                      Environments Code Has Been Pushed To:
                    </label>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {ENVIRONMENTS.map((env) => {
                        const isPushed = newPushedEnvs.includes(env.code);
                        return (
                          <button
                            key={env.code}
                            type="button"
                            onClick={() => toggleNewPushedEnv(env.code)}
                            className={`px-2 py-1 rounded text-[10px] font-mono font-bold transition-colors border ${
                              isPushed
                                ? `${env.bg} ${env.color} ${env.border}`
                                : 'bg-surface text-muted-color border-subtle hover:text-primary-color'
                            }`}
                          >
                            {isPushed ? `✓ ${env.code}` : env.code}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Priority and Target Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as Priority)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    <option value="CRITICAL">Critical (Immediate hotfix)</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Target Delivery Date</label>
                  <input
                    type="date"
                    value={newPlannedEnd}
                    onChange={(e) => setNewPlannedEnd(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              {/* Optional Initial PR Link */}
              <div className="p-3 rounded-xl border border-subtle bg-surface-subtle space-y-2">
                <label className="text-xs font-semibold text-secondary-color flex items-center gap-1.5">
                  <GitPullRequest className="w-3.5 h-3.5 text-brand" />
                  <span>Initial Pull Request Link (Optional)</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="url"
                    value={newPrUrl}
                    onChange={(e) => setNewPrUrl(e.target.value)}
                    placeholder="https://github.com/flowtrack/platform/pull/190"
                    className="w-full h-8 px-2.5 rounded-md border border-subtle bg-surface text-primary-color text-xs font-mono outline-none focus:border-brand"
                  />
                  <input
                    type="text"
                    value={newPrTitle}
                    onChange={(e) => setNewPrTitle(e.target.value)}
                    placeholder="PR Title (e.g. fix: gateway timeout)"
                    className="w-full h-8 px-2.5 rounded-md border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              {/* Optional Initial Commit */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color flex items-center gap-1.5">
                  <GitCommit className="w-3.5 h-3.5 text-brand" />
                  <span>Initial Commit Message (Optional)</span>
                </label>
                <input
                  type="text"
                  value={newInitialCommitMsg}
                  onChange={(e) => setNewInitialCommitMsg(e.target.value)}
                  placeholder="e.g. Bump socket timeout from 3000 to 5000 in config"
                  className="w-full h-8 px-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-subtle text-secondary-color hover:text-primary-color hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-lg bg-brand text-white hover:opacity-90 shadow-sm"
                >
                  Create Quick Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT QUICK TASK MODAL */}
      {editingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-2xl rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-primary-color">Edit Quick Task</h3>
                  <span className="text-[11px] text-muted-color font-mono">{editingTask.taskId}</span>
                </div>
              </div>
              <button
                onClick={() => setEditingTask(null)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Task Title *</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Task Description</label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 text-brand" />
                  <span>Git Branch Name</span>
                </label>
                <input
                  type="text"
                  required
                  value={editBranch}
                  onChange={(e) => setEditBranch(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs font-mono outline-none focus:border-brand"
                />
              </div>

              {/* Code Environment Tracking in Edit */}
              <div className="p-3.5 rounded-xl border border-subtle bg-surface-subtle space-y-3">
                <div className="text-xs font-semibold text-primary-color flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-brand" />
                  <span>Code Environment Tracking</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-secondary-color">
                      Current Code Lies In:
                    </label>
                    <select
                      value={editCurrentEnv}
                      onChange={(e) => {
                        const val = e.target.value as CodeEnvironment;
                        setEditCurrentEnv(val);
                        if (!editPushedEnvs.includes(val)) {
                          setEditPushedEnvs([...editPushedEnvs, val]);
                        }
                      }}
                      className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-mono"
                    >
                      <option value="LOCAL">LOCAL</option>
                      <option value="DEV">DEV</option>
                      <option value="UAT">UAT</option>
                      <option value="N2P">N2P</option>
                      <option value="PROD">PROD</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-secondary-color">
                      Environments Code Pushed To:
                    </label>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {ENVIRONMENTS.map((env) => {
                        const isPushed = editPushedEnvs.includes(env.code);
                        return (
                          <button
                            key={env.code}
                            type="button"
                            onClick={() => toggleEditPushedEnv(env.code)}
                            className={`px-2 py-1 rounded text-[10px] font-mono font-bold transition-colors border ${
                              isPushed
                                ? `${env.bg} ${env.color} ${env.border}`
                                : 'bg-surface text-muted-color border-subtle hover:text-primary-color'
                            }`}
                          >
                            {isPushed ? `✓ ${env.code}` : env.code}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                  <label className="text-xs font-semibold text-secondary-color">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as StoryStatus)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    <option value="NOT_STARTED">Not Started</option>
                    <option value="READY">Ready</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="BLOCKED">Blocked</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Target Date</label>
                  <input
                    type="date"
                    value={editPlannedEnd}
                    onChange={(e) => setEditPlannedEnd(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Handover Notes</label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-subtle text-secondary-color hover:text-primary-color hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-lg bg-brand text-white hover:opacity-90 shadow-sm"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Quick Task"
        message="Are you sure you want to permanently delete this quick task? This will remove all associated PR links, commit logs, and activity records."
        itemName={deleteTarget ? `${deleteTarget.taskId}: ${deleteTarget.title}` : undefined}
        itemType="Quick Task"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
