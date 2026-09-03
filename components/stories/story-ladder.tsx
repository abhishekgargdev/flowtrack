'use client';

import React, { useState } from 'react';
import { StoryStage, StoryStatus, EnvironmentCode, StorySubStage } from '@/types';
import { StatusBadge, EnvironmentBadge } from '@/components/shared/badges';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
  Check,
  AlertTriangle,
  Clock,
  Settings,
  ArrowRight,
  Plus,
  GitBranch,
  GitPullRequest,
  ExternalLink,
  Copy,
  Edit2,
  Trash2,
  X,
  Calendar,
  Layers,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Pause,
  Play,
  CheckCircle2,
  Circle,
  Sparkles,
  User,
  ShieldCheck,
  LayoutList,
  SlidersHorizontal,
  Milestone,
  FileText,
} from 'lucide-react';

interface StoryLadderProps {
  stages: StoryStage[];
  storyId: string;
  storyNumber: string;
  defaultBranch?: string;
  onStageUpdate?: (stageId: string, updates: Partial<StoryStage>) => void;
  onUpdateStage?: (stageId: string, updates: Partial<StoryStage>) => void;
  onStageAdd?: (newStage: StoryStage) => void;
  onStageDelete?: (stageId: string) => void;
}

function generateSubStageId(stageId: string): string {
  return `sub-${stageId}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
}

function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

const TEAM_DOT_COLORS: Record<string, string> = {
  SLATE: 'bg-slate-400',
  INDIGO: 'bg-indigo-400',
  BLUE: 'bg-blue-400',
  EMERALD: 'bg-emerald-400',
  AMBER: 'bg-amber-400',
  ROSE: 'bg-rose-400',
  VIOLET: 'bg-violet-400',
  CYAN: 'bg-cyan-400',
  ORANGE: 'bg-orange-400',
};

export function StoryLadder({
  stages: initialStages,
  storyId,
  storyNumber,
  defaultBranch,
  onStageUpdate: propOnStageUpdate,
  onUpdateStage,
  onStageAdd,
  onStageDelete,
}: StoryLadderProps) {
  const onStageUpdate = propOnStageUpdate || onUpdateStage;
  const [stages, setStages] = useState<StoryStage[]>(initialStages);
  const [selectedStageId, setSelectedStageId] = useState<string | null>(() => {
    // Select currently in progress or first delayed, or fallback to first stage
    const active = initialStages.find((s) => s.status === 'IN_PROGRESS' || s.delayDays > 0);
    return active?.id || initialStages[0]?.id || null;
  });

  const [viewMode, setViewMode] = useState<'LADDER' | 'STEPPER' | 'ROADMAP'>('LADDER');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isOnHold, setIsOnHold] = useState(false);

  // Inline child stage creator in Ladder view
  const [inlineAddStageId, setInlineAddStageId] = useState<string | null>(null);
  const [inlineSubStageName, setInlineSubStageName] = useState('');

  // Child Stage creation form state
  const [showAddSubStage, setShowAddSubStage] = useState(false);
  const [newSubStageName, setNewSubStageName] = useState('');
  const [newSubStageAssignee, setNewSubStageAssignee] = useState('Abhishek Garg');
  const [newSubStagePlannedStart, setNewSubStagePlannedStart] = useState(getTodayString);
  const [newSubStagePlannedEnd, setNewSubStagePlannedEnd] = useState(getTodayString);

  // Edit Stage Plan Modal
  const [showEditPlanModal, setShowEditPlanModal] = useState(false);
  const [newPlanStageName, setNewPlanStageName] = useState('');
  const [newPlanStageCode, setNewPlanStageCode] = useState('');
  const [newPlanStageTeam, setNewPlanStageTeam] = useState('INDIGO');
  const [newPlanStageEnv, setNewPlanStageEnv] = useState<EnvironmentCode | 'NONE'>('DEV');

  // Edit Single Stage Modal
  const [editingStage, setEditingStage] = useState<StoryStage | null>(null);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editTeamColor, setEditTeamColor] = useState('');
  const [editEnv, setEditEnv] = useState<EnvironmentCode | 'NONE'>('DEV');
  const [editPlannedStart, setEditPlannedStart] = useState('');
  const [editPlannedEnd, setEditPlannedEnd] = useState('');
  const [editActualStart, setEditActualStart] = useState('');
  const [editActualEnd, setEditActualEnd] = useState('');
  const [editBranch, setEditBranch] = useState('');
  const [editPrNumber, setEditPrNumber] = useState('');
  const [editPrUrl, setEditPrUrl] = useState('');
  const [editAssignedTo, setEditAssignedTo] = useState('');

  // Delete Target Dialog
  const [deleteTarget, setDeleteTarget] = useState<StoryStage | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Inline Stage Notes State
  const [editingNotesStageId, setEditingNotesStageId] = useState<string | null>(null);
  const [notesDraftText, setNotesDraftText] = useState('');

  // Inline Stage PR State
  const [editingPrStageId, setEditingPrStageId] = useState<string | null>(null);
  const [prDraftNumber, setPrDraftNumber] = useState('');
  const [prDraftUrl, setPrDraftUrl] = useState('');
  const [prDraftTitle, setPrDraftTitle] = useState('');
  const [prDraftStatus, setPrDraftStatus] = useState<StoryStage['prStatus']>('OPEN');

  const saveStageNotes = (stageId: string) => {
    const updated = stages.map((s) => (s.id === stageId ? { ...s, notes: notesDraftText.trim() } : s));
    setStages(updated);
    if (onStageUpdate) {
      onStageUpdate(stageId, { notes: notesDraftText.trim() });
    }
    setEditingNotesStageId(null);
  };

  const saveStagePr = (stageId: string) => {
    const updates = {
      prNumber: prDraftNumber.trim() || undefined,
      prUrl: prDraftUrl.trim() || undefined,
      prTitle: prDraftTitle.trim() || undefined,
      prStatus: prDraftStatus as any,
    };
    const updated = stages.map((s) => (s.id === stageId ? { ...s, ...updates } : s));
    setStages(updated);
    if (onStageUpdate) {
      onStageUpdate(stageId, updates);
    }
    setEditingPrStageId(null);
  };

  // Sync state if initialStages prop updates
  const [prevStagesProp, setPrevStagesProp] = useState<StoryStage[]>(initialStages);
  if (initialStages !== prevStagesProp) {
    setPrevStagesProp(initialStages);
    setStages(initialStages);
    if (!selectedStageId && initialStages.length > 0) {
      setSelectedStageId(initialStages[0].id);
    }
  }

  const sortedStages = [...stages].sort((a, b) => a.order - b.order);

  // Metrics calculation
  const completedCount = sortedStages.filter((s) => s.status === 'COMPLETED').length;
  const inProgressCount = sortedStages.filter((s) => s.status === 'IN_PROGRESS').length;
  const onHoldCount = sortedStages.filter((s) => s.status === 'WAITING' || isOnHold).length;
  const upcomingCount = sortedStages.filter((s) => s.status === 'NOT_STARTED' || s.status === 'READY').length;
  const delayedCount = sortedStages.filter((s) => s.delayDays > 0 || s.status === 'BLOCKED').length;
  const totalStages = sortedStages.length || 1;
  const percentage = Math.round((completedCount / totalStages) * 100);

  // Current active stage
  const activeStage =
    sortedStages.find((s) => s.status === 'IN_PROGRESS') ||
    sortedStages.find((s) => s.delayDays > 0) ||
    sortedStages.find((s) => s.status !== 'COMPLETED') ||
    sortedStages[sortedStages.length - 1];

  // Stage to advance to
  const nextStageIndex = sortedStages.findIndex((s) => s.status !== 'COMPLETED');
  const nextStageToAdvance = nextStageIndex !== -1 ? sortedStages[nextStageIndex] : null;

  // Selected stage for inspection
  const selectedStage = sortedStages.find((s) => s.id === selectedStageId) || activeStage || sortedStages[0];

  const copyToClipboard = (text: string, id: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Toggle Story Hold
  const handleToggleHold = () => {
    setIsOnHold(!isOnHold);
  };

  // 1-Click Advance Stage
  const handleAdvanceStage = async () => {
    if (!nextStageToAdvance) return;

    // Mark current active stage as completed
    const currentActive = sortedStages.find((s) => s.status === 'IN_PROGRESS');
    const updatedStages = sortedStages.map((s) => {
      if (currentActive && s.id === currentActive.id) {
        return { ...s, status: 'COMPLETED' as StoryStatus, actualEnd: getTodayString() };
      }
      if (s.id === nextStageToAdvance.id) {
        return { ...s, status: 'IN_PROGRESS' as StoryStatus, actualStart: s.actualStart || getTodayString() };
      }
      return s;
    });

    setStages(updatedStages);
    setSelectedStageId(nextStageToAdvance.id);

    try {
      if (currentActive) {
        await fetch(`/api/stages/${currentActive.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'COMPLETED', actualEnd: getTodayString() }),
        });
      }
      await fetch(`/api/stages/${nextStageToAdvance.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'IN_PROGRESS', actualStart: getTodayString() }),
      });
      if (onStageUpdate) {
        onStageUpdate(nextStageToAdvance.id, { status: 'IN_PROGRESS' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Status Change for a stage
  const handleStageStatusChange = async (stage: StoryStage, newStatus: StoryStatus) => {
    const updated = { ...stage, status: newStatus };
    setStages((prev) => prev.map((s) => (s.id === stage.id ? updated : s)));
    if (onStageUpdate) onStageUpdate(stage.id, { status: newStatus });

    try {
      await fetch(`/api/stages/${stage.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Add Child Stage / Sub-Stage to Selected Stage
  const handleAddChildStage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStage || !newSubStageName.trim()) return;

    const subStages = selectedStage.subStages || [];
    const newSub: StorySubStage = {
      id: generateSubStageId(selectedStage.id),
      stageId: selectedStage.id,
      name: newSubStageName.trim(),
      order: subStages.length + 1,
      status: 'IN_PROGRESS',
      assignedTo: 'person-1',
      assignedToName: newSubStageAssignee.trim() || 'Abhishek Garg',
      plannedStart: newSubStagePlannedStart,
      plannedEnd: newSubStagePlannedEnd,
      actualStart: getTodayString(),
      checklist: [
        { id: `c-sub-1`, text: 'Define criteria & initial draft', completed: false },
        { id: `c-sub-2`, text: 'Review and sign-off', completed: false },
      ],
    };

    const updatedSubStages = [...subStages, newSub];
    const updatedStage = { ...selectedStage, subStages: updatedSubStages };

    setStages((prev) => prev.map((s) => (s.id === selectedStage.id ? updatedStage : s)));
    if (onStageUpdate) onStageUpdate(selectedStage.id, { subStages: updatedSubStages });

    try {
      await fetch(`/api/stages/${selectedStage.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subStages: updatedSubStages }),
      });
      setShowAddSubStage(false);
      setNewSubStageName('');
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Sub-Stage Status (Completed / In Progress)
  const toggleSubStageStatus = async (stageId: string, subStageId: string) => {
    const stage = stages.find((s) => s.id === stageId);
    if (!stage || !stage.subStages) return;

    const updatedSubStages = stage.subStages.map((sub) => {
      if (sub.id === subStageId) {
        const nextStatus: StoryStatus = sub.status === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED';
        return {
          ...sub,
          status: nextStatus,
          actualEnd: nextStatus === 'COMPLETED' ? getTodayString() : undefined,
        };
      }
      return sub;
    });

    const updatedStage = { ...stage, subStages: updatedSubStages };
    setStages((prev) => prev.map((s) => (s.id === stageId ? updatedStage : s)));
    if (onStageUpdate) onStageUpdate(stageId, { subStages: updatedSubStages });

    try {
      await fetch(`/api/stages/${stageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subStages: updatedSubStages }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Sub-Stage
  const handleDeleteSubStage = async (stageId: string, subStageId: string) => {
    const stage = stages.find((s) => s.id === stageId);
    if (!stage || !stage.subStages) return;

    const updatedSubStages = stage.subStages.filter((sub) => sub.id !== subStageId);
    const updatedStage = { ...stage, subStages: updatedSubStages };

    setStages((prev) => prev.map((s) => (s.id === stageId ? updatedStage : s)));
    if (onStageUpdate) onStageUpdate(stageId, { subStages: updatedSubStages });

    try {
      await fetch(`/api/stages/${stageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subStages: updatedSubStages }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Quick-Add Preset or Custom Child Stage to any Stage
  const handleQuickAddChildStage = async (stageId: string, name: string) => {
    const stage = stages.find((s) => s.id === stageId);
    if (!stage || !name.trim()) return;

    const subStages = stage.subStages || [];
    const newSub: StorySubStage = {
      id: generateSubStageId(stage.id),
      stageId: stage.id,
      name: name.trim(),
      order: subStages.length + 1,
      status: 'IN_PROGRESS',
      assignedTo: 'person-1',
      assignedToName: stage.assignedToName || stage.ownerName || 'Abhishek Garg',
      plannedStart: stage.plannedStart || getTodayString(),
      plannedEnd: stage.plannedEnd || getTodayString(),
      actualStart: getTodayString(),
      checklist: [
        { id: `c-sub-${Date.now()}-1`, text: `Draft ${name.trim()} specs`, completed: false },
        { id: `c-sub-${Date.now()}-2`, text: 'Peer review & validation sign-off', completed: false },
      ],
    };

    const updatedSubStages = [...subStages, newSub];
    const updatedStage = { ...stage, subStages: updatedSubStages };

    setStages((prev) => prev.map((s) => (s.id === stageId ? updatedStage : s)));
    if (onStageUpdate) onStageUpdate(stageId, { subStages: updatedSubStages });

    try {
      await fetch(`/api/stages/${stageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subStages: updatedSubStages }),
      });
      setInlineAddStageId(null);
      setInlineSubStageName('');
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Stage Checklist Item
  const handleToggleChecklist = async (stage: StoryStage, itemId: string) => {
    const updatedChecklist = stage.checklist.map((item) =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    const updated = { ...stage, checklist: updatedChecklist };
    setStages((prev) => prev.map((s) => (s.id === stage.id ? updated : s)));
    if (onStageUpdate) onStageUpdate(stage.id, { checklist: updatedChecklist });

    try {
      await fetch(`/api/stages/${stage.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checklist: updatedChecklist }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Open Edit Stage Modal
  const startEditStage = (stage: StoryStage) => {
    setEditingStage(stage);
    setEditName(stage.name);
    setEditCode(stage.code || '');
    setEditTeamColor(stage.teamColor || 'INDIGO');
    setEditEnv(stage.environment || 'DEV');
    setEditPlannedStart(stage.plannedStart || getTodayString());
    setEditPlannedEnd(stage.plannedEnd || getTodayString());
    setEditActualStart(stage.actualStart || '');
    setEditActualEnd(stage.actualEnd || '');
    setEditBranch(stage.branch || defaultBranch || `feature/${storyNumber.toLowerCase()}`);
    setEditPrNumber(stage.prNumber || '');
    setEditPrUrl(stage.prUrl || '');
    setEditAssignedTo(stage.assignedToName || stage.ownerName || 'Abhishek Garg');
  };

  // Save Edit Stage
  const handleSaveEditStage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStage || !editName.trim()) return;

    const updatedData: Partial<StoryStage> = {
      name: editName.trim(),
      code: editCode.trim() || undefined,
      teamColor: editTeamColor.trim() || 'INDIGO',
      environment: editEnv,
      plannedStart: editPlannedStart,
      plannedEnd: editPlannedEnd,
      actualStart: editActualStart || undefined,
      actualEnd: editActualEnd || undefined,
      branch: editBranch.trim(),
      prNumber: editPrNumber.trim() || undefined,
      prUrl: editPrUrl.trim() || undefined,
      assignedToName: editAssignedTo.trim(),
      ownerName: editAssignedTo.trim(),
    };

    setStages((prev) =>
      prev.map((s) => (s.id === editingStage.id ? { ...s, ...updatedData } : s))
    );
    if (onStageUpdate) onStageUpdate(editingStage.id, updatedData);

    try {
      await fetch(`/api/stages/${editingStage.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      setEditingStage(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Add Stage to Story Plan
  const handleAddStageToPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanStageName.trim()) return;

    try {
      const res = await fetch(`/api/stories/${storyId}/stages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newPlanStageName.trim(),
          code: newPlanStageCode.trim() || undefined,
          teamColor: newPlanStageTeam,
          environment: newPlanStageEnv,
          ownerName: 'Abhishek Garg',
          branch: defaultBranch || `feature/${storyNumber.toLowerCase()}`,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setStages((prev) => [...prev, json.data]);
        if (onStageAdd) onStageAdd(json.data);
        setNewPlanStageName('');
        setNewPlanStageCode('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Stage
  const confirmDeleteStage = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/stages/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setStages((prev) => prev.filter((s) => s.id !== deleteTarget.id));
        if (onStageDelete) onStageDelete(deleteTarget.id);
        if (selectedStageId === deleteTarget.id) {
          setSelectedStageId(stages[0]?.id || null);
        }
        setDeleteTarget(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. OVERALL PROGRESS CARD (Exact match to image.png) */}
      <div className="rounded-2xl border border-subtle bg-surface p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-color">
              OVERALL PROGRESS
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-2xl font-bold tracking-tight text-primary-color">
                {completedCount} / {totalStages}
              </span>
              <span className="text-sm text-secondary-color font-medium">Stages Complete</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-500/15 text-blue-500 border border-blue-500/30">
                {percentage}%
              </span>
            </div>
          </div>

          {/* Action buttons (Edit Stage Plan, Place on Hold, Advance to Stage) */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowEditPlanModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-subtle bg-surface hover:bg-surface-elevated text-xs font-semibold text-primary-color transition-colors shadow-xs cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5 text-muted-color" />
              <span>Edit Stage Plan</span>
            </button>

            <button
              onClick={handleToggleHold}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors shadow-xs cursor-pointer ${
                isOnHold
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                  : 'border-subtle bg-surface hover:bg-surface-elevated text-primary-color'
              }`}
            >
              {isOnHold ? <Play className="w-3.5 h-3.5 text-amber-400" /> : <Pause className="w-3.5 h-3.5 text-muted-color" />}
              <span>{isOnHold ? 'Resume Progress' : 'Place on Hold'}</span>
            </button>

            {nextStageToAdvance && (
              <button
                onClick={handleAdvanceStage}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md hover:shadow-blue-500/25 cursor-pointer"
              >
                <span>
                  Advance to: {nextStageToAdvance.code ? `${nextStageToAdvance.code} ` : ''}
                  {nextStageToAdvance.name}
                </span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}
          </div>
        </div>

        {/* Dual-color Progress Bar */}
        <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Status Pills Strip & Current Stage Display */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Completed */}
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <span className="font-bold">{completedCount}</span> Completed
            </span>
            {/* In Progress */}
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-500 border border-blue-500/20">
              <span className="font-bold">{inProgressCount}</span> In Progress
            </span>
            {/* On Hold */}
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-surface-subtle text-muted-color border border-subtle">
              <span className="font-bold">{onHoldCount}</span> On Hold
            </span>
            {/* Upcoming */}
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-surface-subtle text-muted-color border border-subtle">
              <span className="font-bold">{upcomingCount}</span> Upcoming
            </span>
            {/* Delayed */}
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-500 border border-rose-500/20">
              <span className="font-bold">{delayedCount}</span> Delayed
            </span>
          </div>

          {activeStage && (
            <div className="text-xs text-secondary-color font-medium">
              Current Stage:{' '}
              <strong className="text-primary-color font-bold">
                {activeStage.code ? `${activeStage.code} ` : ''}
                {activeStage.name}
              </strong>
            </div>
          )}
        </div>
      </div>

      {/* 2. DYNAMIC STEPPER LADDER CARD (Exact match to image.png) */}
      <div className="rounded-2xl border border-subtle bg-surface p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-subtle">
          <h2 className="text-base font-bold text-primary-color tracking-tight">
            Dynamic Stepper Ladder
          </h2>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-color hidden sm:inline">
              Click any stage circle to inspect details & child stages
            </span>
            <div className="flex items-center rounded-lg border border-subtle bg-surface-subtle p-0.5">
              <button
                onClick={() => setViewMode('LADDER')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold transition-colors ${
                  viewMode === 'LADDER' ? 'bg-surface text-brand shadow-xs' : 'text-muted-color hover:text-primary-color'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Ladder Flow</span>
              </button>
              <button
                onClick={() => setViewMode('STEPPER')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  viewMode === 'STEPPER' ? 'bg-surface text-brand shadow-xs' : 'text-muted-color hover:text-primary-color'
                }`}
              >
                Stepper View
              </button>
              <button
                onClick={() => setViewMode('ROADMAP')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  viewMode === 'ROADMAP' ? 'bg-surface text-brand shadow-xs' : 'text-muted-color hover:text-primary-color'
                }`}
              >
                Roadmap Cards
              </button>
            </div>
          </div>
        </div>

        {viewMode === 'LADDER' ? (
          /* Interactive Hierarchical Delivery Ladder (Vertical Rungs with Child Stages) */
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-surface-subtle border border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-secondary-color">
                <Milestone className="w-4 h-4 text-brand shrink-0" />
                <span>
                  Delivery Ladder with sequential checkpoints and child stages (e.g. Development → Proposal & Code Review).
                </span>
              </div>
              <span className="font-mono text-muted-color text-[11px] shrink-0">
                {completedCount} / {totalStages} Rungs Completed
              </span>
            </div>

            <div className="relative pl-6 sm:pl-8 space-y-4 before:absolute before:left-3 sm:before:left-4 before:top-4 before:bottom-4 before:w-0.5 before:bg-subtle">
              {sortedStages.map((stage) => {
                const isCompleted = stage.status === 'COMPLETED';
                const isActiveNow = activeStage?.id === stage.id;
                const isAlert = stage.delayDays > 0 || stage.status === 'BLOCKED';
                const isSelected = selectedStage?.id === stage.id;
                const subStages = stage.subStages || [];
                const completedSubs = subStages.filter((s) => s.status === 'COMPLETED').length;

                return (
                  <div
                    key={stage.id}
                    className={`relative rounded-xl border transition-all ${
                      isSelected
                        ? 'border-brand bg-surface-elevated shadow-md ring-1 ring-brand/20'
                        : isCompleted
                        ? 'border-subtle bg-surface hover:border-hover'
                        : isActiveNow
                        ? 'border-brand/40 bg-surface shadow-xs'
                        : 'border-subtle bg-surface hover:border-hover'
                    }`}
                  >
                    {/* Node on vertical track */}
                    <div
                      onClick={() => setSelectedStageId(stage.id)}
                      className={`absolute -left-6 sm:-left-8 top-4 w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center -translate-x-1/2 cursor-pointer shadow-sm transition-transform hover:scale-110 z-10 ${
                        isCompleted
                          ? 'bg-emerald-500 text-white'
                          : isActiveNow
                          ? 'bg-brand text-white ring-4 ring-brand/20'
                          : isAlert
                          ? 'bg-rose-500 text-white'
                          : 'bg-surface border-2 border-subtle text-muted-color'
                      }`}
                      title={`Stage ${stage.order}: ${stage.name}`}
                    >
                      {isCompleted ? (
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      ) : (
                        <span className="text-[10px] font-mono font-bold">{stage.order}</span>
                      )}
                    </div>

                    <div className="p-4 sm:p-5 space-y-3">
                      {/* Rung Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-subtle">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-surface-subtle border border-subtle text-primary-color">
                            #{stage.order} {stage.code ? `(${stage.code})` : ''}
                          </span>
                          <span
                            onClick={() => setSelectedStageId(stage.id)}
                            className="font-bold text-sm text-primary-color hover:text-brand transition-colors cursor-pointer"
                          >
                            {stage.name}
                          </span>
                          <EnvironmentBadge env={stage.environment || 'NONE'} />
                          {stage.prNumber && (
                            <span className="font-mono text-[10px] text-purple-400 font-semibold px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20">
                              {stage.prNumber}
                            </span>
                          )}
                        </div>

                        {/* Controls */}
                        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                          <select
                            value={stage.status}
                            onChange={(e) => handleStageStatusChange(stage, e.target.value as StoryStatus)}
                            className="h-7 px-2 rounded-lg border border-subtle bg-surface-subtle text-xs font-medium text-primary-color outline-none focus:border-brand"
                          >
                            <option value="NOT_STARTED">Not Started</option>
                            <option value="READY">Ready</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="WAITING">On Hold</option>
                            <option value="BLOCKED">Blocked</option>
                            <option value="COMPLETED">Completed</option>
                          </select>

                          <button
                            onClick={() => startEditStage(stage)}
                            className="p-1 rounded-md text-secondary-color hover:text-brand hover:bg-surface-subtle transition-colors cursor-pointer"
                            title="Edit Stage"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* ADO Metadata / Dates Strip */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-secondary-color">
                        <div>
                          <span className="text-muted-color block text-[10px] uppercase font-bold">Planned Schedule</span>
                          <span className="font-mono text-primary-color">
                            {stage.plannedStart} → {stage.plannedEnd}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-color block text-[10px] uppercase font-bold">Actual Timeline</span>
                          <span className="font-mono">
                            {stage.actualStart ? (
                              <span className="text-emerald-400">{stage.actualStart} → {stage.actualEnd || 'In flight'}</span>
                            ) : (
                              <span className="text-muted-color">Pending start</span>
                            )}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-color block text-[10px] uppercase font-bold">Assigned Owner</span>
                          <span className="font-medium text-primary-color truncate block">
                            {stage.assignedToName || stage.ownerName || 'Abhishek Garg'}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-color block text-[10px] uppercase font-bold">Child Verification</span>
                          <span className="font-medium text-primary-color">
                            {completedSubs} of {subStages.length} verified
                          </span>
                        </div>
                      </div>

                      {/* Stage-specific Pull Request */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-surface-subtle border border-subtle text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <GitPullRequest className="w-3.5 h-3.5 text-brand shrink-0" />
                          {stage.prNumber || stage.prUrl ? (
                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <span className="font-mono font-bold text-primary-color">{stage.prNumber || 'PR'}</span>
                              <span className="text-secondary-color truncate max-w-[200px]">{stage.prTitle || 'Stage Deliverable PR'}</span>
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${stage.prStatus === 'MERGED' ? 'bg-purple-500/10 text-purple-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                {stage.prStatus || 'OPEN'}
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-color text-[11px] italic">No stage PR configured</span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {stage.prUrl && (
                            <a
                              href={stage.prUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-brand hover:underline text-[11px] font-semibold flex items-center gap-1"
                            >
                              <span>PR Link</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPrStageId(stage.id);
                              setPrDraftNumber(stage.prNumber || `PR-${Math.floor(400 + Math.random() * 50)}`);
                              setPrDraftUrl(stage.prUrl || `https://github.com/flowtrack/web/pull/${Math.floor(400 + Math.random() * 50)}`);
                              setPrDraftTitle(stage.prTitle || `feat: ${stage.name.toLowerCase()} deliverable`);
                              setPrDraftStatus(stage.prStatus || 'OPEN');
                            }}
                            className="text-[11px] text-brand hover:underline font-semibold cursor-pointer"
                          >
                            {stage.prNumber ? 'Edit PR' : '+ Attach Stage PR'}
                          </button>
                        </div>
                      </div>

                      {/* Editing Stage PR Modal / Box */}
                      {editingPrStageId === stage.id && (
                        <div className="p-3 rounded-lg border border-brand/20 bg-brand/5 space-y-2.5 text-xs animate-in fade-in duration-150">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-muted-color uppercase mb-0.5">PR Number</label>
                              <input
                                type="text"
                                value={prDraftNumber}
                                onChange={(e) => setPrDraftNumber(e.target.value)}
                                placeholder="e.g. PR-401"
                                className="w-full h-7 px-2 rounded border border-subtle bg-surface text-xs font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-muted-color uppercase mb-0.5">PR Title</label>
                              <input
                                type="text"
                                value={prDraftTitle}
                                onChange={(e) => setPrDraftTitle(e.target.value)}
                                placeholder="e.g. feat: validation & fields"
                                className="w-full h-7 px-2 rounded border border-subtle bg-surface text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-muted-color uppercase mb-0.5">Status</label>
                              <select
                                value={prDraftStatus}
                                onChange={(e) => setPrDraftStatus(e.target.value as any)}
                                className="w-full h-7 px-2 rounded border border-subtle bg-surface text-xs"
                              >
                                <option value="OPEN">Open</option>
                                <option value="MERGED">Merged</option>
                                <option value="IN_REVIEW">In Review</option>
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-muted-color uppercase mb-0.5">PR URL</label>
                            <input
                              type="text"
                              value={prDraftUrl}
                              onChange={(e) => setPrDraftUrl(e.target.value)}
                              placeholder="https://github.com/..."
                              className="w-full h-7 px-2 rounded border border-subtle bg-surface text-xs font-mono"
                            />
                          </div>
                          <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setEditingPrStageId(null)}
                              className="px-2.5 py-1 rounded text-xs text-secondary-color"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => saveStagePr(stage.id)}
                              className="px-3 py-1 rounded bg-brand text-white text-xs font-semibold"
                            >
                              Save Stage PR
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Stage Notes / Important Points Field */}
                      <div className="p-3 rounded-lg bg-surface-subtle border border-subtle space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-primary-color flex items-center gap-1.5 text-[11px]">
                            <FileText className="w-3.5 h-3.5 text-brand" />
                            <span>Important Points & Stage Notes</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (editingNotesStageId === stage.id) {
                                setEditingNotesStageId(null);
                              } else {
                                setEditingNotesStageId(stage.id);
                                setNotesDraftText(stage.notes || '');
                              }
                            }}
                            className="text-[11px] text-brand hover:underline font-semibold cursor-pointer"
                          >
                            {editingNotesStageId === stage.id ? 'Cancel' : stage.notes ? 'Edit Notes' : '+ Add Important Points'}
                          </button>
                        </div>

                        {editingNotesStageId === stage.id ? (
                          <div className="space-y-2 pt-1">
                            <textarea
                              rows={2}
                              value={notesDraftText}
                              onChange={(e) => setNotesDraftText(e.target.value)}
                              placeholder="e.g. Important points: Verify OAuth tokens, check rate limit headers, ensure zero downtime migration..."
                              className="w-full p-2.5 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-mono"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingNotesStageId(null)}
                                className="px-2.5 py-1 rounded text-xs text-secondary-color cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => saveStageNotes(stage.id)}
                                className="px-3 py-1 rounded bg-brand text-white text-xs font-semibold cursor-pointer shadow-xs"
                              >
                                Save Notes
                              </button>
                            </div>
                          </div>
                        ) : stage.notes ? (
                          <p className="text-primary-color leading-relaxed font-mono text-[11px] bg-surface p-2.5 rounded-md border border-subtle">
                            {stage.notes}
                          </p>
                        ) : (
                          <p className="text-muted-color text-[11px] italic">
                            No notes or important points added yet for this stage.
                          </p>
                        )}
                      </div>

                      {/* CHILD STAGES SECTION (e.g. Development -> Proposal, Code Review) */}
                      <div className="pt-2 border-t border-subtle space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-primary-color flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-brand" />
                            <span>Child Stages & Verification Workflows ({subStages.length})</span>
                          </span>
                          <span className="text-[11px] text-muted-color">
                            {stage.name === 'Development' ? 'e.g. Proposal & Code Review' : 'Checkpoints'}
                          </span>
                        </div>

                        {/* Sub-stages list */}
                        {subStages.length > 0 ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {subStages.map((sub) => {
                              const isSubDone = sub.status === 'COMPLETED';
                              return (
                                <div
                                  key={sub.id}
                                  className="p-2.5 rounded-lg border border-subtle bg-surface-subtle flex items-center justify-between gap-2 text-xs hover:border-brand/30 transition-colors"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <button
                                      type="button"
                                      onClick={() => toggleSubStageStatus(stage.id, sub.id)}
                                      className="cursor-pointer text-muted-color hover:text-brand shrink-0"
                                      title={isSubDone ? 'Mark In Progress' : 'Mark Completed'}
                                    >
                                      {isSubDone ? (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                      ) : (
                                        <Circle className="w-4 h-4" />
                                      )}
                                    </button>
                                    <div className="min-w-0">
                                      <span className={`font-semibold block truncate ${isSubDone ? 'line-through text-muted-color' : 'text-primary-color'}`}>
                                        {sub.order}. {sub.name}
                                      </span>
                                      <span className="text-[10px] text-muted-color block truncate">
                                        {sub.assignedToName || 'Abhishek Garg'} · {sub.plannedStart}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <StatusBadge status={sub.status} />
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteSubStage(stage.id, sub.id)}
                                      className="p-1 rounded text-muted-color hover:text-rose-400 transition-colors"
                                      title="Remove Child Stage"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="py-2.5 px-3 rounded-lg border border-dashed border-subtle text-[11px] text-muted-color text-center bg-surface-subtle/40">
                            No child stages configured under {stage.name}. Add Proposal, Code Review, or custom milestones below.
                          </div>
                        )}

                        {/* Inline Preset & Custom Add Action Strip */}
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-[10px] font-bold uppercase text-muted-color tracking-wider mr-1">
                            Quick Add:
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQuickAddChildStage(stage.id, 'Proposal')}
                            className="px-2.5 py-1 rounded-md border border-brand/20 bg-brand/5 hover:bg-brand/10 text-brand text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            + Proposal
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickAddChildStage(stage.id, 'Code Review')}
                            className="px-2.5 py-1 rounded-md border border-brand/20 bg-brand/5 hover:bg-brand/10 text-brand text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            + Code Review
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickAddChildStage(stage.id, 'Unit Testing & Coverage')}
                            className="px-2.5 py-1 rounded-md border border-subtle bg-surface hover:bg-surface-elevated text-secondary-color text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            + Unit Testing
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (inlineAddStageId === stage.id) {
                                setInlineAddStageId(null);
                              } else {
                                setInlineAddStageId(stage.id);
                                setInlineSubStageName('');
                              }
                            }}
                            className="px-2.5 py-1 rounded-md border border-subtle bg-surface hover:bg-surface-elevated text-primary-color text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            {inlineAddStageId === stage.id ? 'Cancel' : '+ Custom Child Stage'}
                          </button>
                        </div>

                        {/* Inline Custom Input Form */}
                        {inlineAddStageId === stage.id && (
                          <div className="flex items-center gap-2 pt-1 animate-in fade-in duration-150">
                            <input
                              type="text"
                              value={inlineSubStageName}
                              onChange={(e) => setInlineSubStageName(e.target.value)}
                              placeholder="e.g. Peer Review, Architecture Spec, Integration Proof"
                              className="flex-1 h-8 px-2.5 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  if (inlineSubStageName.trim()) {
                                    handleQuickAddChildStage(stage.id, inlineSubStageName.trim());
                                  }
                                }
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (inlineSubStageName.trim()) {
                                  handleQuickAddChildStage(stage.id, inlineSubStageName.trim());
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-semibold hover:opacity-90 transition-opacity"
                            >
                              Add
                            </button>
                            <button
                              type="button"
                              onClick={() => setInlineAddStageId(null)}
                              className="px-2.5 py-1.5 rounded-lg border border-subtle text-secondary-color text-xs hover:text-primary-color"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : viewMode === 'STEPPER' ? (
          /* Horizontal Stepper (Scrollable on small screens, exact match to image.png) */
          <div className="space-y-3">
            <div className="overflow-x-auto pb-6 pt-3 px-2 scrollbar-thin">
              <div className="relative min-w-[1000px] lg:min-w-[1100px] flex items-start justify-between">
                {/* Connecting Baseline Line */}
                <div className="absolute top-6 left-6 right-6 h-1 bg-slate-200 dark:bg-slate-800 -z-0">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                {sortedStages.map((stage, idx) => {
                  const isCompleted = stage.status === 'COMPLETED';
                  const isAlert = stage.delayDays > 0 || stage.status === 'BLOCKED' || (!isCompleted && idx >= 6);
                  const isSelected = selectedStage?.id === stage.id;
                  const isActiveNow = activeStage?.id === stage.id;
                  const teamDotColor = TEAM_DOT_COLORS[stage.teamColor || 'INDIGO'] || 'bg-indigo-400';
                  const hasSubStages = stage.subStages && stage.subStages.length > 0;

                  return (
                    <div
                      key={stage.id}
                      onClick={() => setSelectedStageId(stage.id)}
                      className="relative z-10 flex flex-col items-center group cursor-pointer w-20 text-center"
                    >
                      {/* Stepper Circle Node */}
                      <div className="relative">
                        {/* Glowing Aura Ring for Active or Alert Stage (like stage 13 in image.png) */}
                        {(stage.order === 13 || isActiveNow || isSelected) && (
                          <div
                            className={`absolute -inset-1.5 rounded-full animate-pulse ${
                              isAlert ? 'bg-rose-500/25 ring-4 ring-rose-500/20' : 'bg-brand/20 ring-4 ring-brand/15'
                            }`}
                          />
                        )}

                        <div
                          className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-transform group-hover:scale-105 shadow-md ${
                            isCompleted
                              ? 'bg-emerald-500 text-white'
                              : isAlert
                              ? 'bg-rose-500 text-white'
                              : 'bg-slate-200 dark:bg-slate-700 text-secondary-color border-2 border-subtle'
                          }`}
                        >
                          {isCompleted ? (
                            <Check className="w-6 h-6 stroke-[3]" />
                          ) : isAlert ? (
                            <AlertTriangle className="w-5 h-5 stroke-[2.5]" />
                          ) : (
                            <span className="text-xs font-mono font-bold">{stage.order}</span>
                          )}
                        </div>
                      </div>

                      {/* Stage Name below circle */}
                      <div className="mt-3 space-y-1">
                        <div
                          className={`text-xs font-bold leading-tight line-clamp-2 px-1 ${
                            isCompleted
                              ? 'text-teal-600 dark:text-teal-400'
                              : isAlert
                              ? 'text-rose-500 dark:text-rose-400'
                              : 'text-secondary-color'
                          }`}
                        >
                          {stage.code ? `${stage.code} ` : ''}
                          {stage.name}
                        </div>

                        {/* Team Badge with colored dot */}
                        <div className="flex items-center justify-center gap-1 text-[10px] font-mono uppercase text-muted-color">
                          <span className={`w-1.5 h-1.5 rounded-full ${teamDotColor}`} />
                          <span>{stage.teamColor || 'INDIGO'}</span>
                        </div>

                        {/* Child Stage indicator pill */}
                        {hasSubStages && (
                          <div className="mt-1">
                            <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-semibold bg-brand/10 text-brand border border-brand/20">
                              {stage.subStages?.length} Sub-stages
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="text-[11px] text-muted-color text-center sm:hidden">
              ← Swipe horizontally to see all 12 checkpoints →
            </div>
          </div>
        ) : (
          /* Roadmap Cards View (Responsive vertical list) */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {sortedStages.map((stage) => {
              const isCompleted = stage.status === 'COMPLETED';
              const isAlert = stage.delayDays > 0 || stage.status === 'BLOCKED';
              const isSelected = selectedStage?.id === stage.id;

              return (
                <div
                  key={stage.id}
                  onClick={() => setSelectedStageId(stage.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'border-brand bg-surface-elevated shadow-md ring-1 ring-brand/30'
                      : 'border-subtle bg-surface hover:border-hover'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-muted-color">
                      #{stage.order} {stage.code || ''}
                    </span>
                    <StatusBadge status={stage.status} />
                  </div>
                  <h4 className="text-sm font-bold text-primary-color">{stage.name}</h4>
                  <div className="flex items-center gap-2 text-xs text-secondary-color">
                    <EnvironmentBadge env={stage.environment || 'NONE'} />
                    <span>·</span>
                    <span>{stage.subStages?.length || 0} Child stages</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 3. STAGE INSPECTOR & CHILD STAGES MANAGER (For the selected/active stage) */}
        {selectedStage && (
          <div className="pt-4 border-t border-subtle space-y-5 animate-in fade-in duration-200">
            {/* Inspector Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-surface-subtle border border-subtle">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-brand/10 text-brand border border-brand/20">
                    Stage {selectedStage.order} {selectedStage.code ? `(${selectedStage.code})` : ''}
                  </span>
                  <EnvironmentBadge env={selectedStage.environment || 'NONE'} />
                  <StatusBadge status={selectedStage.status} />
                  {selectedStage.delayDays > 0 && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                      +{selectedStage.delayDays}d Delayed
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-primary-color">{selectedStage.name}</h3>
              </div>

              {/* Status Switcher & Edit Action */}
              <div className="flex items-center gap-2">
                <select
                  value={selectedStage.status}
                  onChange={(e) => handleStageStatusChange(selectedStage, e.target.value as StoryStatus)}
                  className="h-8 px-2.5 rounded-lg border border-subtle bg-surface text-xs font-medium text-primary-color outline-none focus:border-brand"
                >
                  <option value="NOT_STARTED">Not Started</option>
                  <option value="READY">Ready</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="WAITING">On Hold / Waiting</option>
                  <option value="BLOCKED">Blocked</option>
                  <option value="COMPLETED">Completed</option>
                </select>

                <button
                  onClick={() => startEditStage(selectedStage)}
                  className="p-1.5 rounded-lg border border-subtle text-secondary-color hover:text-brand hover:bg-surface transition-colors cursor-pointer"
                  title="Edit Stage Details"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Azure DevOps & Scheduling Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-surface-subtle border border-subtle">
                <div className="text-[10px] text-muted-color font-bold uppercase tracking-wider">Planned Start</div>
                <div className="font-mono font-semibold text-primary-color mt-0.5">{selectedStage.plannedStart}</div>
              </div>
              <div className="p-3 rounded-xl bg-surface-subtle border border-subtle">
                <div className="text-[10px] text-muted-color font-bold uppercase tracking-wider">Planned End</div>
                <div className="font-mono font-semibold text-primary-color mt-0.5">{selectedStage.plannedEnd}</div>
              </div>
              <div className="p-3 rounded-xl bg-surface-subtle border border-subtle">
                <div className="text-[10px] text-muted-color font-bold uppercase tracking-wider">Actual Start</div>
                <div className="font-mono font-semibold text-primary-color mt-0.5">
                  {selectedStage.actualStart || 'Not started'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-surface-subtle border border-subtle">
                <div className="text-[10px] text-muted-color font-bold uppercase tracking-wider">Assigned Owner</div>
                <div className="font-medium text-primary-color mt-0.5 truncate">
                  {selectedStage.assignedToName || selectedStage.ownerName || 'Engineering Lead'}
                </div>
              </div>
            </div>

            {/* CHILD STAGES / SUB-STAGES SECTION (Requested user feature!) */}
            <div className="p-4 rounded-xl border border-brand/25 bg-brand/5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-primary-color flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-brand" />
                    <span>
                      Child Stages & Sub-Workflows ({selectedStage.subStages?.length || 0})
                    </span>
                  </h4>
                  <p className="text-[11px] text-secondary-color">
                    Break down &quot;{selectedStage.name}&quot; into specialized checkpoints like Proposal, Implementation, and Code Review.
                  </p>
                </div>

                <button
                  onClick={() => setShowAddSubStage(!showAddSubStage)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Child Stage</span>
                </button>
              </div>

              {/* Add Child Stage Form */}
              {showAddSubStage && (
                <form
                  onSubmit={handleAddChildStage}
                  className="p-3.5 rounded-xl border border-brand/30 bg-surface space-y-3 shadow-xs animate-in fade-in duration-150"
                >
                  <div className="flex items-center justify-between pb-1 border-b border-subtle">
                    <span className="text-xs font-bold text-primary-color">New Child Stage</span>
                    <button
                      type="button"
                      onClick={() => setShowAddSubStage(false)}
                      className="p-0.5 text-secondary-color hover:text-primary-color"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <div className="sm:col-span-6 space-y-1">
                      <label className="text-[11px] font-semibold text-secondary-color">
                        Child Stage Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={newSubStageName}
                        onChange={(e) => setNewSubStageName(e.target.value)}
                        placeholder="e.g. Architecture Proposal, Peer Code Review, Security Scan"
                        className="w-full h-8 px-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                      />
                    </div>

                    <div className="sm:col-span-6 space-y-1">
                      <label className="text-[11px] font-semibold text-secondary-color">
                        Assigned Engineer
                      </label>
                      <input
                        type="text"
                        value={newSubStageAssignee}
                        onChange={(e) => setNewSubStageAssignee(e.target.value)}
                        placeholder="e.g. Sarah Chen"
                        className="w-full h-8 px-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                      />
                    </div>

                    <div className="sm:col-span-6 space-y-1">
                      <label className="text-[11px] font-semibold text-secondary-color">
                        Planned Start
                      </label>
                      <input
                        type="date"
                        value={newSubStagePlannedStart}
                        onChange={(e) => setNewSubStagePlannedStart(e.target.value)}
                        className="w-full h-8 px-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                      />
                    </div>

                    <div className="sm:col-span-6 space-y-1">
                      <label className="text-[11px] font-semibold text-secondary-color">
                        Planned End
                      </label>
                      <input
                        type="date"
                        value={newSubStagePlannedEnd}
                        onChange={(e) => setNewSubStagePlannedEnd(e.target.value)}
                        className="w-full h-8 px-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-1 border-t border-subtle">
                    <button
                      type="button"
                      onClick={() => setShowAddSubStage(false)}
                      className="px-3 py-1 rounded-md text-xs text-secondary-color hover:text-primary-color"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3.5 py-1 rounded-md bg-brand text-white text-xs font-semibold hover:opacity-90"
                    >
                      Save Child Stage
                    </button>
                  </div>
                </form>
              )}

              {/* List of Child Stages */}
              {(!selectedStage.subStages || selectedStage.subStages.length === 0) ? (
                <div className="py-4 text-center text-xs text-secondary-color bg-surface/60 rounded-lg border border-subtle">
                  No child stages configured yet under this stage. Click &quot;Add Child Stage&quot; to create items like Proposal or Code Review.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {selectedStage.subStages.map((sub) => {
                    const isSubDone = sub.status === 'COMPLETED';
                    return (
                      <div
                        key={sub.id}
                        className="p-2.5 rounded-xl bg-surface border border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <button
                            onClick={() => toggleSubStageStatus(selectedStage.id, sub.id)}
                            className="cursor-pointer text-muted-color hover:text-brand transition-colors shrink-0"
                            title={isSubDone ? 'Mark In Progress' : 'Mark Completed'}
                          >
                            {isSubDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <Circle className="w-4 h-4" />
                            )}
                          </button>

                          <div className="min-w-0">
                            <span
                              className={`font-semibold block truncate ${
                                isSubDone ? 'line-through text-muted-color' : 'text-primary-color'
                              }`}
                            >
                              {sub.order}. {sub.name}
                            </span>
                            <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-color">
                              <span>Assigned: {sub.assignedToName || 'Abhishek Garg'}</span>
                              <span>·</span>
                              <span>
                                {sub.plannedStart} → {sub.plannedEnd}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          <StatusBadge status={sub.status} />
                          <button
                            onClick={() => handleDeleteSubStage(selectedStage.id, sub.id)}
                            className="p-1 rounded text-muted-color hover:text-rose-400 opacity-60 hover:opacity-100 transition-opacity"
                            title="Delete Child Stage"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Checklist Section */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-primary-color flex items-center justify-between">
                <span>Acceptance Checklist ({selectedStage.checklist.filter((c) => c.completed).length}/{selectedStage.checklist.length})</span>
              </div>
              <div className="space-y-1.5">
                {selectedStage.checklist.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-start gap-2.5 p-2 rounded-lg bg-surface-subtle border border-subtle/70 text-xs hover:border-brand/30 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => handleToggleChecklist(selectedStage, item.id)}
                      className="mt-0.5 rounded text-brand focus:ring-0"
                    />
                    <span className={item.completed ? 'line-through text-muted-color' : 'text-primary-color'}>
                      {item.text}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* EDIT STAGE PLAN MODAL */}
      {showEditPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-2xl rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-brand" />
                <h3 className="text-base font-bold text-primary-color">Edit Stage Plan</h3>
              </div>
              <button
                onClick={() => setShowEditPlanModal(false)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Existing Stages List with Delete & Edit Options */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-secondary-color">Current Stage Plan Sequence ({stages.length} Checkpoints)</div>
              <div className="max-h-60 overflow-y-auto divide-y divide-subtle border border-subtle rounded-xl bg-surface-subtle">
                {sortedStages.map((stg) => (
                  <div key={stg.id} className="p-3 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold text-muted-color w-6">#{stg.order}</span>
                      <span className="font-semibold text-primary-color truncate">
                        {stg.code ? `${stg.code} ` : ''}
                        {stg.name}
                      </span>
                      <EnvironmentBadge env={stg.environment || 'NONE'} />
                      <span className="text-[10px] font-mono uppercase text-muted-color">
                        • {stg.teamColor || 'INDIGO'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => {
                          setShowEditPlanModal(false);
                          startEditStage(stg);
                        }}
                        className="p-1 rounded text-secondary-color hover:text-brand"
                        title="Edit Stage"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(stg)}
                        className="p-1 rounded text-muted-color hover:text-rose-400"
                        title="Delete Stage"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Add New Stage form */}
            <form onSubmit={handleAddStageToPlan} className="p-4 rounded-xl border border-subtle bg-surface-subtle space-y-3">
              <div className="text-xs font-bold text-primary-color flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-brand" />
                <span>Add Checkpoint to Plan</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-5 space-y-1">
                  <label className="text-[11px] font-medium text-secondary-color">Stage Name *</label>
                  <input
                    type="text"
                    required
                    value={newPlanStageName}
                    onChange={(e) => setNewPlanStageName(e.target.value)}
                    placeholder="e.g. Performance Load Testing"
                    className="w-full h-8 px-2.5 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[11px] font-medium text-secondary-color">Code</label>
                  <input
                    type="text"
                    value={newPlanStageCode}
                    onChange={(e) => setNewPlanStageCode(e.target.value)}
                    placeholder="e.g. 11"
                    className="w-full h-8 px-2.5 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>
                <div className="sm:col-span-3 space-y-1">
                  <label className="text-[11px] font-medium text-secondary-color">Team Tag</label>
                  <select
                    value={newPlanStageTeam}
                    onChange={(e) => setNewPlanStageTeam(e.target.value)}
                    className="w-full h-8 px-2 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-mono"
                  >
                    <option value="INDIGO">INDIGO</option>
                    <option value="SLATE">SLATE</option>
                    <option value="BLUE">BLUE</option>
                    <option value="EMERALD">EMERALD</option>
                    <option value="AMBER">AMBER</option>
                    <option value="ROSE">ROSE</option>
                    <option value="VIOLET">VIOLET</option>
                    <option value="CYAN">CYAN</option>
                    <option value="ORANGE">ORANGE</option>
                  </select>
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[11px] font-medium text-secondary-color">Env</label>
                  <select
                    value={newPlanStageEnv}
                    onChange={(e) => setNewPlanStageEnv(e.target.value as any)}
                    className="w-full h-8 px-2 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-mono"
                  >
                    <option value="NONE">NONE</option>
                    <option value="DEV">DEV</option>
                    <option value="UAT">UAT</option>
                    <option value="N2P">N2P</option>
                    <option value="PROD">PROD</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-brand text-white text-xs font-semibold hover:opacity-90"
                >
                  Append Stage
                </button>
              </div>
            </form>

            <div className="flex justify-end pt-2 border-t border-subtle">
              <button
                type="button"
                onClick={() => setShowEditPlanModal(false)}
                className="px-4 py-2 rounded-lg bg-surface-subtle hover:bg-surface-elevated text-xs font-medium text-secondary-color"
              >
                Close Plan Editor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT SINGLE STAGE MODAL */}
      {editingStage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-brand" />
                <h3 className="text-base font-bold text-primary-color">
                  Configure Stage: {editingStage.name}
                </h3>
              </div>
              <button
                onClick={() => setEditingStage(null)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditStage} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8 space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Stage Name *</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
                <div className="sm:col-span-4 space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Number Code</label>
                  <input
                    type="text"
                    value={editCode}
                    onChange={(e) => setEditCode(e.target.value)}
                    placeholder="e.g. 04"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs font-mono outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Environment</label>
                  <select
                    value={editEnv}
                    onChange={(e) => setEditEnv(e.target.value as any)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  >
                    <option value="NONE">NONE (Discussion / Design)</option>
                    <option value="DEV">DEV (Development)</option>
                    <option value="UAT">UAT (Integration)</option>
                    <option value="N2P">N2P (Staging)</option>
                    <option value="PROD">PROD (Live)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Team Tag</label>
                  <select
                    value={editTeamColor}
                    onChange={(e) => setEditTeamColor(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  >
                    <option value="INDIGO">INDIGO</option>
                    <option value="SLATE">SLATE</option>
                    <option value="BLUE">BLUE</option>
                    <option value="EMERALD">EMERALD</option>
                    <option value="AMBER">AMBER</option>
                    <option value="ROSE">ROSE</option>
                    <option value="VIOLET">VIOLET</option>
                    <option value="CYAN">CYAN</option>
                    <option value="ORANGE">ORANGE</option>
                  </select>
                </div>
              </div>

              {/* Azure DevOps dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Planned Start</label>
                  <input
                    type="date"
                    value={editPlannedStart}
                    onChange={(e) => setEditPlannedStart(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Planned End</label>
                  <input
                    type="date"
                    value={editPlannedEnd}
                    onChange={(e) => setEditPlannedEnd(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Actual Start</label>
                  <input
                    type="date"
                    value={editActualStart}
                    onChange={(e) => setEditActualStart(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Actual End</label>
                  <input
                    type="date"
                    value={editActualEnd}
                    onChange={(e) => setEditActualEnd(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Assigned Owner</label>
                <input
                  type="text"
                  value={editAssignedTo}
                  onChange={(e) => setEditAssignedTo(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setEditingStage(null)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-subtle text-secondary-color hover:text-primary-color"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold rounded-lg bg-brand text-white hover:opacity-90"
                >
                  Save Stage Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Delivery Checkpoint"
        message="Are you sure you want to remove this stage checkpoint from the story delivery ladder? All associated child stages will also be removed."
        itemName={deleteTarget ? `${deleteTarget.name} (#${deleteTarget.order})` : undefined}
        itemType="Stage"
        isLoading={isDeleting}
        onConfirm={confirmDeleteStage}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
