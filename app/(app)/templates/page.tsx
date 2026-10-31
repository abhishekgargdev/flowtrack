'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { StageTemplate, MasterStage } from '@/types';
import { EnvironmentBadge } from '@/components/shared/badges';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Pagination } from '@/components/shared/pagination';
import {
  FileCode,
  Plus,
  Edit2,
  Trash2,
  X,
  Check,
  Layers,
  Milestone,
  ArrowRight,
  Sparkles,
  Clock,
} from 'lucide-react';

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<StageTemplate[]>([]);
  const [masterStages, setMasterStages] = useState<MasterStage[]>([]);
  const [loading, setLoading] = useState(true);

  // Add state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [selectedStageIds, setSelectedStageIds] = useState<string[]>([]);

  // Edit state
  const [editingTemplate, setEditingTemplate] = useState<StageTemplate | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editSelectedStageIds, setEditSelectedStageIds] = useState<string[]>([]);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<StageTemplate | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/templates').then((r) => r.json()),
      fetch('/api/stages').then((r) => r.json()),
    ])
      .then(([tplRes, stgRes]) => {
        if (!active) return;
        if (tplRes.success) setTemplates(tplRes.data);
        if (stgRes.success) {
          setMasterStages(stgRes.data);
          // Default select first 7 stages for new template
          setSelectedStageIds(stgRes.data.slice(0, 7).map((s: MasterStage) => s.id));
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

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    // Build stages from selected master stages
    const chosenStages = masterStages
      .filter((ms) => selectedStageIds.includes(ms.id))
      .sort((a, b) => a.order - b.order)
      .map((ms, index) => ({
        order: index + 1,
        name: ms.name,
        environment: ms.environment,
        defaultTeamCode: ms.defaultTeamCode,
        estimatedDays: ms.estimatedDays,
        defaultChecklist: ms.defaultChecklist,
      }));

    try {
      const res = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          description: newDescription.trim(),
          stages: chosenStages.length > 0 ? chosenStages : masterStages.slice(0, 6).map((ms, idx) => ({
            order: idx + 1,
            name: ms.name,
            environment: ms.environment,
            defaultTeamCode: ms.defaultTeamCode,
            estimatedDays: ms.estimatedDays,
            defaultChecklist: ms.defaultChecklist,
          })),
        }),
      });
      const json = await res.json();
      if (json.success) {
        setTemplates((prev) => [...prev, json.data]);
        setShowAddModal(false);
        setNewName('');
        setNewDescription('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (tpl: StageTemplate) => {
    setEditingTemplate(tpl);
    setEditName(tpl.name);
    setEditDescription(tpl.description);
    // Match names with master stages
    const matchedIds = masterStages
      .filter((ms) => tpl.stages?.some((s) => s.name.toLowerCase() === ms.name.toLowerCase()))
      .map((ms) => ms.id);
    setEditSelectedStageIds(matchedIds);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate || !editName.trim()) return;

    const chosenStages = masterStages
      .filter((ms) => editSelectedStageIds.includes(ms.id))
      .sort((a, b) => a.order - b.order)
      .map((ms, index) => ({
        order: index + 1,
        name: ms.name,
        environment: ms.environment,
        defaultTeamCode: ms.defaultTeamCode,
        estimatedDays: ms.estimatedDays,
        defaultChecklist: ms.defaultChecklist,
      }));

    try {
      const res = await fetch(`/api/templates/${editingTemplate.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName.trim(),
          description: editDescription.trim(),
          stages: chosenStages.length > 0 ? chosenStages : editingTemplate.stages,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setTemplates((prev) => prev.map((t) => (t.id === editingTemplate.id ? json.data : t)));
        setEditingTemplate(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/templates/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setTemplates((prev) => prev.filter((t) => t.id !== deleteTarget.id));
        setDeleteTarget(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleAddStageSelection = (id: string) => {
    setSelectedStageIds((prev) =>
      prev.includes(id) ? prev.filter((sId) => sId !== id) : [...prev, id]
    );
  };

  const toggleEditStageSelection = (id: string) => {
    setEditSelectedStageIds((prev) =>
      prev.includes(id) ? prev.filter((sId) => sId !== id) : [...prev, id]
    );
  };

  const paginatedTemplates = templates.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
            <FileCode className="w-4 h-4" />
            <span>Workflow Schemas & Ladders</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Stage Delivery Templates
          </h1>
          <p className="text-xs text-secondary-color max-w-2xl">
            Pre-configured delivery stage ladders automatically provisioned when creating user stories. Configured from the centralized Master Stages catalog.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/stages"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-subtle bg-surface-subtle hover:bg-surface-elevated text-secondary-color hover:text-primary-color text-xs font-medium transition-colors"
          >
            <Milestone className="w-4 h-4 text-brand" />
            <span>Manage Stages Catalog</span>
          </Link>

          <button
            onClick={() => {
              setNewName('');
              setNewDescription('');
              setSelectedStageIds(masterStages.slice(0, 7).map((s) => s.id));
              setShowAddModal(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand text-white font-medium text-xs hover:opacity-90 transition-opacity shrink-0 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>New Template</span>
          </button>
        </div>
      </div>

      {/* Synchronized Catalog Banner */}
      <div className="p-3 rounded-xl border border-brand/20 bg-brand/5 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2 text-secondary-color">
          <Sparkles className="w-4 h-4 text-brand shrink-0" />
          <span>
            Templates dynamically pull checkpoints from your organization&apos;s <strong>{masterStages.length} Master Delivery Stages</strong>.
          </span>
        </div>
        <Link href="/stages" className="text-brand font-semibold hover:underline flex items-center gap-1 shrink-0">
          <span>Edit Stages Directory</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Templates List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-xs text-secondary-color">
            Loading stage templates...
          </div>
        ) : paginatedTemplates.length === 0 ? (
          <div className="py-12 text-center text-xs text-secondary-color">
            No stage templates configured. Click &quot;New Template&quot; to create one.
          </div>
        ) : (
          paginatedTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="p-5 rounded-xl border border-subtle bg-surface hover:border-hover transition-all space-y-4 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-primary-color">{tpl.name}</h3>
                    {tpl.isDefault && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand text-white">
                        DEFAULT
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-secondary-color max-w-2xl">{tpl.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono text-muted-color px-2 py-1 rounded bg-surface-subtle border border-subtle">
                    {tpl.stages?.length || 0} Stages
                  </span>

                  <button
                    onClick={() => startEdit(tpl)}
                    className="p-1.5 rounded-lg text-secondary-color hover:text-primary-color hover:bg-surface-elevated transition-colors cursor-pointer"
                    title="Edit Template"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-brand" />
                  </button>

                  {!tpl.isDefault && (
                    <button
                      onClick={() => setDeleteTarget(tpl)}
                      className="p-1.5 rounded-lg text-muted-color hover:text-rose-400 hover:bg-surface-elevated transition-colors cursor-pointer"
                      title="Delete Template"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Stages Grid Preview */}
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-2 border-t border-subtle text-xs">
                {tpl.stages?.map((st) => (
                  <div key={st.order} className="p-2.5 rounded-lg bg-surface-subtle border border-subtle space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-brand font-semibold">Stage {st.order}</span>
                      <EnvironmentBadge env={st.environment || 'NONE'} />
                    </div>
                    <div className="font-medium text-primary-color line-clamp-1">{st.name}</div>
                    <div className="flex items-center justify-between text-[10px] text-muted-color pt-1 border-t border-subtle font-mono">
                      <span>{st.defaultTeamCode || 'BE'}</span>
                      <span>{st.estimatedDays ? `${st.estimatedDays}d` : ''}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}

        {/* Pagination */}
        {templates.length > pageSize && (
          <Pagination
            currentPage={currentPage}
            totalPages={Math.max(1, Math.ceil(templates.length / pageSize))}
            totalItems={templates.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[3, 4, 6, 8]}
          />
        )}
      </div>

      {/* Add Template Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-xl rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <FileCode className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">Create Stage Template</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTemplate} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Template Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Fast-Track Hotfix Pipeline"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Description</label>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe when engineering teams should apply this workflow ladder..."
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              {/* Master Stages Checklist Selection */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-secondary-color">
                    Select Checkpoints from Master Stages Catalog ({selectedStageIds.length} selected)
                  </label>
                  <Link href="/stages" target="_blank" className="text-[11px] text-brand hover:underline">
                    Manage Master Stages →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl border border-subtle bg-surface-subtle max-h-56 overflow-y-auto">
                  {masterStages.map((stage) => {
                    const isChecked = selectedStageIds.includes(stage.id);
                    return (
                      <div
                        key={stage.id}
                        onClick={() => toggleAddStageSelection(stage.id)}
                        className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-colors flex items-center justify-between ${
                          isChecked
                            ? 'bg-surface border-brand text-primary-color shadow-2xs'
                            : 'bg-surface/50 border-subtle text-secondary-color hover:bg-surface'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            className="rounded border-subtle text-brand"
                          />
                          <span className="font-medium truncate">{stage.order}. {stage.name}</span>
                        </div>
                        <EnvironmentBadge env={stage.environment || 'NONE'} />
                      </div>
                    );
                  })}
                </div>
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
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-brand text-white hover:opacity-90 cursor-pointer"
                >
                  Create Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Template Modal */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-xl rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Edit2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">Edit Template</h3>
              </div>
              <button
                onClick={() => setEditingTemplate(null)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Template Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Description</label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              {/* Master Stages Checklist Selection */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-secondary-color">
                    Checkpoints from Master Stages Catalog ({editSelectedStageIds.length} active)
                  </label>
                  <Link href="/stages" target="_blank" className="text-[11px] text-brand hover:underline">
                    Manage Master Stages →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl border border-subtle bg-surface-subtle max-h-56 overflow-y-auto">
                  {masterStages.map((stage) => {
                    const isChecked = editSelectedStageIds.includes(stage.id);
                    return (
                      <div
                        key={stage.id}
                        onClick={() => toggleEditStageSelection(stage.id)}
                        className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-colors flex items-center justify-between ${
                          isChecked
                            ? 'bg-surface border-brand text-primary-color shadow-2xs'
                            : 'bg-surface/50 border-subtle text-secondary-color hover:bg-surface'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            className="rounded border-subtle text-brand"
                          />
                          <span className="font-medium truncate">{stage.order}. {stage.name}</span>
                        </div>
                        <EnvironmentBadge env={stage.environment || 'NONE'} />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setEditingTemplate(null)}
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
        title="Delete Delivery Template"
        message="Are you sure you want to delete this stage delivery template? Stories already created will retain their stage checkpoints."
        itemName={deleteTarget?.name}
        itemType="Stage Template"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
