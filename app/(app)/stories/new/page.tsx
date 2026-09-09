'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { UserStory } from '@/types';
import { Layers, ArrowLeft, GitBranch, Calendar, User, Sparkles, Network } from 'lucide-react';

const STANDARD_STAGES = [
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
];

export default function CreateStoryPage() {
  const router = useRouter();
  const [existingStories, setExistingStories] = useState<UserStory[]>([]);
  const [loadingStories, setLoadingStories] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Hierarchy Mode: PARENT vs CHILD
  const [creationMode, setCreationMode] = useState<'PARENT' | 'CHILD'>('PARENT');
  const [selectedParentId, setSelectedParentId] = useState('');
  const [selectedStageName, setSelectedStageName] = useState('Development');

  // Form states (Zero functional team, zero module, zero priority)
  const [title, setTitle] = useState('Create the signup form');
  const [description, setDescription] = useState('');
  const [businessObjective, setBusinessObjective] = useState('');
  const [assignedToName, setAssignedToName] = useState('Abhishek Garg');
  const [plannedStart, setPlannedStart] = useState('2026-10-15');
  const [plannedEnd, setPlannedEnd] = useState('2026-10-29');
  const [actualStart, setActualStart] = useState('');
  const [actualEnd, setActualEnd] = useState('');
  const [plannedGoLive, setPlannedGoLive] = useState('2026-11-05');

  // Single Git branch for story/feature
  const [gitBranch, setGitBranch] = useState('feature/us-1040-create-signup-form');
  const [repository, setRepository] = useState('flowtrack-web');
  const [mainBranch, setMainBranch] = useState('main');

  // Azure DevOps Work Item fields
  const [azureDevOpsId, setAzureDevOpsId] = useState('AB#1040');
  const [storyPoints, setStoryPoints] = useState(5);
  const [originalEstimateHours, setOriginalEstimateHours] = useState(40);
  const [sprint, setSprint] = useState('Sprint 2026.10-A');
  const [tags, setTags] = useState('Core, UserStory');

  const applyChildConfiguration = (parentId: string, stage: string, list = existingStories) => {
    const parent = list.find((s) => s.id === parentId);
    if (parent) {
      const rootTitle = parent.rootParentTitle || parent.title;
      setTitle(`${stage} _ ${rootTitle}`);
      const parentBranch = parent.gitBranch || parent.storyBranch || `feature/${parent.storyId.toLowerCase()}`;
      setGitBranch(parentBranch);
      setRepository(parent.repository || 'flowtrack-web');
      setPlannedStart(parent.plannedStart);
      setPlannedEnd(parent.plannedEnd);
      const baseNum = parseInt(parent.storyId.replace(/\D/g, '') || '1040', 10);
      setAzureDevOpsId(`AB#${baseNum + 1}`);
    }
  };

  useEffect(() => {
    fetch('/api/stories')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data.length > 0) {
          setExistingStories(data.data);
          const firstParent = data.data.find((s: UserStory) => !s.parentId || s.hierarchyLevel === 'PARENT') || data.data[0];
          if (firstParent) {
            setSelectedParentId(firstParent.id);
          }
        }
      })
      .catch(console.error)
      .finally(() => setLoadingStories(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || title.length < 3) {
      alert('Please enter a valid story title with at least 3 characters.');
      return;
    }

    setSubmitting(true);
    const parent = creationMode === 'CHILD' ? existingStories.find((s) => s.id === selectedParentId) : undefined;
    const rootParentId = parent ? (parent.rootParentId || parent.id) : undefined;
    const rootParentTitle = parent ? (parent.rootParentTitle || parent.title) : title.trim();

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        businessObjective: businessObjective.trim(),
        hierarchyLevel: creationMode === 'CHILD' ? (parent?.hierarchyLevel === 'CHILD' ? 'SUB_CHILD' : 'CHILD') : 'PARENT',
        parentId: parent ? parent.id : undefined,
        parentStoryNumber: parent ? parent.storyId : undefined,
        rootParentId,
        rootParentTitle,
        stageName: creationMode === 'CHILD' ? selectedStageName : undefined,
        // Single Git Branch for Story (inherited for child)
        gitBranch: gitBranch.trim(),
        storyBranch: gitBranch.trim(),
        repository,
        mainBranch,
        // Developer / Assigned To
        assignedTo: 'person-1',
        assignedToName: assignedToName.trim() || 'Abhishek Garg',
        developedBy: assignedToName.trim() || 'Abhishek Garg',
        // Azure DevOps Dates
        plannedStart,
        plannedEnd,
        plannedGoLive: creationMode === 'PARENT' ? plannedGoLive : undefined,
        actualStart: actualStart || undefined,
        actualEnd: actualEnd || undefined,
        // Azure DevOps Fields
        azureDevOpsId: azureDevOpsId.trim() || undefined,
        storyPoints,
        originalEstimateHours,
        sprint,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        status: 'NOT_STARTED',
      };

      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.success) {
        router.push(`/stories/${json.data.id}`);
        router.refresh();
      } else {
        alert(json.error?.message || 'Failed to create story');
      }
    } catch (err) {
      console.error(err);
      alert('An unexpected error occurred while creating the story.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Breadcrumb & Title */}
      <div className="flex items-center justify-between">
        <Link
          href="/stories"
          className="flex items-center gap-1.5 text-xs text-secondary-color hover:text-primary-color transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Stories Backlog</span>
        </Link>
        <span className="text-xs font-mono text-muted-color">Delivery Pipeline Provisioning</span>
      </div>

      <div className="rounded-2xl border border-subtle bg-surface p-6 shadow-sm space-y-6">
        <div className="pb-4 border-b border-subtle">
          <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
            <Layers className="w-4 h-4" />
            <span>Story Provisioning</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Create User Story
          </h1>
          <p className="text-xs text-secondary-color mt-1">
            Create a top-level parent feature or an individual child stage story (e.g. <span className="font-mono text-primary-color">StageName _ ParentTitle</span>).
            A single Git branch is shared across the story lifecycle, while stage-specific PRs and Azure DevOps schedules are tracked individually.
          </p>
        </div>

        {/* Mode Selector: Parent vs Child */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-1 rounded-xl bg-surface-subtle border border-subtle">
          <button
            type="button"
            onClick={() => {
              setCreationMode('PARENT');
              setTitle('Create the signup form');
              setGitBranch('feature/us-1040-create-signup-form');
              setAzureDevOpsId('AB#1040');
            }}
            className={`p-3.5 rounded-lg text-left transition-all cursor-pointer ${
              creationMode === 'PARENT'
                ? 'bg-surface shadow-xs border border-brand/30 ring-1 ring-brand/20'
                : 'text-secondary-color hover:text-primary-color'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-xs text-primary-color">
              <Layers className="w-4 h-4 text-brand" />
              <span>Create Parent Story (Root Feature)</span>
            </div>
            <p className="text-[11px] text-secondary-color mt-1">
              Top-level deliverable case (e.g. &ldquo;Create the signup form&rdquo;) that owns the single feature Git branch.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setCreationMode('CHILD');
              applyChildConfiguration(selectedParentId, selectedStageName);
            }}
            className={`p-3.5 rounded-lg text-left transition-all cursor-pointer ${
              creationMode === 'CHILD'
                ? 'bg-surface shadow-xs border border-brand/30 ring-1 ring-brand/20'
                : 'text-secondary-color hover:text-primary-color'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-xs text-primary-color">
              <Network className="w-4 h-4 text-brand" />
              <span>Create Child / Sub-Child Story</span>
            </div>
            <p className="text-[11px] text-secondary-color mt-1">
              Child stage story linked to a parent case (auto-named <span className="font-mono">&lt;Stage&gt; _ &lt;Parent&gt;</span>).
            </p>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* If Child Mode: Select Parent and Stage */}
          {creationMode === 'CHILD' && (
            <div className="p-4 rounded-xl border border-brand/20 bg-brand/5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-secondary-color mb-1.5">
                    Select Parent Story *
                  </label>
                  <select
                    value={selectedParentId}
                    onChange={(e) => {
                      const pId = e.target.value;
                      setSelectedParentId(pId);
                      applyChildConfiguration(pId, selectedStageName);
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-medium"
                  >
                    {existingStories
                      .filter((s) => !s.parentId || s.hierarchyLevel === 'PARENT')
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.storyId}: {p.title}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-secondary-color mb-1.5">
                    Select Stage Name *
                  </label>
                  <select
                    value={selectedStageName}
                    onChange={(e) => {
                      const stg = e.target.value;
                      setSelectedStageName(stg);
                      applyChildConfiguration(selectedParentId, stg);
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-medium"
                  >
                    {STANDARD_STAGES.map((stg) => (
                      <option key={stg} value={stg}>
                        {stg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="text-[11px] text-secondary-color flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand shrink-0" />
                <span>
                  Title automatically formatted as: <strong className="text-primary-color">{title}</strong>
                </span>
              </div>
            </div>
          )}

          {/* Story Title */}
          <div>
            <label className="block text-xs font-medium text-secondary-color mb-1.5">
              Story Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Create the signup form"
              className="w-full h-10 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-medium"
            />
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
                placeholder="Describe acceptance criteria, APIs, or architectural specifications..."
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
                placeholder="What business metric or user flow does this deliverable improve?"
                className="w-full p-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
              />
            </div>
          </div>

          {/* SINGLE GIT BRANCH SECTION */}
          <div className="p-4 rounded-xl border border-subtle bg-surface-subtle space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-primary-color">
                <GitBranch className="w-4 h-4 text-brand" />
                <span>Single Git Branch (Feature Pipeline)</span>
              </div>
              <span className="text-[11px] text-muted-color">
                {creationMode === 'CHILD' ? 'Inherited from parent story' : 'One branch for the feature'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-secondary-color mb-1">
                  Git Work Branch Name *
                </label>
                <input
                  type="text"
                  required
                  value={gitBranch}
                  onChange={(e) => setGitBranch(e.target.value)}
                  placeholder="e.g. feature/us-1040-create-signup-form"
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
                  placeholder="flowtrack-web"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-mono"
                />
              </div>
            </div>

            <p className="text-[11px] text-secondary-color leading-relaxed">
              Note: A single git branch is created for this story feature. Pull requests are created stage-by-stage (e.g. DEV PR, UAT PR, Staging PR) from this common branch.
            </p>
          </div>

          {/* DEVELOPED BY / ASSIGNED TO & AZURE DEVOPS FIELDS */}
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
                  placeholder="e.g. Abhishek Garg"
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
                  placeholder="e.g. AB#1040"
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
                  placeholder="Sprint 2026.10-A"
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
                  Actual Start Date (Optional)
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
                  Actual End Date (Optional)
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
              href="/stories"
              className="px-4 py-2 rounded-lg border border-subtle text-secondary-color hover:text-primary-color text-xs font-medium transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 rounded-lg bg-brand text-white text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 shadow-xs cursor-pointer"
            >
              {submitting ? 'Creating Story...' : creationMode === 'CHILD' ? 'Create Child Story' : 'Create Parent Story'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
