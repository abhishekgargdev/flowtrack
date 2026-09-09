'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { UserStory, StoryStatus } from '@/types';
import { StatusBadge, HealthBadge } from '@/components/shared/badges';
import { TableSkeleton } from '@/components/shared/skeletons';
import { StoriesKanban } from '@/components/stories/stories-kanban';
import { Pagination } from '@/components/shared/pagination';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
  Layers,
  Plus,
  Search,
  LayoutGrid,
  List,
  Columns3,
  GitBranch,
  Calendar,
  ChevronRight,
  ChevronDown,
  Edit2,
  Trash2,
  Copy,
  Check,
  Milestone,
  GitPullRequest,
  User,
  ExternalLink,
  FileText,
  CornerDownRight,
  Network,
  X,
} from 'lucide-react';

const STANDARD_STAGES = [
  'Partner Discussion',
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

export default function StoriesPage() {
  const [stories, setStories] = useState<UserStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'TREE' | 'TABLE' | 'CARDS' | 'KANBAN'>('TREE');
  const [deleteTargetStory, setDeleteTargetStory] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filters (Zero Team, Zero Module, Zero Priority)
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [hierarchyFilter, setHierarchyFilter] = useState<'ALL' | 'PARENT' | 'CHILDREN'>('ALL');

  // Expanded Parent Tree State
  const [expandedParents, setExpandedParents] = useState<Record<string, boolean>>({});

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Quick Add Child Story Modal State
  const [addChildModalParent, setAddChildModalParent] = useState<UserStory | null>(null);
  const [childStageName, setChildStageName] = useState('Development');
  const [childCustomTitle, setChildCustomTitle] = useState('');
  const [childAssignedToName, setChildAssignedToName] = useState('Abhishek Garg');
  const [childPlannedStart, setChildPlannedStart] = useState('');
  const [childPlannedEnd, setChildPlannedEnd] = useState('');
  const [childActualStart, setChildActualStart] = useState('');
  const [childActualEnd, setChildActualEnd] = useState('');
  const [childAdoId, setChildAdoId] = useState('');
  const [creatingChild, setCreatingChild] = useState(false);

  useEffect(() => {
    fetch('/api/stories')
      .then((r) => r.json())
      .then((storyRes) => {
        if (storyRes.success) {
          setStories(storyRes.data);
          // Auto-expand all parent stories by default
          const exp: Record<string, boolean> = {};
          storyRes.data.forEach((s: UserStory) => {
            if (s.hierarchyLevel === 'PARENT' || !s.parentId) {
              exp[s.id] = true;
            }
          });
          setExpandedParents(exp);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const copyToClipboard = (text: string, id: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleExpand = (storyId: string) => {
    setExpandedParents((prev) => ({ ...prev, [storyId]: !prev[storyId] }));
  };

  // Open Add Child Modal for a story
  const openAddChildModal = (parentStory: UserStory) => {
    setAddChildModalParent(parentStory);
    const initialStage = 'Development';
    setChildStageName(initialStage);
    const parentRootTitle = parentStory.rootParentTitle || parentStory.title;
    setChildCustomTitle(`${initialStage} _ ${parentRootTitle}`);
    setChildAssignedToName(parentStory.assignedToName || 'Abhishek Garg');
    setChildPlannedStart(parentStory.plannedStart || new Date().toISOString().split('T')[0]);
    setChildPlannedEnd(parentStory.plannedEnd || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);
    setChildActualStart('');
    setChildActualEnd('');
    const baseNum = parseInt(parentStory.storyId.replace(/\D/g, '') || '1040', 10);
    setChildAdoId(`AB#${baseNum + Math.floor(Math.random() * 50) + 1}`);
  };

  const handleStageSelectChange = (newStage: string) => {
    setChildStageName(newStage);
    if (addChildModalParent) {
      const parentRootTitle = addChildModalParent.rootParentTitle || addChildModalParent.title;
      setChildCustomTitle(`${newStage} _ ${parentRootTitle}`);
    }
  };

  const handleCreateChildStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addChildModalParent || !childCustomTitle.trim()) return;

    setCreatingChild(true);
    try {
      const isSubChild = addChildModalParent.hierarchyLevel === 'CHILD';
      const rootParentId = addChildModalParent.rootParentId || addChildModalParent.id;
      const rootParentTitle = addChildModalParent.rootParentTitle || addChildModalParent.title;
      // Single Git Branch inherited from parent
      const gitBranch = addChildModalParent.gitBranch || addChildModalParent.storyBranch;

      const payload = {
        title: childCustomTitle.trim(),
        description: `Child delivery story under ${childStageName} for common case: ${rootParentTitle}.`,
        hierarchyLevel: isSubChild ? 'SUB_CHILD' : 'CHILD',
        parentId: addChildModalParent.id,
        parentStoryNumber: addChildModalParent.storyId,
        rootParentId,
        rootParentTitle,
        stageName: childStageName,
        gitBranch,
        storyBranch: gitBranch,
        repository: addChildModalParent.repository || 'flowtrack-web',
        assignedTo: 'person-1',
        assignedToName: childAssignedToName.trim() || 'Abhishek Garg',
        developedBy: childAssignedToName.trim() || 'Abhishek Garg',
        plannedStart: childPlannedStart,
        plannedEnd: childPlannedEnd,
        actualStart: childActualStart || undefined,
        actualEnd: childActualEnd || undefined,
        azureDevOpsId: childAdoId.trim() || undefined,
        status: 'NOT_STARTED' as StoryStatus,
      };

      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.success) {
        setStories((prev) => [json.data, ...prev]);
        setExpandedParents((prev) => ({ ...prev, [addChildModalParent.id]: true }));
        setAddChildModalParent(null);
      } else {
        alert(json.error?.message || 'Failed to create child story');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while creating child story');
    } finally {
      setCreatingChild(false);
    }
  };

  // Filtered Stories
  const filteredStories = useMemo(() => {
    return stories.filter((s) => {
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (hierarchyFilter === 'PARENT' && s.hierarchyLevel && s.hierarchyLevel !== 'PARENT' && s.parentId) return false;
      if (hierarchyFilter === 'CHILDREN' && (!s.parentId && s.hierarchyLevel === 'PARENT')) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          s.storyId.toLowerCase().includes(q) ||
          s.title.toLowerCase().includes(q) ||
          (s.rootParentTitle && s.rootParentTitle.toLowerCase().includes(q)) ||
          (s.stageName && s.stageName.toLowerCase().includes(q)) ||
          (s.assignedToName && s.assignedToName.toLowerCase().includes(q)) ||
          (s.developedBy && s.developedBy.toLowerCase().includes(q)) ||
          (s.gitBranch && s.gitBranch.toLowerCase().includes(q)) ||
          (s.azureDevOpsId && s.azureDevOpsId.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [stories, search, statusFilter, hierarchyFilter]);

  // Grouped Tree Hierarchy: Parent Stories -> Children -> Sub-children
  const treeGroups = useMemo(() => {
    const parentList: UserStory[] = [];
    const childrenMap: Record<string, UserStory[]> = {};

    // Group stories by parent
    stories.forEach((s) => {
      if (!s.parentId || s.hierarchyLevel === 'PARENT') {
        parentList.push(s);
      } else {
        const pId = s.parentId;
        if (!childrenMap[pId]) childrenMap[pId] = [];
        childrenMap[pId].push(s);
      }
    });

    return { parentList, childrenMap };
  }, [stories]);

  const totalPages = Math.max(1, Math.ceil(filteredStories.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedStories = filteredStories.slice((safeCurrentPage - 1) * pageSize, safeCurrentPage * pageSize);

  const handleKanbanStatusChange = (storyId: string, newStatus: StoryStatus) => {
    setStories((prev) =>
      prev.map((s) => (s.id === storyId ? { ...s, status: newStatus } : s))
    );
  };

  const confirmDeleteStory = async () => {
    if (!deleteTargetStory) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/stories/${deleteTargetStory.id}`, { method: 'DELETE' });
      if (res.ok) {
        setStories((prev) => prev.filter((s) => s.id !== deleteTargetStory.id));
        setDeleteTargetStory(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Control Deck */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
            <Layers className="w-4 h-4" />
            <span>Story Hierarchy & Delivery Pipeline</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            User Stories (US)
          </h1>
          <p className="text-xs text-secondary-color">
            Parent feature stories with nested child and sub-child stages (e.g. <span className="font-mono text-primary-color">StageName _ ParentTitle</span>),
            unified git branches, stage-specific PRs, and Azure DevOps schedules.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* View mode toggle */}
          <div className="flex items-center p-1 rounded-lg bg-surface-subtle border border-subtle">
            <button
              onClick={() => setViewMode('TREE')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'TREE' ? 'bg-surface text-brand shadow-xs' : 'text-secondary-color hover:text-primary-color'
              }`}
              title="Hierarchical Family Tree view"
            >
              <Network className="w-3.5 h-3.5" />
              <span>Family Tree</span>
            </button>
            <button
              onClick={() => setViewMode('TABLE')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'TABLE' ? 'bg-surface text-brand shadow-xs' : 'text-secondary-color hover:text-primary-color'
              }`}
              title="Table view"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('CARDS')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'CARDS' ? 'bg-surface text-brand shadow-xs' : 'text-secondary-color hover:text-primary-color'
              }`}
              title="Grid Cards view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('KANBAN')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'KANBAN' ? 'bg-surface text-brand shadow-xs' : 'text-secondary-color hover:text-primary-color'
              }`}
              title="Kanban Board view"
            >
              <Columns3 className="w-4 h-4" />
            </button>
          </div>

          <Link
            href="/stories/new"
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand text-white text-xs font-semibold hover:opacity-90 transition-opacity shadow-xs"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create Story</span>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar - Zero functional team, zero module, zero priority */}
      <div className="p-4 rounded-xl border border-subtle bg-surface space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Search */}
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-muted-color absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by ID, title, developer, branch, ADO ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-8 pl-9 pr-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
            />
          </div>

          {/* Hierarchy Filter */}
          <div>
            <select
              value={hierarchyFilter}
              onChange={(e) => {
                setHierarchyFilter(e.target.value as any);
                setCurrentPage(1);
              }}
              className="w-full h-8 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
            >
              <option value="ALL">All Hierarchy Levels</option>
              <option value="PARENT">Parent Stories Only (Root Features)</option>
              <option value="CHILDREN">Child & Sub-Child Stories Only</option>
            </select>
          </div>

          {/* Status filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-8 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
            >
              <option value="ALL">All Statuses</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="WAITING">Waiting</option>
              <option value="BLOCKED">Blocked</option>
              <option value="COMPLETED">Completed</option>
              <option value="READY">Ready</option>
              <option value="NOT_STARTED">Not Started</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content Rendering */}
      {loading ? (
        <TableSkeleton rows={8} />
      ) : filteredStories.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-subtle bg-surface p-6 space-y-3">
          <Layers className="w-10 h-10 text-muted-color mx-auto" />
          <h3 className="text-base font-semibold text-primary-color">No user stories found</h3>
          <p className="text-xs text-secondary-color max-w-sm mx-auto">
            Try adjusting your search criteria or create a new user story to initiate delivery tracking.
          </p>
          <Link
            href="/stories/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand text-white text-xs font-medium"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Create Story</span>
          </Link>
        </div>
      ) : viewMode === 'TREE' ? (
        /* HIERARCHICAL FAMILY TREE VIEW */
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-surface-subtle border border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-secondary-color">
              <Network className="w-4 h-4 text-brand shrink-0" />
              <span>
                <strong>Family Tree Structure:</strong> One parent story with connected child stages and sub-child stories. All share a single Git branch while maintaining distinct Story IDs and Azure DevOps schedules.
              </span>
            </div>
            <button
              onClick={() => {
                const allExpanded = Object.keys(expandedParents).length > 0 && Object.values(expandedParents).every(Boolean);
                const nextState: Record<string, boolean> = {};
                treeGroups.parentList.forEach((p) => {
                  nextState[p.id] = !allExpanded;
                });
                setExpandedParents(nextState);
              }}
              className="text-brand hover:underline font-medium shrink-0 cursor-pointer text-xs"
            >
              Toggle All
            </button>
          </div>

          <div className="space-y-4">
            {treeGroups.parentList
              .filter((p) => {
                if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
                if (search.trim()) {
                  const q = search.toLowerCase();
                  const pMatch = p.storyId.toLowerCase().includes(q) || p.title.toLowerCase().includes(q);
                  const children = treeGroups.childrenMap[p.id] || [];
                  const childMatch = children.some(
                    (c) =>
                      c.storyId.toLowerCase().includes(q) ||
                      c.title.toLowerCase().includes(q) ||
                      (c.stageName && c.stageName.toLowerCase().includes(q)) ||
                      (c.assignedToName && c.assignedToName.toLowerCase().includes(q))
                  );
                  return pMatch || childMatch;
                }
                return true;
              })
              .map((parent) => {
                const children = treeGroups.childrenMap[parent.id] || [];
                const isExpanded = !!expandedParents[parent.id];
                const branchName = parent.gitBranch || parent.storyBranch || `feature/${parent.storyId.toLowerCase()}`;

                return (
                  <div key={parent.id} className="rounded-2xl border border-subtle bg-surface shadow-xs overflow-hidden">
                    {/* Parent Story Banner */}
                    <div className="p-4 sm:p-5 bg-surface hover:bg-surface-subtle/50 transition-colors border-b border-subtle">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <button
                            onClick={() => toggleExpand(parent.id)}
                            className="p-1 rounded-lg hover:bg-surface-subtle text-secondary-color hover:text-primary-color transition-colors mt-0.5 cursor-pointer"
                            title={isExpanded ? 'Collapse Child Stories' : 'Expand Child Stories'}
                          >
                            {isExpanded ? <ChevronDown className="w-4 h-4 text-brand" /> : <ChevronRight className="w-4 h-4" />}
                          </button>

                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/stories/${parent.id}`}
                                className="font-mono font-bold text-sm text-brand hover:underline"
                              >
                                {parent.storyId}
                              </Link>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-brand/10 text-brand border border-brand/20">
                                Parent Story (Feature Root)
                              </span>
                              <StatusBadge status={parent.status} />
                              <HealthBadge health={parent.health} delayDays={parent.delayDays} />
                              {parent.azureDevOpsId && (
                                <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                                  {parent.azureDevOpsId}
                                </span>
                              )}
                            </div>

                            <Link href={`/stories/${parent.id}`} className="block">
                              <h3 className="text-base font-bold text-primary-color hover:text-brand transition-colors">
                                {parent.title}
                              </h3>
                            </Link>

                            <p className="text-xs text-secondary-color line-clamp-1 max-w-2xl">
                              {parent.businessObjective || parent.description}
                            </p>
                          </div>
                        </div>

                        {/* Metadata & Actions */}
                        <div className="flex flex-wrap items-center gap-2 self-start md:self-center shrink-0">
                          {/* Single Git Branch Pill */}
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-subtle border border-subtle font-mono text-xs text-primary-color">
                            <GitBranch className="w-3.5 h-3.5 text-brand shrink-0" />
                            <span className="truncate max-w-[140px]" title={branchName}>
                              {branchName}
                            </span>
                            <button
                              onClick={() => copyToClipboard(`git checkout ${branchName}`, `p-branch-${parent.id}`)}
                              className="p-0.5 text-secondary-color hover:text-primary-color"
                              title="Copy checkout command"
                            >
                              {copiedId === `p-branch-${parent.id}` ? (
                                <Check className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>

                          {/* Add Child Story Button */}
                          <button
                            onClick={() => openAddChildModal(parent)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
                            title="Add Child Story (e.g. Development _ Title, QA _ Title)"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Child Story</span>
                          </button>

                          <Link
                            href={`/stories/${parent.id}/ladder`}
                            className="px-2.5 py-1.5 rounded-lg bg-surface-subtle hover:bg-surface-elevated border border-subtle text-primary-color text-xs font-medium transition-colors"
                          >
                            Ladder
                          </Link>

                          <Link
                            href={`/stories/${parent.id}/edit`}
                            className="p-1.5 rounded-lg hover:bg-surface-subtle text-secondary-color hover:text-primary-color transition-colors"
                            title="Edit Parent Story"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-brand" />
                          </Link>
                        </div>
                      </div>

                      {/* Parent DevOps Info Strip */}
                      <div className="mt-3 pt-3 border-t border-subtle grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-secondary-color">
                        <div>
                          <span className="text-muted-color text-[11px] block">Developed By / Assigned To</span>
                          <span className="font-semibold text-primary-color">
                            {parent.assignedToName || parent.primaryOwnerName || 'Abhishek Garg'}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-color text-[11px] block">Planned Timeline</span>
                          <span className="font-mono text-primary-color">
                            {parent.plannedStart} → {parent.plannedEnd}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-color text-[11px] block">Actual Dates</span>
                          <span className="font-mono">
                            {parent.actualStart ? (
                              <span className="text-emerald-400">{parent.actualStart} → {parent.actualEnd || 'In flight'}</span>
                            ) : (
                              <span className="text-muted-color">Pending start</span>
                            )}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-color text-[11px] block">Children Count</span>
                          <span className="font-mono font-bold text-brand">
                            {children.length} Child Stages
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Children List */}
                    {isExpanded && (
                      <div className="p-4 sm:p-5 bg-surface-subtle/30 space-y-3">
                        {children.length === 0 ? (
                          <div className="p-4 rounded-xl border border-dashed border-subtle text-center text-xs text-muted-color">
                            <p>No child stories created yet for this feature.</p>
                            <button
                              onClick={() => openAddChildModal(parent)}
                              className="mt-2 text-brand hover:underline font-semibold cursor-pointer"
                            >
                              + Create Child Story (e.g. Development _ {parent.title})
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            {children.map((child) => {
                              const subChildren = treeGroups.childrenMap[child.id] || [];

                              return (
                                <div key={child.id} className="space-y-2">
                                  {/* Child Story Card */}
                                  <div className="p-3.5 rounded-xl border border-subtle bg-surface hover:border-brand/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 group">
                                    <div className="flex items-start gap-2.5 min-w-0">
                                      <CornerDownRight className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                                      <div className="space-y-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <Link
                                            href={`/stories/${child.id}`}
                                            className="font-mono font-bold text-xs text-brand hover:underline"
                                          >
                                            {child.storyId}
                                          </Link>
                                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-surface-subtle text-primary-color border border-subtle">
                                            Stage: {child.stageName || 'Development'}
                                          </span>
                                          <StatusBadge status={child.status} />
                                          {child.azureDevOpsId && (
                                            <span className="font-mono text-[11px] text-blue-400 font-semibold">
                                              {child.azureDevOpsId}
                                            </span>
                                          )}
                                        </div>

                                        <Link href={`/stories/${child.id}`} className="block">
                                          <h4 className="text-sm font-semibold text-primary-color group-hover:text-brand transition-colors">
                                            {child.title}
                                          </h4>
                                        </Link>

                                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-color">
                                          <span>
                                            Assigned: <strong className="text-secondary-color">{child.assignedToName || child.developedBy || 'Abhishek Garg'}</strong>
                                          </span>
                                          <span>·</span>
                                          <span className="font-mono">
                                            Plan: {child.plannedStart} → {child.plannedEnd}
                                          </span>
                                          {child.actualStart && (
                                            <>
                                              <span>·</span>
                                              <span className="font-mono text-emerald-400">
                                                Actual: {child.actualStart} → {child.actualEnd || 'In flight'}
                                              </span>
                                            </>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Child Actions */}
                                    <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                                      <button
                                        onClick={() => openAddChildModal(child)}
                                        className="px-2 py-1 rounded-md text-[11px] bg-surface-subtle hover:bg-surface-elevated text-secondary-color hover:text-primary-color border border-subtle cursor-pointer"
                                        title="Add Sub-Child Story (e.g. Code Review _ ...)"
                                      >
                                        + Sub-Child
                                      </button>
                                      <Link
                                        href={`/stories/${child.id}`}
                                        className="text-xs text-brand hover:underline font-medium"
                                      >
                                        View Details
                                      </Link>
                                      <Link
                                        href={`/stories/${child.id}/edit`}
                                        className="p-1 rounded text-secondary-color hover:text-primary-color"
                                      >
                                        <Edit2 className="w-3.5 h-3.5" />
                                      </Link>
                                    </div>
                                  </div>

                                  {/* Sub-children indented */}
                                  {subChildren.length > 0 && (
                                    <div className="pl-6 sm:pl-8 space-y-2 border-l-2 border-brand/20 ml-3">
                                      {subChildren.map((sub) => (
                                        <div
                                          key={sub.id}
                                          className="p-3 rounded-xl border border-subtle bg-surface/80 hover:border-brand/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                        >
                                          <div className="space-y-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                              <Link
                                                href={`/stories/${sub.id}`}
                                                className="font-mono font-bold text-xs text-brand hover:underline"
                                              >
                                                {sub.storyId}
                                              </Link>
                                              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-surface-subtle text-secondary-color border border-subtle">
                                                Sub-Child ({sub.stageName || 'Sub-Stage'})
                                              </span>
                                              <StatusBadge status={sub.status} />
                                              {sub.azureDevOpsId && (
                                                <span className="font-mono text-[11px] text-blue-400">
                                                  {sub.azureDevOpsId}
                                                </span>
                                              )}
                                            </div>

                                            <Link href={`/stories/${sub.id}`} className="block">
                                              <h5 className="text-xs font-semibold text-primary-color hover:text-brand transition-colors">
                                                {sub.title}
                                              </h5>
                                            </Link>

                                            <div className="text-[11px] text-muted-color flex items-center gap-2 font-mono">
                                              <span>Developer: {sub.assignedToName || sub.developedBy || 'Sarah Chen'}</span>
                                              <span>·</span>
                                              <span>{sub.plannedStart} → {sub.plannedEnd}</span>
                                            </div>
                                          </div>

                                          <div className="flex items-center gap-2 shrink-0">
                                            <Link
                                              href={`/stories/${sub.id}`}
                                              className="text-[11px] text-brand hover:underline font-medium"
                                            >
                                              Open
                                            </Link>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      ) : viewMode === 'KANBAN' ? (
        <StoriesKanban stories={filteredStories} onStatusChange={handleKanbanStatusChange} />
      ) : viewMode === 'TABLE' ? (
        /* TABLE VIEW - CLEAN WITHOUT TEAM/MODULE/PRIORITY */
        <div className="space-y-4">
          <div className="rounded-xl border border-subtle bg-surface overflow-x-auto shadow-xs">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-surface-subtle border-b border-subtle text-muted-color font-medium">
                <tr>
                  <th className="py-3 px-4">Story ID</th>
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4">Title & Common Case</th>
                  <th className="py-3 px-4">Single Git Branch</th>
                  <th className="py-3 px-4">Developed By / Assigned To</th>
                  <th className="py-3 px-4">Planned Dates</th>
                  <th className="py-3 px-4">Actual Dates</th>
                  <th className="py-3 px-4">Azure DevOps</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle">
                {paginatedStories.map((story) => {
                  const branchName = story.gitBranch || story.storyBranch || `feature/${story.storyId.toLowerCase()}`;
                  const isParent = !story.parentId || story.hierarchyLevel === 'PARENT';
                  const isSubChild = story.hierarchyLevel === 'SUB_CHILD';

                  return (
                    <tr key={story.id} className="hover:bg-surface-subtle transition-colors group">
                      <td className="py-3.5 px-4 font-mono font-bold text-brand">
                        <Link href={`/stories/${story.id}`} className="hover:underline">
                          {story.storyId}
                        </Link>
                      </td>

                      <td className="py-3.5 px-4">
                        {isParent ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand/10 text-brand border border-brand/20">
                            PARENT
                          </span>
                        ) : isSubChild ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-violet-500/10 text-violet-400 border border-violet-500/20">
                            SUB-CHILD
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            CHILD
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 max-w-sm">
                        <Link
                          href={`/stories/${story.id}`}
                          className="font-semibold text-primary-color group-hover:text-brand transition-colors block truncate"
                        >
                          {story.title}
                        </Link>
                        {story.rootParentTitle && (
                          <div className="text-[11px] text-muted-color truncate">
                            Case: <span className="text-secondary-color">{story.rootParentTitle}</span>
                          </div>
                        )}
                      </td>

                      {/* Single Git Branch Column */}
                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-surface-subtle border border-subtle font-mono text-[11px] text-secondary-color group-hover:border-brand/30">
                          <GitBranch className="w-3.5 h-3.5 text-brand shrink-0" />
                          <span className="truncate max-w-[140px]" title={branchName}>
                            {branchName}
                          </span>
                          <button
                            onClick={() => copyToClipboard(`git checkout ${branchName}`, `branch-${story.id}`)}
                            className="p-0.5 rounded text-secondary-color hover:text-primary-color transition-colors"
                            title={`Copy 'git checkout ${branchName}'`}
                          >
                            {copiedId === `branch-${story.id}` ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Developed By / Assigned To */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-muted-color shrink-0" />
                          <span className="font-medium text-primary-color">
                            {story.assignedToName || story.developedBy || story.primaryOwnerName || 'Abhishek Garg'}
                          </span>
                        </div>
                      </td>

                      {/* Planned Dates */}
                      <td className="py-3.5 px-4 font-mono text-xs">
                        <div className="text-primary-color">{story.plannedStart} → {story.plannedEnd}</div>
                      </td>

                      {/* Actual Dates */}
                      <td className="py-3.5 px-4 font-mono text-xs">
                        {story.actualStart ? (
                          <span className="text-emerald-400">{story.actualStart} → {story.actualEnd || 'In flight'}</span>
                        ) : (
                          <span className="text-muted-color">Pending</span>
                        )}
                      </td>

                      {/* Azure DevOps */}
                      <td className="py-3.5 px-4">
                        {story.azureDevOpsId ? (
                          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                            {story.azureDevOpsId}
                          </span>
                        ) : (
                          <span className="text-muted-color text-xs">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <StatusBadge status={story.status} />
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isParent && (
                            <button
                              onClick={() => openAddChildModal(story)}
                              className="px-2 py-1 rounded-md bg-brand/10 hover:bg-brand/20 border border-brand/30 text-brand font-semibold text-[11px] cursor-pointer"
                              title="Add Child Story"
                            >
                              + Child
                            </button>
                          )}
                          <Link
                            href={`/stories/${story.id}/ladder`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface-subtle hover:bg-surface-elevated border border-subtle text-primary-color font-semibold text-[11px]"
                            title="Open Delivery Ladder"
                          >
                            Ladder
                          </Link>
                          <Link
                            href={`/stories/${story.id}/edit`}
                            className="p-1 rounded text-secondary-color hover:text-primary-color hover:bg-surface-elevated transition-colors"
                            title="Edit User Story"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-brand" />
                          </Link>
                          <button
                            onClick={() => setDeleteTargetStory({ id: story.id, title: `${story.storyId}: ${story.title}` })}
                            className="p-1 rounded text-secondary-color hover:text-rose-400 hover:bg-surface-elevated transition-colors cursor-pointer"
                            title="Delete User Story"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredStories.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[6, 10, 15, 25]}
          />
        </div>
      ) : (
        /* CARDS VIEW - CLEAN WITHOUT TEAM/MODULE/PRIORITY */
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedStories.map((story) => {
              const branchName = story.gitBranch || story.storyBranch || `feature/${story.storyId.toLowerCase()}`;
              const isParent = !story.parentId || story.hierarchyLevel === 'PARENT';

              return (
                <div
                  key={story.id}
                  className="rounded-xl border border-subtle bg-surface p-4 flex flex-col justify-between space-y-4 hover:border-hover hover:bg-surface-subtle transition-all group shadow-xs"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Link href={`/stories/${story.id}`} className="font-mono font-bold text-brand text-xs hover:underline">
                          {story.storyId}
                        </Link>
                        {isParent ? (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-brand/10 text-brand border border-brand/20">
                            PARENT
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            CHILD
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={story.status} />
                        <Link
                          href={`/stories/${story.id}/edit`}
                          className="p-1 rounded text-secondary-color hover:text-primary-color hover:bg-surface-elevated"
                          title="Edit User Story"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-brand" />
                        </Link>
                        <button
                          onClick={() => setDeleteTargetStory({ id: story.id, title: `${story.storyId}: ${story.title}` })}
                          className="p-1 rounded text-secondary-color hover:text-rose-400 hover:bg-surface-elevated cursor-pointer"
                          title="Delete User Story"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <Link href={`/stories/${story.id}`} className="block">
                      <h3 className="text-sm font-semibold text-primary-color group-hover:text-brand transition-colors line-clamp-2">
                        {story.title}
                      </h3>
                    </Link>

                    {/* Single Git Branch Pill in Card */}
                    <div className="flex items-center justify-between gap-1 p-2 rounded-lg bg-surface-subtle border border-subtle">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <GitBranch className="w-3.5 h-3.5 text-brand shrink-0" />
                        <span className="font-mono text-xs text-primary-color truncate" title={branchName}>
                          {branchName}
                        </span>
                      </div>
                      <button
                        onClick={() => copyToClipboard(`git checkout ${branchName}`, `card-${story.id}`)}
                        className="p-1 rounded text-secondary-color hover:text-primary-color hover:bg-surface transition-colors shrink-0"
                        title="Copy checkout command"
                      >
                        {copiedId === `card-${story.id}` ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>

                    <p className="text-xs text-secondary-color line-clamp-2 leading-relaxed">
                      {story.description || story.businessObjective}
                    </p>

                    {/* Developer & ADO Info */}
                    <div className="space-y-1 pt-1 border-t border-subtle text-xs">
                      <div className="flex items-center justify-between text-muted-color">
                        <span>Developed By:</span>
                        <strong className="text-primary-color">{story.assignedToName || story.developedBy || 'Abhishek Garg'}</strong>
                      </div>
                      <div className="flex items-center justify-between text-muted-color font-mono text-[11px]">
                        <span>Schedule:</span>
                        <span>{story.plannedStart} → {story.plannedEnd}</span>
                      </div>
                      {story.azureDevOpsId && (
                        <div className="flex items-center justify-between text-muted-color font-mono text-[11px]">
                          <span>Azure DevOps:</span>
                          <span className="text-blue-400 font-semibold">{story.azureDevOpsId}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-subtle flex items-center justify-between text-xs">
                    <span className="font-mono text-muted-color">{story.progress}% Completed</span>
                    <div className="flex items-center gap-2">
                      {isParent && (
                        <button
                          onClick={() => openAddChildModal(story)}
                          className="text-xs text-brand hover:underline font-semibold cursor-pointer"
                        >
                          + Add Child
                        </button>
                      )}
                      <Link
                        href={`/stories/${story.id}/ladder`}
                        className="px-2.5 py-1 rounded bg-surface-subtle hover:bg-surface-elevated text-primary-color font-medium transition-colors"
                      >
                        Ladder
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredStories.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[6, 9, 12, 18]}
          />
        </div>
      )}

      {/* QUICK ADD CHILD STORY MODAL */}
      {addChildModalParent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface border border-subtle rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div>
                <h3 className="text-base font-bold text-primary-color">
                  Add Child Story
                </h3>
                <p className="text-xs text-secondary-color">
                  Parent: <span className="font-mono text-brand font-semibold">{addChildModalParent.storyId}</span> ({addChildModalParent.title})
                </p>
              </div>
              <button
                onClick={() => setAddChildModalParent(null)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateChildStory} className="space-y-4">
              {/* Select Stage */}
              <div>
                <label className="block text-xs font-semibold text-secondary-color mb-1">
                  Target Stage Name *
                </label>
                <select
                  value={childStageName}
                  onChange={(e) => handleStageSelectChange(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                >
                  {STANDARD_STAGES.map((stg) => (
                    <option key={stg} value={stg}>
                      {stg}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-muted-color mt-1 block">
                  Automatically prefixes child title with <span className="font-mono text-primary-color">StageName _ ParentTitle</span>
                </span>
              </div>

              {/* Title Input */}
              <div>
                <label className="block text-xs font-semibold text-secondary-color mb-1">
                  Child Story Title (Auto-Formatted) *
                </label>
                <input
                  type="text"
                  required
                  value={childCustomTitle}
                  onChange={(e) => setChildCustomTitle(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand font-medium"
                />
              </div>

              {/* Inherited Single Git Branch Banner */}
              <div className="p-3 rounded-lg bg-surface-subtle border border-subtle flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <GitBranch className="w-4 h-4 text-brand shrink-0" />
                  <div>
                    <span className="text-[10px] text-muted-color uppercase font-bold block">Single Git Work Branch</span>
                    <span className="font-mono text-primary-color font-semibold">
                      {addChildModalParent.gitBranch || addChildModalParent.storyBranch || `feature/${addChildModalParent.storyId.toLowerCase()}`}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] text-muted-color bg-surface px-2 py-0.5 rounded border border-subtle">
                  Inherited from Parent
                </span>
              </div>

              {/* Developer / Assigned To */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-secondary-color mb-1">
                    Developed By / Assigned To *
                  </label>
                  <input
                    type="text"
                    required
                    value={childAssignedToName}
                    onChange={(e) => setChildAssignedToName(e.target.value)}
                    placeholder="e.g. Abhishek Garg"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-secondary-color mb-1">
                    Azure DevOps ID (e.g. AB#1041)
                  </label>
                  <input
                    type="text"
                    value={childAdoId}
                    onChange={(e) => setChildAdoId(e.target.value)}
                    placeholder="e.g. AB#1041"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>
              </div>

              {/* Planned Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-secondary-color mb-1">
                    Planned Start Date
                  </label>
                  <input
                    type="date"
                    value={childPlannedStart}
                    onChange={(e) => setChildPlannedStart(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-secondary-color mb-1">
                    Planned End Date
                  </label>
                  <input
                    type="date"
                    value={childPlannedEnd}
                    onChange={(e) => setChildPlannedEnd(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              {/* Actual Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-secondary-color mb-1">
                    Actual Start Date
                  </label>
                  <input
                    type="date"
                    value={childActualStart}
                    onChange={(e) => setChildActualStart(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-secondary-color mb-1">
                    Actual End Date
                  </label>
                  <input
                    type="date"
                    value={childActualEnd}
                    onChange={(e) => setChildActualEnd(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setAddChildModalParent(null)}
                  className="px-4 py-2 rounded-lg border border-subtle text-secondary-color hover:text-primary-color text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingChild}
                  className="px-4 py-2 rounded-lg bg-brand text-white text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer shadow-xs"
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
        isOpen={!!deleteTargetStory}
        title="Delete User Story"
        message={`Are you sure you want to permanently delete "${deleteTargetStory?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Story"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={confirmDeleteStory}
        onCancel={() => setDeleteTargetStory(null)}
      />
    </div>
  );
}
