'use client';

import React, { useState, useEffect } from 'react';
import { Release, RiskLevel } from '@/types';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Pagination } from '@/components/shared/pagination';
import { Tag, Plus, Rocket, Edit2, Trash2, X, Calendar, AlertTriangle, Layers } from 'lucide-react';

export default function ReleasesPage() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [loading, setLoading] = useState(true);

  // Add / Create state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newReleaseId, setNewReleaseId] = useState('');
  const [newVersion, setNewVersion] = useState('');
  const [newTargetDate, setNewTargetDate] = useState(() => new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]);
  const [newRiskLevel, setNewRiskLevel] = useState<RiskLevel>('LOW');
  const [newScopeSummary, setNewScopeSummary] = useState('');

  // Edit state
  const [editingRelease, setEditingRelease] = useState<Release | null>(null);
  const [editName, setEditName] = useState('');
  const [editVersion, setEditVersion] = useState('');
  const [editTargetDate, setEditTargetDate] = useState('');
  const [editRiskLevel, setEditRiskLevel] = useState<RiskLevel>('LOW');
  const [editStatus, setEditStatus] = useState<Release['status']>('PLANNED');
  const [editScopeSummary, setEditScopeSummary] = useState('');

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<Release | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  useEffect(() => {
    fetch('/api/releases')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setReleases(data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleCreateRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    try {
      const res = await fetch('/api/releases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          releaseId: newReleaseId.trim() || undefined,
          version: newVersion.trim() || undefined,
          targetDate: newTargetDate,
          riskLevel: newRiskLevel,
          scopeSummary: newScopeSummary.trim(),
          status: 'PLANNED',
        }),
      });
      const json = await res.json();
      if (json.success) {
        setReleases((prev) => [json.data, ...prev]);
        setShowAddModal(false);
        resetAddForm();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (rel: Release) => {
    setEditingRelease(rel);
    setEditName(rel.name);
    setEditVersion(rel.version || 'v2.5.0');
    setEditTargetDate(rel.targetDate || (rel.goLive as string) || new Date().toISOString().split('T')[0]);
    setEditRiskLevel(rel.riskLevel || 'LOW');
    setEditStatus(rel.status);
    setEditScopeSummary(rel.scopeSummary || rel.description || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRelease || !editName.trim()) return;

    try {
      const res = await fetch(`/api/releases/${editingRelease.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName.trim(),
          version: editVersion.trim(),
          targetDate: editTargetDate,
          riskLevel: editRiskLevel,
          status: editStatus,
          scopeSummary: editScopeSummary.trim(),
          description: editScopeSummary.trim(),
        }),
      });
      const json = await res.json();
      if (json.success) {
        setReleases((prev) => prev.map((r) => (r.id === editingRelease.id ? json.data : r)));
        setEditingRelease(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/releases/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setReleases((prev) => prev.filter((r) => r.id !== deleteTarget.id));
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
    setNewReleaseId('');
    setNewVersion('');
    setNewTargetDate(new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0]);
    setNewRiskLevel('LOW');
    setNewScopeSummary('');
  };

  const paginatedReleases = releases.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
            <Tag className="w-4 h-4" />
            <span>Release Management</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Production Release Packages
          </h1>
          <p className="text-xs text-secondary-color">
            Group user stories into versioned release trains and track target go-live dates.
          </p>
        </div>

        <button
          onClick={() => {
            resetAddForm();
            setShowAddModal(true);
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand text-white font-medium text-xs hover:opacity-90 transition-opacity shrink-0 cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>New Release</span>
        </button>
      </div>

      {/* Grid of Releases */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading ? (
            <div className="py-12 text-center text-xs text-secondary-color col-span-2">
              Loading releases...
            </div>
          ) : paginatedReleases.length === 0 ? (
            <div className="py-12 text-center text-xs text-secondary-color col-span-2">
              No releases found. Click &quot;New Release&quot; to create one.
            </div>
          ) : (
            paginatedReleases.map((rel) => (
              <div
                key={rel.id}
                className="p-5 rounded-xl border border-subtle bg-surface hover:border-hover transition-all space-y-4 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-brand">{rel.releaseId}</span>
                        {rel.version && (
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-subtle border border-subtle text-primary-color">
                            {rel.version}
                          </span>
                        )}
                        {rel.riskLevel && (
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-semibold border ${
                              rel.riskLevel === 'HIGH'
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                : rel.riskLevel === 'MEDIUM'
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            }`}
                          >
                            {rel.riskLevel} RISK
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-primary-color mt-1">{rel.name}</h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium border ${
                          rel.status === 'ACTIVE'
                            ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                            : rel.status === 'RELEASED'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                        }`}
                      >
                        {rel.status}
                      </span>

                      <button
                        onClick={() => startEdit(rel)}
                        className="p-1.5 rounded-lg text-secondary-color hover:text-primary-color hover:bg-surface-elevated transition-colors"
                        title="Edit Release"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-brand" />
                      </button>

                      <button
                        onClick={() => setDeleteTarget(rel)}
                        className="p-1.5 rounded-lg text-muted-color hover:text-rose-400 hover:bg-surface-elevated transition-colors cursor-pointer"
                        title="Delete Release"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-secondary-color leading-relaxed line-clamp-2">
                    {rel.scopeSummary || rel.description || 'Target package for upcoming functional release cycle.'}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-subtle">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-secondary-color">
                      <span>Release Completion</span>
                      <span className="font-mono text-primary-color">{rel.progress || 0}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-subtle overflow-hidden border border-subtle">
                      <div
                        className="h-full bg-brand rounded-full transition-all"
                        style={{ width: `${rel.progress || 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-color pt-1">
                    <span className="flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5" />
                      {rel.includedStoryIds?.length || rel.storyCount || 0} Stories bundled
                    </span>
                    <span className="font-mono flex items-center gap-1.5 text-primary-color font-medium">
                      <Rocket className="w-3.5 h-3.5 text-emerald-400" />
                      Go Live: {rel.targetDate || rel.goLive || 'Pending'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {releases.length > pageSize && (
          <Pagination
            currentPage={currentPage}
            totalPages={Math.max(1, Math.ceil(releases.length / pageSize))}
            totalItems={releases.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[4, 6, 8, 12]}
          />
        )}
      </div>

      {/* Create Release Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Tag className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">Create New Release</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRelease} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Release Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Enterprise Checkout & Core Security"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Release Code (Optional)</label>
                  <input
                    type="text"
                    value={newReleaseId}
                    onChange={(e) => setNewReleaseId(e.target.value)}
                    placeholder="REL-2026.11"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Version Tag</label>
                  <input
                    type="text"
                    value={newVersion}
                    onChange={(e) => setNewVersion(e.target.value)}
                    placeholder="v2.5.0"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Risk Level</label>
                  <select
                    value={newRiskLevel}
                    onChange={(e) => setNewRiskLevel(e.target.value as RiskLevel)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    <option value="LOW">Low Risk</option>
                    <option value="MEDIUM">Medium Risk</option>
                    <option value="HIGH">High Risk</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Target Go-Live Date</label>
                <input
                  type="date"
                  value={newTargetDate}
                  onChange={(e) => setNewTargetDate(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Scope Summary</label>
                <textarea
                  rows={2}
                  value={newScopeSummary}
                  onChange={(e) => setNewScopeSummary(e.target.value)}
                  placeholder="Key features and deliverables included in this release..."
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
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
                  Create Release
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Release Modal */}
      {editingRelease && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-primary-color">Edit Release</h3>
                  <span className="text-[11px] text-muted-color font-mono">{editingRelease.releaseId}</span>
                </div>
              </div>
              <button
                onClick={() => setEditingRelease(null)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Release Name</label>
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
                  <label className="text-xs font-semibold text-secondary-color">Version</label>
                  <input
                    type="text"
                    value={editVersion}
                    onChange={(e) => setEditVersion(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    <option value="PLANNED">Planned</option>
                    <option value="ACTIVE">Active</option>
                    <option value="RELEASED">Released</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Risk Level</label>
                  <select
                    value={editRiskLevel}
                    onChange={(e) => setEditRiskLevel(e.target.value as RiskLevel)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Target Date</label>
                <input
                  type="date"
                  value={editTargetDate}
                  onChange={(e) => setEditTargetDate(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Scope Summary</label>
                <textarea
                  rows={2}
                  value={editScopeSummary}
                  onChange={(e) => setEditScopeSummary(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setEditingRelease(null)}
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
        title="Delete Release Package"
        message="Are you sure you want to delete this release package? Included user stories will remain in backlog but lose their release assignment."
        itemName={deleteTarget ? `${deleteTarget.releaseId}: ${deleteTarget.name}` : undefined}
        itemType="Release Package"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
