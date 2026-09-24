'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { MasterStage, EnvironmentCode, FunctionalTeam } from '@/types';
import { EnvironmentBadge, TeamBadge } from '@/components/shared/badges';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Pagination } from '@/components/shared/pagination';
import {
  Milestone,
  Plus,
  Edit2,
  Trash2,
  X,
  Search,
  CheckCircle2,
  Clock,
  LayoutGrid,
  Table as TableIcon,
  Check,
  ShieldAlert,
  ArrowRight,
  GitBranch,
  Layers,
} from 'lucide-react';

export default function StagesPage() {
  const [stages, setStages] = useState<MasterStage[]>([]);
  const [teams, setTeams] = useState<FunctionalTeam[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & View mode
  const [search, setSearch] = useState('');
  const [envFilter, setEnvFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'CARDS' | 'TABLE'>('TABLE');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Add Stage Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newOrder, setNewOrder] = useState<number>(1);
  const [newEnvironment, setNewEnvironment] = useState<EnvironmentCode | 'NONE'>('DEV');
  const [newTeamCode, setNewTeamCode] = useState('BE');
  const [newDays, setNewDays] = useState(3);
  const [newDescription, setNewDescription] = useState('');
  const [newChecklistText, setNewChecklistText] = useState('');

  // Edit Stage Modal state
  const [editingStage, setEditingStage] = useState<MasterStage | null>(null);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editOrder, setEditOrder] = useState<number>(1);
  const [editEnvironment, setEditEnvironment] = useState<EnvironmentCode | 'NONE'>('DEV');
  const [editTeamCode, setEditTeamCode] = useState('BE');
  const [editDays, setEditDays] = useState(3);
  const [editDescription, setEditDescription] = useState('');
  const [editChecklistText, setEditChecklistText] = useState('');

  // Delete Stage Confirmation state
  const [deleteTarget, setDeleteTarget] = useState<MasterStage | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/stages').then((r) => r.json()),
      fetch('/api/teams').then((r) => r.json()),
    ])
      .then(([stagesRes, teamsRes]) => {
        if (!active) return;
        if (stagesRes.success) {
          setStages(stagesRes.data);
          setNewOrder(stagesRes.data.length + 1);
        }
        if (teamsRes.success) setTeams(teamsRes.data);
      })
      .catch(console.error)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreateStage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const checklistItems = newChecklistText
      .split('\n')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    try {
      const res = await fetch('/api/stages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          code: newCode.trim().toUpperCase() || undefined,
          order: Number(newOrder),
          environment: newEnvironment,
          defaultTeamCode: newTeamCode,
          estimatedDays: Number(newDays),
          description: newDescription.trim(),
          defaultChecklist: checklistItems.length > 0 ? checklistItems : ['Review deliverable', 'Verify criteria'],
        }),
      });
      const json = await res.json();
      if (json.success) {
        setStages((prev) => [...prev, json.data].sort((a, b) => a.order - b.order));
        setShowAddModal(false);
        resetAddForm();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (stg: MasterStage) => {
    setEditingStage(stg);
    setEditName(stg.name);
    setEditCode(stg.code);
    setEditOrder(stg.order);
    setEditEnvironment(stg.environment);
    setEditTeamCode(stg.defaultTeamCode || 'BE');
    setEditDays(stg.estimatedDays || 2);
    setEditDescription(stg.description || '');
    setEditChecklistText((stg.defaultChecklist || []).join('\n'));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStage || !editName.trim()) return;

    const checklistItems = editChecklistText
      .split('\n')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    try {
      const res = await fetch(`/api/stages/${editingStage.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName.trim(),
          code: editCode.trim().toUpperCase(),
          order: Number(editOrder),
          environment: editEnvironment,
          defaultTeamCode: editTeamCode,
          estimatedDays: Number(editDays),
          description: editDescription.trim(),
          defaultChecklist: checklistItems,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setStages((prev) =>
          prev.map((s) => (s.id === editingStage.id ? json.data : s)).sort((a, b) => a.order - b.order)
        );
        setEditingStage(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/stages/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setStages((prev) => prev.filter((s) => s.id !== deleteTarget.id));
        setDeleteTarget(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const resetAddForm = () => {
    setNewName('');
    setNewCode('');
    setNewOrder(stages.length + 1);
    setNewEnvironment('DEV');
    setNewTeamCode('BE');
    setNewDays(3);
    setNewDescription('');
    setNewChecklistText('');
  };

  const filteredStages = stages.filter((stg) => {
    if (envFilter !== 'ALL' && stg.environment !== envFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        stg.name.toLowerCase().includes(q) ||
        stg.code.toLowerCase().includes(q) ||
        stg.description.toLowerCase().includes(q) ||
        stg.defaultTeamCode.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const paginatedStages = filteredStages.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
            <Milestone className="w-4 h-4" />
            <span>Master Delivery Process Catalog</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Delivery Stages & Checkpoints Directory
          </h1>
          <p className="text-xs text-secondary-color max-w-2xl">
            Centrally manage delivery pipeline checkpoints (DEV → UAT → N2P → PROD), lead times, checklists, and responsible teams. Changes here automatically synchronize into templates and user story ladders.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/templates"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-subtle bg-surface-subtle hover:bg-surface-elevated text-secondary-color hover:text-primary-color text-xs font-medium transition-colors"
          >
            <Layers className="w-4 h-4 text-brand" />
            <span>View Templates</span>
          </Link>

          <button
            onClick={() => {
              resetAddForm();
              setShowAddModal(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand text-white font-medium text-xs hover:opacity-90 transition-opacity shrink-0 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Delivery Stage</span>
          </button>
        </div>
      </div>

      {/* Filter and View Mode Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-subtle bg-surface shadow-xs">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-color" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search stages by name, code, description..."
              className="w-full h-8 pl-8 pr-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-color">Env:</span>
            <select
              value={envFilter}
              onChange={(e) => {
                setEnvFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-8 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
            >
              <option value="ALL">All Environments ({stages.length})</option>
              <option value="NONE">None (Planning / Design)</option>
              <option value="DEV">DEV (Development)</option>
              <option value="UAT">UAT (Integration)</option>
              <option value="N2P">N2P (Staging)</option>
              <option value="PROD">PROD (Production)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg border border-subtle bg-surface-subtle shrink-0">
          <button
            onClick={() => setViewMode('TABLE')}
            className={`p-1.5 rounded transition-colors ${
              viewMode === 'TABLE' ? 'bg-surface text-brand shadow-xs' : 'text-muted-color hover:text-primary-color'
            }`}
            title="Table View"
          >
            <TableIcon className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('CARDS')}
            className={`p-1.5 rounded transition-colors ${
              viewMode === 'CARDS' ? 'bg-surface text-brand shadow-xs' : 'text-muted-color hover:text-primary-color'
            }`}
            title="Card View"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content Rendering */}
      {loading ? (
        <div className="py-16 text-center text-xs text-secondary-color space-y-2">
          <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin mx-auto" />
          <p>Loading master delivery stages catalog...</p>
        </div>
      ) : paginatedStages.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-subtle bg-surface p-6 space-y-3">
          <Milestone className="w-10 h-10 text-muted-color mx-auto" />
          <h3 className="text-base font-semibold text-primary-color">No delivery stages found</h3>
          <p className="text-xs text-secondary-color max-w-sm mx-auto">
            Try adjusting your search criteria or add a new delivery stage checkpoint.
          </p>
          <button
            onClick={() => {
              resetAddForm();
              setShowAddModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand text-white text-xs font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Delivery Stage</span>
          </button>
        </div>
      ) : viewMode === 'TABLE' ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-subtle bg-surface overflow-x-auto shadow-xs">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-surface-subtle border-b border-subtle text-muted-color font-medium">
                <tr>
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Stage Name & Objective</th>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Environment</th>
                  <th className="py-3 px-4">Default Team</th>
                  <th className="py-3 px-4">Est. Lead Time</th>
                  <th className="py-3 px-4">Checklist Items</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-subtle">
                {paginatedStages.map((stage) => (
                  <tr key={stage.id} className="hover:bg-surface-subtle transition-colors group">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand">
                      #{stage.order}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      <span className="font-semibold text-primary-color block truncate">
                        {stage.name}
                      </span>
                      <span className="text-[11px] text-muted-color truncate block">
                        {stage.description || 'Standard checkpoint deliverable'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-secondary-color">
                      <span className="px-1.5 py-0.5 rounded bg-surface-subtle border border-subtle text-[11px]">
                        {stage.code}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <EnvironmentBadge env={stage.environment || 'NONE'} />
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono px-2 py-0.5 rounded bg-surface-subtle border border-subtle font-semibold text-primary-color">
                        {stage.defaultTeamCode}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-secondary-color">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-muted-color" />
                        <span>{stage.estimatedDays} days</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-muted-color font-mono">
                      {stage.defaultChecklist?.length || 0} tasks
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => startEdit(stage)}
                          className="p-1 rounded text-secondary-color hover:text-brand hover:bg-surface-elevated transition-colors cursor-pointer"
                          title="Edit Stage Checkpoint"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(stage)}
                          className="p-1 rounded text-secondary-color hover:text-rose-400 hover:bg-surface-elevated transition-colors cursor-pointer"
                          title="Delete Delivery Stage"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={Math.max(1, Math.ceil(filteredStages.length / pageSize))}
            totalItems={filteredStages.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[6, 8, 12, 16]}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedStages.map((stage) => (
              <div
                key={stage.id}
                className="p-5 rounded-xl border border-subtle bg-surface hover:border-hover transition-all flex flex-col justify-between space-y-4 shadow-xs group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand px-1.5 py-0.5 rounded bg-brand/10 border border-brand/20">
                          #{stage.order}
                        </span>
                        <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-surface-subtle border border-subtle">
                          {stage.code}
                        </span>
                        <EnvironmentBadge env={stage.environment || 'NONE'} />
                      </div>
                      <h3 className="text-base font-semibold text-primary-color group-hover:text-brand transition-colors">
                        {stage.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => startEdit(stage)}
                        className="p-1.5 rounded-lg text-secondary-color hover:text-brand hover:bg-surface-elevated transition-colors"
                        title="Edit Stage"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-brand" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(stage)}
                        className="p-1.5 rounded-lg text-muted-color hover:text-rose-400 hover:bg-surface-elevated transition-colors cursor-pointer"
                        title="Delete Stage"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-secondary-color line-clamp-2 leading-relaxed">
                    {stage.description || 'Standard checkpoint deliverable in SDLC.'}
                  </p>
                </div>

                <div className="space-y-2 pt-3 border-t border-subtle text-xs">
                  <div className="flex items-center justify-between text-muted-color">
                    <span>Default Team:</span>
                    <span className="font-mono font-semibold text-primary-color">{stage.defaultTeamCode}</span>
                  </div>

                  <div className="flex items-center justify-between text-muted-color">
                    <span>Lead Time:</span>
                    <span className="font-mono text-secondary-color">{stage.estimatedDays} days</span>
                  </div>

                  {stage.defaultChecklist && stage.defaultChecklist.length > 0 && (
                    <div className="pt-1.5 border-t border-subtle text-[11px] text-muted-color">
                      <span className="block font-medium mb-1">Checklist Preview:</span>
                      <div className="space-y-1">
                        {stage.defaultChecklist.slice(0, 2).map((item, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 text-secondary-color truncate">
                            <Check className="w-3 h-3 text-brand shrink-0" />
                            <span className="truncate">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={Math.max(1, Math.ceil(filteredStages.length / pageSize))}
            totalItems={filteredStages.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[6, 9, 12, 18]}
          />
        </div>
      )}

      {/* Add Stage Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Milestone className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">Add Delivery Stage Checkpoint</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateStage} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Stage Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    if (!newCode) {
                      setNewCode(e.target.value.substring(0, 4).toUpperCase());
                    }
                  }}
                  placeholder="e.g., Performance Benchmarking & Load Test"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Stage Code</label>
                  <input
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="PERF"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Sequence Order</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    required
                    value={newOrder}
                    onChange={(e) => setNewOrder(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Environment</label>
                  <select
                    value={newEnvironment}
                    onChange={(e) => setNewEnvironment(e.target.value as any)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    <option value="NONE">NONE (Planning)</option>
                    <option value="DEV">DEV (Sandbox)</option>
                    <option value="UAT">UAT (Integration)</option>
                    <option value="N2P">N2P (Staging)</option>
                    <option value="PROD">PROD (Live)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Responsible Team Code</label>
                  <select
                    value={newTeamCode}
                    onChange={(e) => setNewTeamCode(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  >
                    {teams.map((t) => (
                      <option key={t.id} value={t.code}>
                        {t.code} - {t.name}
                      </option>
                    ))}
                    <option value="SEC">SEC - InfoSec & Governance</option>
                    <option value="REL">REL - Release Management</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Estimated Days</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={newDays}
                    onChange={(e) => setNewDays(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Scope Description</label>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Define the entrance and exit conditions for this stage checkpoint..."
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">
                  Default Checklist Items (one per line)
                </label>
                <textarea
                  rows={3}
                  value={newChecklistText}
                  onChange={(e) => setNewChecklistText(e.target.value)}
                  placeholder="Execute performance benchmark suite&#10;Verify P99 response time &lt; 250ms&#10;Architecture lead sign-off"
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-subtle bg-surface-subtle hover:bg-surface-elevated text-secondary-color"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-brand text-white hover:opacity-90"
                >
                  Create Stage Checkpoint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Stage Modal */}
      {editingStage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Edit2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">Edit Stage Checkpoint</h3>
              </div>
              <button
                onClick={() => setEditingStage(null)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Stage Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Stage Code</label>
                  <input
                    type="text"
                    required
                    value={editCode}
                    onChange={(e) => setEditCode(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Sequence Order</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    required
                    value={editOrder}
                    onChange={(e) => setEditOrder(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Environment</label>
                  <select
                    value={editEnvironment}
                    onChange={(e) => setEditEnvironment(e.target.value as any)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    <option value="NONE">NONE</option>
                    <option value="DEV">DEV</option>
                    <option value="UAT">UAT</option>
                    <option value="N2P">N2P</option>
                    <option value="PROD">PROD</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Responsible Team Code</label>
                  <select
                    value={editTeamCode}
                    onChange={(e) => setEditTeamCode(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  >
                    {teams.map((t) => (
                      <option key={t.id} value={t.code}>
                        {t.code} - {t.name}
                      </option>
                    ))}
                    <option value="SEC">SEC - InfoSec & Governance</option>
                    <option value="REL">REL - Release Management</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Estimated Days</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={editDays}
                    onChange={(e) => setEditDays(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Scope Description</label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">
                  Checklist Items (one per line)
                </label>
                <textarea
                  rows={3}
                  value={editChecklistText}
                  onChange={(e) => setEditChecklistText(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setEditingStage(null)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-subtle bg-surface-subtle hover:bg-surface-elevated text-secondary-color"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-brand text-white hover:opacity-90 cursor-pointer"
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
        title="Delete Delivery Stage"
        message="Are you sure you want to delete this delivery stage checkpoint from the master catalog? Any stage templates using it will preserve static copies."
        itemName={deleteTarget ? `${deleteTarget.order}. ${deleteTarget.name} (${deleteTarget.code})` : undefined}
        itemType="Delivery Stage"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
