'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { UserStory, StoryStage, Ticket } from '@/types';
import { StatusBadge, HealthBadge } from '@/components/shared/badges';
import { StoryLadder } from '@/components/stories/story-ladder';
import { NextActionCard } from '@/components/stories/next-action-card';
import { WaitingForCard } from '@/components/stories/waiting-for-card';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
  Layers,
  ArrowLeft,
  GitBranch,
  Trash2,
  Edit2,
  Copy,
  Check,
  Milestone,
  ExternalLink,
  GitPullRequest,
  Terminal,
  User,
  Calendar,
  Network,
  CornerDownRight,
  Plus,
  FileText,
  AlertCircle,
  Save,
  Clock,
  Sparkles,
  X,
} from 'lucide-react';

export default function StoryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [story, setStory] = useState<UserStory | null>(null);
  const [allStories, setAllStories] = useState<UserStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'HIERARCHY' | 'LADDER' | 'STAGE_PRS' | 'STAGE_NOTES'>('OVERVIEW');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Stage Notes Editing State
  const [editingStageNotesId, setEditingStageNotesId] = useState<string | null>(null);
  const [stageNotesText, setStageNotesText] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  // Stage PR Editing State
  const [editingPrStageId, setEditingPrStageId] = useState<string | null>(null);
  const [prNumberInput, setPrNumberInput] = useState('');
  const [prUrlInput, setPrUrlInput] = useState('');
  const [prTitleInput, setPrTitleInput] = useState('');
  const [prStatusInput, setPrStatusInput] = useState<StoryStage['prStatus']>('OPEN');
  const [savingPr, setSavingPr] = useState(false);

  // Quick Add Child Story Modal
  const [isAddChildModalOpen, setIsAddChildModalOpen] = useState(false);
  const [childStageSelect, setChildStageSelect] = useState('Development');
  const [childTitleInput, setChildTitleInput] = useState('');
  const [childAssigneeInput, setChildAssigneeInput] = useState('Abhishek Garg');
  const [childPlanStart, setChildPlanStart] = useState('');
  const [childPlanEnd, setChildPlanEnd] = useState('');
  const [childAdoInput, setChildAdoInput] = useState('');
  const [creatingChild, setCreatingChild] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    Promise.all([
      fetch(`/api/stories/${id}`).then((r) => r.json()),
      fetch('/api/stories').then((r) => r.json()),
    ])
      .then(([storyJson, allStoriesJson]) => {
        if (!active) return;
        if (storyJson.success) setStory(storyJson.data);
        if (allStoriesJson.success) setAllStories(allStoriesJson.data);
      })
      .catch(console.error)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const copyToClipboard = (text: string, copyKey: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(copyKey);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleStageUpdate = async (stageId: string, updates: Partial<StoryStage>) => {
    if (!story) return;
    const updatedStages = (story.stages || []).map((s) => (s.id === stageId ? { ...s, ...updates } : s));
    setStory({ ...story, stages: updatedStages });

    try {
      await fetch(`/api/stories/${story.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stages: updatedStages }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveStageNotes = async (stageId: string) => {
    if (!story) return;
    setSavingNotes(true);
    await handleStageUpdate(stageId, { notes: stageNotesText.trim() });
    setSavingNotes(false);
    setEditingStageNotesId(null);
  };

  const handleSaveStagePr = async (stageId: string) => {
    if (!story) return;
    setSavingPr(true);
    await handleStageUpdate(stageId, {
      prNumber: prNumberInput.trim() || undefined,
      prUrl: prUrlInput.trim() || undefined,
      prTitle: prTitleInput.trim() || undefined,
      prStatus: prStatusInput,
    });
    setSavingPr(false);
    setEditingPrStageId(null);
  };

  const openAddChildModal = () => {
    if (!story) return;
    const defaultStage = 'Development';
    setChildStageSelect(defaultStage);
    const rootTitle = story.rootParentTitle || story.title;
    setChildTitleInput(`${defaultStage} _ ${rootTitle}`);
    setChildAssigneeInput(story.assignedToName || story.developedBy || 'Abhishek Garg');
    setChildPlanStart(story.plannedStart);
    setChildPlanEnd(story.plannedEnd);
    const baseNum = parseInt(story.storyId.replace(/\D/g, '') || '1040', 10);
    setChildAdoInput(`AB#${baseNum + 1}`);
    setIsAddChildModalOpen(true);
  };

  const handleCreateChildStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!story || !childTitleInput.trim()) return;

    setCreatingChild(true);
    try {
      const isSubChild = story.hierarchyLevel === 'CHILD';
      const rootParentId = story.rootParentId || story.id;
      const rootParentTitle = story.rootParentTitle || story.title;
      const singleBranch = story.gitBranch || story.storyBranch || `feature/${story.storyId.toLowerCase()}`;

      const payload = {
        title: childTitleInput.trim(),
        description: `Child delivery story for stage: ${childStageSelect} under common case: ${rootParentTitle}.`,
        hierarchyLevel: isSubChild ? 'SUB_CHILD' : 'CHILD',
        parentId: story.id,
        parentStoryNumber: story.storyId,
        rootParentId,
        rootParentTitle,
        stageName: childStageSelect,
        gitBranch: singleBranch,
        storyBranch: singleBranch,
        repository: story.repository || 'flowtrack-web',
        assignedTo: 'person-1',
        assignedToName: childAssigneeInput.trim() || 'Abhishek Garg',
        developedBy: childAssigneeInput.trim() || 'Abhishek Garg',
        plannedStart: childPlanStart,
        plannedEnd: childPlanEnd,
        azureDevOpsId: childAdoInput.trim() || undefined,
        status: 'NOT_STARTED' as any,
      };

      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.success) {
        setAllStories((prev) => [json.data, ...prev]);
        setIsAddChildModalOpen(false);
        setActiveTab('HIERARCHY');
      }
    } catch (err) {
      console.error(err);
      alert('Error creating child story');
    } finally {
      setCreatingChild(false);
    }
  };

  const confirmDelete = async () => {
    if (!story) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/stories/${story.id}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/stories');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-xs text-secondary-color space-y-2">
        <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin mx-auto" />
        <p>Loading User Story deliverable...</p>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="py-16 text-center space-y-3">
        <Layers className="w-10 h-10 text-muted-color mx-auto" />
        <h2 className="text-base font-semibold text-primary-color">User Story Not Found</h2>
        <Link href="/stories" className="text-xs text-brand hover:underline">
          Return to user stories list
        </Link>
      </div>
    );
  }

  // Single Git branch for story/feature
  const branchName = story.gitBranch || story.storyBranch || `feature/${story.storyId.toLowerCase()}`;
  const checkoutCmd = `git checkout ${branchName}`;
  const stages = story.stages || [];
  const completedStagesCount = stages.filter((s) => s.status === 'COMPLETED').length;

  // Connected stories in common case hierarchy
  const rootId = story.rootParentId || story.id;
  const commonCaseStories = allStories.filter(
    (s) => s.id === rootId || s.rootParentId === rootId || s.parentId === story.id || s.id === story.parentId
  );
  const parentStoryObj = story.parentId ? allStories.find((s) => s.id === story.parentId) : null;
  const childStoriesList = allStories.filter((s) => s.parentId === story.id);

  // Stages that currently have PRs or Notes
  const stagesWithPrs = stages.filter((s) => s.prNumber || s.prUrl);
  const stagesWithNotes = stages.filter((s) => s.notes && s.notes.trim().length > 0);

  return (
    <div className="space-y-6">
      {/* Back and Action Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          href="/stories"
          className="flex items-center gap-1.5 text-xs text-secondary-color hover:text-primary-color transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Stories Backlog</span>
        </Link>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={openAddChildModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-semibold hover:opacity-90 transition-opacity shadow-xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Child Story</span>
          </button>
          <Link
            href={`/stories/${story.id}/ladder`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-subtle bg-surface hover:bg-surface-elevated text-primary-color text-xs font-medium transition-colors"
          >
            <Milestone className="w-3.5 h-3.5 text-brand" />
            <span>Dedicated Ladder View</span>
          </Link>
          <Link
            href={`/stories/${story.id}/edit`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-subtle bg-surface hover:bg-surface-elevated text-primary-color text-xs font-medium transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5 text-brand" />
            <span>Edit Story</span>
          </Link>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-1.5 rounded-lg border border-subtle text-muted-color hover:text-rose-400 hover:bg-surface-elevated transition-colors cursor-pointer"
            title="Delete Story"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Common Case / Parent Banner (if this is a Child or Sub-Child) */}
      {story.parentId && parentStoryObj && (
        <div className="p-3.5 rounded-xl bg-brand/5 border border-brand/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-secondary-color min-w-0">
            <CornerDownRight className="w-4 h-4 text-brand shrink-0" />
            <span className="truncate">
              Part of Common Case: <strong className="text-primary-color">{parentStoryObj.storyId} &ldquo;{parentStoryObj.title}&rdquo;</strong>
            </span>
          </div>
          <Link
            href={`/stories/${parentStoryObj.id}`}
            className="text-brand font-semibold hover:underline flex items-center gap-1 shrink-0"
          >
            <span>View Parent Story</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* Hero Header Card - Zero team, zero module, zero priority */}
      <div className="rounded-2xl border border-subtle bg-surface p-6 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-base font-bold text-brand">{story.storyId}</span>

              {/* Hierarchy Level Badge */}
              {!story.parentId || story.hierarchyLevel === 'PARENT' ? (
                <span className="px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider bg-brand/10 text-brand border border-brand/20">
                  Parent Feature Story
                </span>
              ) : story.hierarchyLevel === 'SUB_CHILD' ? (
                <span className="px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider bg-violet-500/10 text-violet-400 border border-violet-500/20">
                  Sub-Child Story ({story.stageName || 'Sub-Stage'})
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Child Story ({story.stageName || 'Stage'})
                </span>
              )}

              <StatusBadge status={story.status} />
              <HealthBadge health={story.health} delayDays={story.delayDays} />

              {story.azureDevOpsId && (
                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {story.azureDevOpsId}
                </span>
              )}
            </div>

            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-primary-color">
              {story.title}
            </h1>

            <p className="text-xs text-secondary-color max-w-2xl leading-relaxed">
              {story.businessObjective || story.description}
            </p>
          </div>

          {/* Quick Metrics Column */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center p-3 rounded-xl bg-surface-subtle border border-subtle shrink-0 min-w-[170px] gap-2">
            <div className="text-right">
              <div className="text-[11px] text-muted-color">Delivery Progress</div>
              <div className="text-2xl font-bold font-mono text-primary-color">{story.progress}%</div>
            </div>
            <div className="w-28 h-1.5 bg-surface rounded-full overflow-hidden">
              <div className="h-full bg-brand rounded-full" style={{ width: `${story.progress}%` }} />
            </div>
            <div className="text-[11px] text-muted-color font-mono">
              {completedStagesCount} / {stages.length} Stages Completed
            </div>
          </div>
        </div>

        {/* SINGLE GIT BRANCH WORK BANNER */}
        <div className="p-4 rounded-xl bg-surface-subtle border border-subtle space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 rounded-lg bg-brand/10 text-brand shrink-0">
                <GitBranch className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-bold text-muted-color tracking-wider">
                  Single Git Feature Branch (Shared Across All Stages)
                </div>
                <div className="font-mono text-xs font-bold text-primary-color truncate">
                  {branchName}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface border border-subtle text-xs font-mono text-secondary-color">
                <Terminal className="w-3.5 h-3.5 text-muted-color" />
                <span className="truncate max-w-[200px]">{checkoutCmd}</span>
              </div>
              <button
                onClick={() => copyToClipboard(checkoutCmd, 'hero-branch')}
                className="flex items-center gap-1 px-3 py-1 rounded-lg bg-brand text-white text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
              >
                {copiedId === 'hero-branch' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === 'hero-branch' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="text-[11px] text-muted-color pt-1 flex items-center gap-2">
            <span>Repo: <strong className="font-mono text-secondary-color">{story.repository || 'flowtrack-web'}</strong></span>
            <span>·</span>
            <span>Pull requests are created independently per stage (DEV, UAT, Staging, PROD).</span>
          </div>
        </div>

        {/* AZURE DEVOPS & SCHEDULING PANEL */}
        <div className="p-4 rounded-xl bg-surface-subtle border border-subtle grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <div className="text-muted-color text-[11px]">Developed By / Assigned To</div>
            <div className="font-semibold text-primary-color flex items-center gap-1.5 mt-0.5">
              <User className="w-3.5 h-3.5 text-brand" />
              <span>{story.assignedToName || story.developedBy || story.primaryOwnerName || 'Abhishek Garg'}</span>
            </div>
          </div>

          <div>
            <div className="text-muted-color text-[11px]">Planned Schedule</div>
            <div className="font-mono text-primary-color font-medium mt-0.5">
              {story.plannedStart} → {story.plannedEnd}
            </div>
          </div>

          <div>
            <div className="text-muted-color text-[11px]">Actual Dates</div>
            <div className="font-mono mt-0.5">
              {story.actualStart ? (
                <span className="text-emerald-400 font-medium">{story.actualStart} → {story.actualEnd || 'In flight'}</span>
              ) : (
                <span className="text-muted-color">Pending start</span>
              )}
            </div>
          </div>

          <div>
            <div className="text-muted-color text-[11px]">Azure DevOps Details</div>
            <div className="font-mono text-primary-color mt-0.5 flex items-center gap-2">
              <span className="text-blue-400 font-semibold">{story.azureDevOpsId || 'AB#1040'}</span>
              <span className="text-muted-color font-sans text-[11px]">({story.storyPoints || 5} pts)</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 border-b border-subtle overflow-x-auto pt-2">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${
              activeTab === 'OVERVIEW'
                ? 'border-brand text-brand'
                : 'border-transparent text-secondary-color hover:text-primary-color'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('HIERARCHY')}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'HIERARCHY'
                ? 'border-brand text-brand'
                : 'border-transparent text-secondary-color hover:text-primary-color'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>Family Tree & Child Stories ({commonCaseStories.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('LADDER')}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'LADDER'
                ? 'border-brand text-brand'
                : 'border-transparent text-secondary-color hover:text-primary-color'
            }`}
          >
            <Milestone className="w-3.5 h-3.5" />
            <span>12-Stage Delivery Ladder</span>
          </button>
          <button
            onClick={() => setActiveTab('STAGE_PRS')}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'STAGE_PRS'
                ? 'border-brand text-brand'
                : 'border-transparent text-secondary-color hover:text-primary-color'
            }`}
          >
            <GitPullRequest className="w-3.5 h-3.5" />
            <span>Stage PRs ({stagesWithPrs.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('STAGE_NOTES')}
            className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === 'STAGE_NOTES'
                ? 'border-brand text-brand'
                : 'border-transparent text-secondary-color hover:text-primary-color'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Stage Notes & Points ({stagesWithNotes.length})</span>
          </button>
        </div>
      </div>

      {/* TAB CONTENT */}

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <NextActionCard nextAction={story.nextAction} storyId={story.id} storyNumber={story.storyId} />
            <WaitingForCard waitingFor={story.waitingFor} storyId={story.id} storyNumber={story.storyId} />
          </div>

          {/* Important Stage Points Highlights */}
          {stagesWithNotes.length > 0 && (
            <div className="rounded-xl border border-subtle bg-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-primary-color flex items-center gap-2">
                  <FileText className="w-4 h-4 text-brand" />
                  <span>Important Stage Points & Notes</span>
                </h3>
                <button
                  onClick={() => setActiveTab('STAGE_NOTES')}
                  className="text-xs text-brand hover:underline font-medium"
                >
                  View All Stage Notes
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {stagesWithNotes.slice(0, 4).map((stg) => (
                  <div key={stg.id} className="p-3 rounded-lg border border-subtle bg-surface-subtle space-y-1 text-xs">
                    <div className="flex items-center justify-between font-semibold text-primary-color">
                      <span>#{stg.order} {stg.name}</span>
                      <StatusBadge status={stg.status} />
                    </div>
                    <p className="text-secondary-color leading-relaxed font-mono text-[11px]">
                      {stg.notes}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. FAMILY TREE & CHILD STORIES TAB */}
      {activeTab === 'HIERARCHY' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-subtle bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-primary-color flex items-center gap-2">
                <Network className="w-4 h-4 text-brand" />
                <span>Common Case Family Tree: Parent &rarr; Child &rarr; Sub-Child</span>
              </h3>
              <p className="text-xs text-secondary-color mt-0.5">
                Every child and sub-child maintains a unique Story ID while inheriting the common feature Git branch.
              </p>
            </div>

            <button
              onClick={openAddChildModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-xs self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Add Child Story</span>
            </button>
          </div>

          <div className="space-y-3">
            {commonCaseStories.map((relStory) => {
              const isCurrent = relStory.id === story.id;
              const isRoot = !relStory.parentId || relStory.hierarchyLevel === 'PARENT';
              const isSub = relStory.hierarchyLevel === 'SUB_CHILD';

              return (
                <div
                  key={relStory.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isCurrent
                      ? 'border-brand bg-brand/5 ring-1 ring-brand/20'
                      : 'border-subtle bg-surface hover:border-hover'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-xs text-brand">
                          {relStory.storyId}
                        </span>
                        {isRoot ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand/10 text-brand border border-brand/20">
                            PARENT ROOT
                          </span>
                        ) : isSub ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-violet-500/10 text-violet-400 border border-violet-500/20">
                            SUB-CHILD ({relStory.stageName})
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            CHILD ({relStory.stageName})
                          </span>
                        )}
                        <StatusBadge status={relStory.status} />
                        {isCurrent && (
                          <span className="text-[10px] text-muted-color bg-surface px-2 py-0.5 rounded border border-subtle">
                            Currently Viewing
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-semibold text-primary-color">
                        {relStory.title}
                      </h4>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-color">
                        <span>
                          Developer: <strong className="text-secondary-color">{relStory.assignedToName || relStory.developedBy || 'Abhishek Garg'}</strong>
                        </span>
                        <span>·</span>
                        <span className="font-mono">Plan: {relStory.plannedStart} → {relStory.plannedEnd}</span>
                        {relStory.azureDevOpsId && (
                          <>
                            <span>·</span>
                            <span className="font-mono text-blue-400 font-semibold">{relStory.azureDevOpsId}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {!isCurrent && (
                      <Link
                        href={`/stories/${relStory.id}`}
                        className="px-3 py-1.5 rounded-lg bg-surface-subtle hover:bg-surface-elevated text-primary-color text-xs font-medium border border-subtle self-end sm:self-auto transition-colors"
                      >
                        Switch to Story &rarr;
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. 12-STAGE DELIVERY LADDER TAB */}
      {activeTab === 'LADDER' && (
        <div className="space-y-4">
          <StoryLadder
            stages={story.stages || []}
            storyId={story.id}
            storyNumber={story.storyId}
            onUpdateStage={handleStageUpdate}
          />
        </div>
      )}

      {/* 4. STAGE PRS TAB (Different PRs created in different stages) */}
      {activeTab === 'STAGE_PRS' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-subtle bg-surface">
            <h3 className="text-sm font-bold text-primary-color flex items-center gap-2">
              <GitPullRequest className="w-4 h-4 text-brand" />
              <span>Stage-by-Stage Pull Requests</span>
            </h3>
            <p className="text-xs text-secondary-color mt-1">
              While the story uses one single Git branch (<span className="font-mono text-primary-color">{branchName}</span>),
              different PRs are created across different stages for testing, cutover, and release.
            </p>
          </div>

          <div className="space-y-3">
            {stages.map((stage) => {
              const isEditingPr = editingPrStageId === stage.id;

              return (
                <div
                  key={stage.id}
                  className="p-4 rounded-xl border border-subtle bg-surface space-y-3 hover:border-hover transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-subtle">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand">Stage #{stage.order}</span>
                      <span className="font-semibold text-sm text-primary-color">{stage.name}</span>
                      <span className="text-xs font-mono text-muted-color">({stage.environment || 'DEV'})</span>
                      <StatusBadge status={stage.status} />
                    </div>

                    <button
                      onClick={() => {
                        setEditingPrStageId(stage.id);
                        setPrNumberInput(stage.prNumber || `PR-${Math.floor(400 + Math.random() * 50)}`);
                        setPrUrlInput(stage.prUrl || `https://github.com/flowtrack/web/pull/${Math.floor(400 + Math.random() * 50)}`);
                        setPrTitleInput(stage.prTitle || `feat: ${stage.name.toLowerCase()} deliverable`);
                        setPrStatusInput((stage.prStatus as any) || 'OPEN');
                      }}
                      className="text-xs text-brand hover:underline font-semibold cursor-pointer self-start sm:self-auto"
                    >
                      {stage.prNumber ? 'Edit Stage PR' : '+ Add PR for this Stage'}
                    </button>
                  </div>

                  {/* PR Display or Edit Form */}
                  {isEditingPr ? (
                    <div className="p-3 rounded-lg bg-surface-subtle border border-subtle space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-secondary-color mb-1">PR Number</label>
                          <input
                            type="text"
                            value={prNumberInput}
                            onChange={(e) => setPrNumberInput(e.target.value)}
                            placeholder="e.g. PR-401"
                            className="w-full h-8 px-2.5 rounded-lg border border-subtle bg-surface text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-secondary-color mb-1">PR Title</label>
                          <input
                            type="text"
                            value={prTitleInput}
                            onChange={(e) => setPrTitleInput(e.target.value)}
                            placeholder="e.g. feat: validation & signup"
                            className="w-full h-8 px-2.5 rounded-lg border border-subtle bg-surface text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-secondary-color mb-1">PR Status</label>
                          <select
                            value={prStatusInput}
                            onChange={(e) => setPrStatusInput(e.target.value as any)}
                            className="w-full h-8 px-2.5 rounded-lg border border-subtle bg-surface text-xs"
                          >
                            <option value="OPEN">Open</option>
                            <option value="MERGED">Merged</option>
                            <option value="IN_REVIEW">In Review</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-secondary-color mb-1">Pull Request URL</label>
                        <input
                          type="text"
                          value={prUrlInput}
                          onChange={(e) => setPrUrlInput(e.target.value)}
                          placeholder="https://github.com/org/repo/pull/..."
                          className="w-full h-8 px-2.5 rounded-lg border border-subtle bg-surface text-xs font-mono"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          onClick={() => setEditingPrStageId(null)}
                          className="px-3 py-1.5 rounded-lg border border-subtle text-xs text-secondary-color"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleSaveStagePr(stage.id)}
                          disabled={savingPr}
                          className="px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-semibold"
                        >
                          {savingPr ? 'Saving...' : 'Save Stage PR'}
                        </button>
                      </div>
                    </div>
                  ) : stage.prNumber || stage.prUrl ? (
                    <div className="p-3 rounded-lg bg-surface-subtle border border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2.5">
                        <GitPullRequest className="w-4 h-4 text-brand shrink-0" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-primary-color">{stage.prNumber}</span>
                            <span className="font-medium text-secondary-color">{stage.prTitle || 'Stage Pull Request'}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              stage.prStatus === 'MERGED'
                                ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            }`}>
                              {stage.prStatus || 'OPEN'}
                            </span>
                          </div>
                          {stage.prUrl && (
                            <span className="font-mono text-[11px] text-muted-color truncate block max-w-md">
                              {stage.prUrl}
                            </span>
                          )}
                        </div>
                      </div>

                      {stage.prUrl && (
                        <a
                          href={stage.prUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-brand hover:underline font-semibold text-xs shrink-0"
                        >
                          <span>Open Pull Request</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <div className="text-xs text-muted-color italic">
                      No Pull Request configured for this stage yet.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. STAGE NOTES & IMPORTANT POINTS TAB */}
      {activeTab === 'STAGE_NOTES' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl border border-subtle bg-surface">
            <h3 className="text-sm font-bold text-primary-color flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand" />
              <span>Stage Notes & Important Points</span>
            </h3>
            <p className="text-xs text-secondary-color mt-1">
              Maintain critical execution notes, architecture guidelines, API requirements, and review findings for each delivery stage.
              Notes added here automatically reflect on the Story overview and Ladder views.
            </p>
          </div>

          <div className="space-y-3">
            {stages.map((stage) => {
              const isEditing = editingStageNotesId === stage.id;

              return (
                <div
                  key={stage.id}
                  className="p-4 rounded-xl border border-subtle bg-surface space-y-3 hover:border-hover transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-subtle">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand">Stage #{stage.order}</span>
                      <span className="font-semibold text-sm text-primary-color">{stage.name}</span>
                      <StatusBadge status={stage.status} />
                    </div>

                    <button
                      onClick={() => {
                        setEditingStageNotesId(stage.id);
                        setStageNotesText(stage.notes || '');
                      }}
                      className="text-xs text-brand hover:underline font-semibold cursor-pointer self-start sm:self-auto"
                    >
                      {stage.notes ? 'Edit Notes' : '+ Add Important Points'}
                    </button>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        rows={3}
                        value={stageNotesText}
                        onChange={(e) => setStageNotesText(e.target.value)}
                        placeholder="e.g. Important points: Validate email regex, disallow disposable email domains, hash passwords with bcrypt..."
                        className="w-full p-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setEditingStageNotesId(null)}
                          className="px-3 py-1.5 rounded-lg border border-subtle text-xs text-secondary-color cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleSaveStageNotes(stage.id)}
                          disabled={savingNotes}
                          className="px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-semibold cursor-pointer shadow-xs"
                        >
                          {savingNotes ? 'Saving...' : 'Save Stage Notes'}
                        </button>
                      </div>
                    </div>
                  ) : stage.notes ? (
                    <div className="p-3.5 rounded-lg bg-surface-subtle border border-subtle">
                      <div className="text-[10px] uppercase font-bold text-muted-color tracking-wider mb-1 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-brand" />
                        <span>Important Points</span>
                      </div>
                      <p className="text-xs text-primary-color leading-relaxed font-mono">
                        {stage.notes}
                      </p>
                    </div>
                  ) : (
                    <div className="text-xs text-muted-color italic">
                      No notes recorded for this stage yet. Click &ldquo;+ Add Important Points&rdquo; to add notes.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* QUICK ADD CHILD STORY MODAL */}
      {isAddChildModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border border-subtle rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div>
                <h3 className="text-base font-bold text-primary-color">
                  Add Child Story
                </h3>
                <p className="text-xs text-secondary-color">
                  Parent: <span className="font-mono text-brand font-semibold">{story.storyId}</span> ({story.title})
                </p>
              </div>
              <button
                onClick={() => setIsAddChildModalOpen(false)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateChildStory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-secondary-color mb-1">
                  Target Stage Name *
                </label>
                <select
                  value={childStageSelect}
                  onChange={(e) => {
                    const stg = e.target.value;
                    setChildStageSelect(stg);
                    const rootTitle = story.rootParentTitle || story.title;
                    setChildTitleInput(`${stg} _ ${rootTitle}`);
                  }}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                >
                  {[
                    'Development',
                    'Proposal',
                    'Code Review',
                    'Program Specification',
                    'Test Scenario Delivery',
                    'IT UAT',
                    'Biz UAT',
                    'N2P Patch Delivery',
                    'N2P Testing',
                    'Infosec',
                    'Production Patch Delivery',
                    'Go Live',
                  ].map((stg) => (
                    <option key={stg} value={stg}>
                      {stg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-secondary-color mb-1">
                  Child Story Title (Auto-Formatted) *
                </label>
                <input
                  type="text"
                  required
                  value={childTitleInput}
                  onChange={(e) => setChildTitleInput(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-medium"
                />
              </div>

              {/* Inherited Single Git Branch */}
              <div className="p-3 rounded-lg bg-surface-subtle border border-subtle flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <GitBranch className="w-4 h-4 text-brand shrink-0" />
                  <div>
                    <span className="text-[10px] text-muted-color uppercase font-bold block">Single Git Branch</span>
                    <span className="font-mono text-primary-color font-semibold">
                      {branchName}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] text-muted-color bg-surface px-2 py-0.5 rounded border border-subtle">
                  Inherited from Parent
                </span>
              </div>

              {/* Developer & ADO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-secondary-color mb-1">
                    Developed By / Assigned To *
                  </label>
                  <input
                    type="text"
                    required
                    value={childAssigneeInput}
                    onChange={(e) => setChildAssigneeInput(e.target.value)}
                    placeholder="e.g. Abhishek Garg"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-secondary-color mb-1">
                    Azure DevOps ID
                  </label>
                  <input
                    type="text"
                    value={childAdoInput}
                    onChange={(e) => setChildAdoInput(e.target.value)}
                    placeholder="e.g. AB#1041"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-secondary-color mb-1">
                    Planned Start
                  </label>
                  <input
                    type="date"
                    value={childPlanStart}
                    onChange={(e) => setChildPlanStart(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-secondary-color mb-1">
                    Planned End
                  </label>
                  <input
                    type="date"
                    value={childPlanEnd}
                    onChange={(e) => setChildPlanEnd(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setIsAddChildModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-subtle text-secondary-color text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingChild}
                  className="px-4 py-2 rounded-lg bg-brand text-white text-xs font-semibold disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {creatingChild ? 'Creating...' : 'Create Child Story'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete User Story"
        message={`Are you sure you want to permanently delete "${story.storyId}: ${story.title}"? This cannot be undone.`}
        confirmLabel="Delete Story"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
}
