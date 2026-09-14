'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { StoryStatus, UserStory } from '@/types';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Layers, ArrowLeft, Trash2, GitBranch, User, Calendar, Network } from 'lucide-react';

export default function EditStoryPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Form states (Zero functional team, zero module, zero priority)
  const [storyIdStr, setStoryIdStr] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [businessObjective, setBusinessObjective] = useState('');
  const [status, setStatus] = useState<StoryStatus>('IN_PROGRESS');
  const [hierarchyLevel, setHierarchyLevel] = useState<'PARENT' | 'CHILD' | 'SUB_CHILD'>('PARENT');
  const [stageName, setStageName] = useState('');
  const [assignedToName, setAssignedToName] = useState('Abhishek Garg');
  const [plannedStart, setPlannedStart] = useState('');
  const [plannedEnd, setPlannedEnd] = useState('');
  const [actualStart, setActualStart] = useState('');
  const [actualEnd, setActualEnd] = useState('');
  const [plannedGoLive, setPlannedGoLive] = useState('');
  const [repository, setRepository] = useState('');
  const [mainBranch, setMainBranch] = useState('main');
  const [gitBranch, setGitBranch] = useState('');
  const [azureDevOpsId, setAzureDevOpsId] = useState('');
  const [storyPoints, setStoryPoints] = useState(5);
  const [originalEstimateHours, setOriginalEstimateHours] = useState(40);
  const [sprint, setSprint] = useState('');
  const [tags, setTags] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;

    fetch(`/api/stories/${id}`)
      .then((r) => r.json())
      .then((storyJson) => {
        if (!active) return;
        if (storyJson.success && storyJson.data) {
          const s: UserStory = storyJson.data;
          setStoryIdStr(s.storyId);
          setTitle(s.title);
          setDescription(s.description || '');
          setBusinessObjective(s.businessObjective || '');
          setStatus(s.status);
          setHierarchyLevel((s.hierarchyLevel as any) || (s.parentId ? 'CHILD' : 'PARENT'));
          setStageName(s.stageName || '');
          setAssignedToName(s.assignedToName || s.developedBy || s.primaryOwnerName || 'Abhishek Garg');
          setPlannedStart(s.plannedStart || '');
          setPlannedEnd(s.plannedEnd || '');
          setActualStart(s.actualStart || '');
          setActualEnd(s.actualEnd || '');
          setPlannedGoLive(s.plannedGoLive || '');
          setRepository(s.repository || 'flowtrack-web');
          setMainBranch(s.mainBranch || 'main');
          setGitBranch(s.gitBranch || s.storyBranch || '');
          setAzureDevOpsId(s.azureDevOpsId || '');
          setStoryPoints(s.storyPoints || 5);
          setOriginalEstimateHours(s.originalEstimateHours || 40);
          setSprint(s.sprint || 'Sprint 2026.10-A');
          setTags((s.tags || []).join(', '));
        }
      })
      .catch(console.error)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || title.length < 3) {
      alert('Please enter a valid story title.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        businessObjective: businessObjective.trim(),
        status,
        hierarchyLevel,
        stageName: stageName.trim() || undefined,
        assignedTo: 'person-1',
        assignedToName: assignedToName.trim() || 'Abhishek Garg',
        developedBy: assignedToName.trim() || 'Abhishek Garg',
        plannedStart,
        plannedEnd,
        plannedGoLive: plannedGoLive || undefined,
        actualStart: actualStart || undefined,
        actualEnd: actualEnd || undefined,
        repository,
        mainBranch,
        gitBranch: gitBranch.trim(),
        storyBranch: gitBranch.trim(),
        azureDevOpsId: azureDevOpsId.trim() || undefined,
        storyPoints,
        originalEstimateHours,
        sprint,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      };

      const res = await fetch(`/api/stories/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.success) {
        router.push(`/stories/${id}`);
        router.refresh();
      } else {
        alert(json.error?.message || 'Failed to update user story');
      }
    } catch (err) {
      console.error(err);
      alert('An unexpected error occurred while updating the story.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/stories/${id}`, { method: 'DELETE' });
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
      <div className="py-20 text-center text-xs text-secondary-color">
        <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin mx-auto mb-2" />
        <p>Loading User Story editor...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Breadcrumb & Title */}
      <div className="flex items-center justify-between">
        <Link
          href={`/stories/${id}`}
          className="flex items-center gap-1.5 text-xs text-secondary-color hover:text-primary-color transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Story Deliverable</span>
        </Link>
        <span className="text-xs font-mono text-brand font-bold">{storyIdStr}</span>
      </div>

      <div className="rounded-2xl border border-subtle bg-surface p-6 shadow-sm space-y-6">
        <div className="flex items-start justify-between pb-4 border-b border-subtle">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
              <Layers className="w-4 h-4" />
              <span>Modify Deliverable Metadata</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-primary-color">
              Edit User Story ({storyIdStr})
            </h1>
            <p className="text-xs text-secondary-color">
              Configure story hierarchy, single feature Git branch, developed by, and Azure DevOps schedule.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-subtle text-xs text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Hierarchy Level and Stage Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-xl bg-surface-subtle border border-subtle">
            <div>
              <label className="block text-xs font-semibold text-secondary-color mb-1">
                Hierarchy Level
              </label>
              <select
                value={hierarchyLevel}
                onChange={(e) => setHierarchyLevel(e.target.value as any)}
                className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-medium"
              >
                <option value="PARENT">Parent Story (Root Feature)</option>
                <option value="CHILD">Child Story (Stage Deliverable)</option>
                <option value="SUB_CHILD">Sub-Child Story (Sub-Stage)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-secondary-color mb-1">
                Stage Name (for Child stories)
              </label>
              <input
                type="text"
                value={stageName}
                onChange={(e) => setStageName(e.target.value)}
                placeholder="e.g. Development, Code Review, QA Testing"
                className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand"
              />
            </div>
          </div>

          {/* Title and Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-secondary-color mb-1.5">
                Story Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-secondary-color mb-1.5">
                Lifecycle Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as StoryStatus)}
                className="w-full h-10 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-medium"
              >
                <option value="NOT_STARTED">Not Started</option>
                <option value="READY">Ready</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="WAITING">On Hold / Waiting</option>
                <option value="BLOCKED">Blocked</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
          </div>

          {/* Description & Objective */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-secondary-color mb-1.5">
                Description / Technical Scope
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-secondary-color mb-1.5">
                Business Objective / User Value
              </label>
              <textarea
                rows={3}
                value={businessObjective}
                onChange={(e) => setBusinessObjective(e.target.value)}
                className="w-full p-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
              />
            </div>
          </div>

          {/* SINGLE GIT BRANCH */}
          <div className="p-4 rounded-xl border border-subtle bg-surface-subtle space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-primary-color">
              <GitBranch className="w-4 h-4 text-brand" />
              <span>Single Git Work Branch</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-secondary-color mb-1">
                  Feature Work Branch Name *
                </label>
                <input
                  type="text"
                  required
                  value={gitBranch}
                  onChange={(e) => setGitBranch(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-secondary-color mb-1">
                  Repository
                </label>
                <input
                  type="text"
                  value={repository}
                  onChange={(e) => setRepository(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-mono"
                />
              </div>
            </div>
          </div>

          {/* DEVELOPER & AZURE DEVOPS SCHEDULING */}
          <div className="p-4 rounded-xl border border-subtle bg-surface space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-primary-color">
              <User className="w-4 h-4 text-brand" />
              <span>Developed By / Assigned To & Azure DevOps Scheduling</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-secondary-color mb-1">
                  Developed By / Assigned To *
                </label>
                <input
                  type="text"
                  required
                  value={assignedToName}
                  onChange={(e) => setAssignedToName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-secondary-color mb-1">
                  Azure DevOps Work Item ID
                </label>
                <input
                  type="text"
                  value={azureDevOpsId}
                  onChange={(e) => setAzureDevOpsId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-secondary-color mb-1">
                  Sprint / Iteration Path
                </label>
                <input
                  type="text"
                  value={sprint}
                  onChange={(e) => setSprint(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>
            </div>

            {/* Planned Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-subtle">
              <div>
                <label className="block text-[11px] font-semibold text-secondary-color mb-1">
                  Planned Start Date *
                </label>
                <input
                  type="date"
                  required
                  value={plannedStart}
                  onChange={(e) => setPlannedStart(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-secondary-color mb-1">
                  Planned End Date *
                </label>
                <input
                  type="date"
                  required
                  value={plannedEnd}
                  onChange={(e) => setPlannedEnd(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>
            </div>

            {/* Actual Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-secondary-color mb-1">
                  Actual Start Date
                </label>
                <input
                  type="date"
                  value={actualStart}
                  onChange={(e) => setActualStart(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-secondary-color mb-1">
                  Actual End Date
                </label>
                <input
                  type="date"
                  value={actualEnd}
                  onChange={(e) => setActualEnd(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>
            </div>

            {/* Story Points & Estimate */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-secondary-color mb-1">
                  Story Points
                </label>
                <input
                  type="number"
                  min="1"
                  max="55"
                  value={storyPoints}
                  onChange={(e) => setStoryPoints(parseInt(e.target.value, 10) || 5)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-secondary-color mb-1">
                  Original Estimate (Hours)
                </label>
                <input
                  type="number"
                  min="1"
                  max="400"
                  value={originalEstimateHours}
                  onChange={(e) => setOriginalEstimateHours(parseInt(e.target.value, 10) || 40)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-subtle">
            <Link
              href={`/stories/${id}`}
              className="px-4 py-2 rounded-lg border border-subtle text-secondary-color hover:text-primary-color text-xs font-medium transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 rounded-lg bg-brand text-white text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 shadow-xs cursor-pointer"
            >
              {submitting ? 'Saving Changes...' : 'Save User Story'}
            </button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete User Story"
        message={`Are you sure you want to permanently delete "${storyIdStr}: ${title}"? This cannot be undone.`}
        confirmLabel="Delete Story"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
}
