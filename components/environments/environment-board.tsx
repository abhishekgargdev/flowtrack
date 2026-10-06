'use client';

import React, { useState } from 'react';
import { EnvironmentInfo, DeploymentRecord, EnvironmentCode } from '@/types';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Pagination } from '@/components/shared/pagination';
import {
  Server,
  ArrowRight,
  GitCommit,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Plus,
  Clock,
  Edit2,
  Trash2,
  X,
  Rocket,
  ShieldCheck,
  Globe,
  ExternalLink,
  GitPullRequest,
  Copy,
  Check,
  Layers,
} from 'lucide-react';

interface EnvironmentBoardProps {
  environments: EnvironmentInfo[];
  deployments?: DeploymentRecord[];
  onTriggerDeploy?: (env: EnvironmentCode) => void;
}

export function EnvironmentBoard({
  environments: initialEnvironments,
  deployments: initialDeployments = [],
}: EnvironmentBoardProps) {
  const [environments, setEnvironments] = useState<EnvironmentInfo[]>(initialEnvironments);
  const [deployments, setDeployments] = useState<DeploymentRecord[]>(initialDeployments);
  const [selectedEnv, setSelectedEnv] = useState<EnvironmentCode>('N2P');

  // Copy feedback state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Record Deployment Modal
  const [showDeployModal, setShowDeployModal] = useState(false);
  const [deployVersion, setDeployVersion] = useState('');
  const [deployBranch, setDeployBranch] = useState('main');
  const [deployStoryTitle, setDeployStoryTitle] = useState('');
  const [deployNotes, setDeployNotes] = useState('');
  const [deployPrNumber, setDeployPrNumber] = useState('');
  const [deployPrUrl, setDeployPrUrl] = useState('');

  // Edit Environment Modal
  const [editingEnv, setEditingEnv] = useState<EnvironmentInfo | null>(null);
  const [editEnvVersion, setEditEnvVersion] = useState('');
  const [editEnvBranch, setEditEnvBranch] = useState('');
  const [editEnvStatus, setEditEnvStatus] = useState<EnvironmentInfo['status']>('HEALTHY');
  const [editEnvHealthDetails, setEditEnvHealthDetails] = useState('');
  const [editEnvProductUrl, setEditEnvProductUrl] = useState('');

  // Delete Deployment state
  const [deleteDeployTarget, setDeleteDeployTarget] = useState<DeploymentRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination for deployments
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const envColors: Record<EnvironmentCode, { text: string; bg: string; border: string }> = {
    DEV: { text: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    UAT: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
    N2P: { text: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/20' },
    PROD: { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  };

  const copyToClipboard = (text: string, id: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRecordDeploy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deployVersion.trim()) return;

    try {
      const res = await fetch('/api/deployments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          environmentCode: selectedEnv,
          version: deployVersion.trim(),
          branch: deployBranch.trim(),
          storyTitle: deployStoryTitle.trim() || `${selectedEnv} Cluster Pipeline Release`,
          notes: deployNotes.trim(),
          prNumber: deployPrNumber.trim() || undefined,
          prUrl: deployPrUrl.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setDeployments((prev) => [json.data, ...prev]);
        // Update local environment current version
        setEnvironments((prev) =>
          prev.map((e) =>
            e.code === selectedEnv
              ? {
                  ...e,
                  currentVersion: deployVersion.trim(),
                  activeBranch: deployBranch.trim(),
                }
              : e
          )
        );
        setShowDeployModal(false);
        setDeployVersion('');
        setDeployStoryTitle('');
        setDeployNotes('');
        setDeployPrNumber('');
        setDeployPrUrl('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEditEnv = (env: EnvironmentInfo) => {
    setEditingEnv(env);
    setEditEnvVersion(env.currentVersion || 'v2.4.2');
    setEditEnvBranch(env.activeBranch || 'main');
    setEditEnvStatus(env.status || 'HEALTHY');
    setEditEnvHealthDetails(env.healthDetails || '');
    setEditEnvProductUrl(env.productUrl || env.url || `https://${env.code.toLowerCase()}.flowtrack.internal`);
  };

  const handleSaveEnv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEnv) return;

    try {
      const res = await fetch(`/api/environments/${editingEnv.code}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentVersion: editEnvVersion.trim(),
          activeBranch: editEnvBranch.trim(),
          status: editEnvStatus,
          healthDetails: editEnvHealthDetails.trim(),
          productUrl: editEnvProductUrl.trim(),
          url: editEnvProductUrl.trim(),
        }),
      });
      const json = await res.json();
      if (json.success) {
        setEnvironments((prev) => prev.map((e) => (e.code === editingEnv.code ? json.data : e)));
        setEditingEnv(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDeleteDeployment = async () => {
    if (!deleteDeployTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/deployments/${deleteDeployTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setDeployments((prev) => prev.filter((d) => d.id !== deleteDeployTarget.id));
        setDeleteDeployTarget(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredDeployments = deployments.filter((d) => d.environmentCode === selectedEnv);
  const paginatedDeployments = filteredDeployments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-5">
      {/* Environments Sequential Pipeline Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {environments.map((env) => {
          const colors = envColors[env.code] || { text: 'text-brand', bg: 'bg-brand/10', border: 'border-brand/20' };
          const isSelected = selectedEnv === env.code;
          const productLink = env.productUrl || env.url || `https://${env.code.toLowerCase()}.flowtrack.internal`;

          return (
            <div
              key={env.code}
              className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                isSelected
                  ? 'border-brand bg-surface-elevated shadow-md ring-1 ring-brand/20'
                  : 'border-subtle bg-surface hover:border-hover'
              }`}
            >
              <div>
                <div
                  onClick={() => {
                    setSelectedEnv(env.code);
                    setCurrentPage(1);
                  }}
                  className="cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold border ${colors.bg} ${colors.text} ${colors.border}`}>
                      {env.code}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {env.status}
                    </span>
                  </div>

                  <div className="text-sm font-semibold text-primary-color">{env.name}</div>
                  <div className="font-mono text-xs text-secondary-color mt-0.5">{env.currentVersion}</div>
                </div>

                {/* Server Product Link */}
                <div className="mt-3 p-2.5 rounded-lg bg-surface-subtle border border-subtle space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-medium text-muted-color">
                    <span className="flex items-center gap-1">
                      <Globe className="w-3 h-3 text-brand" />
                      <span>Product Link</span>
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-400">Live Server</span>
                  </div>
                  <div className="flex items-center justify-between gap-1.5 pt-0.5">
                    <a
                      href={productLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-primary-color hover:text-brand truncate block hover:underline"
                      title={`Open ${env.code} Product Server: ${productLink}`}
                    >
                      {productLink.replace('https://', '')}
                    </a>
                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={productLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 rounded text-secondary-color hover:text-brand hover:bg-surface transition-colors"
                        title="Launch Product Link in new tab"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          copyToClipboard(productLink, `url-${env.code}`);
                        }}
                        className="p-1 rounded text-secondary-color hover:text-primary-color hover:bg-surface transition-colors"
                        title="Copy Product Link"
                      >
                        {copiedId === `url-${env.code}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Branch & Settings */}
              <div className="flex items-center justify-between text-[11px] text-muted-color pt-3 mt-3 border-t border-subtle">
                <span className="font-mono truncate">branch: {env.activeBranch || 'main'}</span>
                <button
                  onClick={() => startEditEnv(env)}
                  className="flex items-center gap-1 px-2 py-0.5 rounded text-secondary-color hover:text-brand hover:bg-surface transition-colors cursor-pointer text-xs"
                  title="Configure Environment & Product URL"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Configure</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Deployment Log for Selected Environment */}
      <div className="rounded-xl border border-subtle bg-surface p-5 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-subtle">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-brand" />
            <h3 className="text-sm font-semibold text-primary-color">
              {selectedEnv} Deployment History & Pipeline Log
            </h3>
            <span className="text-xs text-muted-color font-mono">
              ({filteredDeployments.length} records)
            </span>
          </div>

          <button
            onClick={() => {
              setDeployVersion(`v2.5.${deployments.length + 1}-${selectedEnv.toLowerCase()}`);
              const env = environments.find((e) => e.code === selectedEnv);
              setDeployPrNumber(env?.prNumber || `PR #${140 + (env?.order || 1) * 15}`);
              setDeployPrUrl(env?.prUrl || '');
              setShowDeployModal(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-medium hover:opacity-90 transition-opacity shrink-0 cursor-pointer shadow-xs"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>Record Deployment</span>
          </button>
        </div>

        <div className="divide-y divide-subtle">
          {paginatedDeployments.length === 0 ? (
            <div className="py-8 text-center text-xs text-secondary-color">
              No recent deployments recorded on {selectedEnv}.
            </div>
          ) : (
            paginatedDeployments.map((dep) => (
              <div key={dep.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs group">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-primary-color font-mono">{dep.version}</span>
                    {dep.storyNumber && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-brand/10 text-brand">
                        {dep.storyNumber}
                      </span>
                    )}
                    <span className="font-mono text-[11px] text-muted-color">
                      branch: {dep.branch}
                    </span>
                    {(dep.prNumber || dep.prUrl) && (
                      <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-surface-subtle text-brand border border-brand/20 flex items-center gap-1">
                        <GitPullRequest className="w-3 h-3" />
                        <span>{dep.prNumber || 'PR Attached'}</span>
                      </span>
                    )}
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {dep.status}
                    </span>
                  </div>

                  <div className="text-secondary-color text-xs truncate">
                    {dep.storyTitle}
                  </div>

                  {dep.notes && (
                    <div className="text-[11px] text-muted-color italic truncate max-w-xl">
                      &quot;{dep.notes}&quot;
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right text-[11px]">
                    <div className="text-secondary-color font-medium">{dep.deployedBy}</div>
                    <div className="text-muted-color font-mono">
                      {dep.deployedAt.split('T')[0]}
                    </div>
                  </div>

                  <button
                    onClick={() => setDeleteDeployTarget(dep)}
                    className="p-1 rounded text-muted-color hover:text-rose-400 hover:bg-surface-elevated transition-colors cursor-pointer"
                    title="Delete Deployment Log"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination controls */}
        {filteredDeployments.length > pageSize && (
          <div className="pt-2 border-t border-subtle">
            <Pagination
              currentPage={currentPage}
              pageSize={pageSize}
              totalItems={filteredDeployments.length}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* Record Deployment Modal */}
      {showDeployModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Rocket className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">
                  Record {selectedEnv} Deployment
                </h3>
              </div>
              <button
                onClick={() => setShowDeployModal(false)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordDeploy} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Artifact Version Tag</label>
                <input
                  type="text"
                  required
                  value={deployVersion}
                  onChange={(e) => setDeployVersion(e.target.value)}
                  placeholder="v2.5.3-prod"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Git Branch</label>
                  <input
                    type="text"
                    required
                    value={deployBranch}
                    onChange={(e) => setDeployBranch(e.target.value)}
                    placeholder="release/v2.5"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Pull Request (PR #)</label>
                  <input
                    type="text"
                    value={deployPrNumber}
                    onChange={(e) => setDeployPrNumber(e.target.value)}
                    placeholder="PR #142"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">PR Link / URL (Optional)</label>
                <input
                  type="url"
                  value={deployPrUrl}
                  onChange={(e) => setDeployPrUrl(e.target.value)}
                  placeholder="https://github.com/org/repo/pull/142"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Story / Feature Scope Summary</label>
                <input
                  type="text"
                  value={deployStoryTitle}
                  onChange={(e) => setDeployStoryTitle(e.target.value)}
                  placeholder="US-1042: Checkout orchestration"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Deployment Notes</label>
                <textarea
                  rows={2}
                  value={deployNotes}
                  onChange={(e) => setDeployNotes(e.target.value)}
                  placeholder="Container pods rebuilt, schema migrations applied cleanly."
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setShowDeployModal(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-subtle bg-surface-subtle hover:bg-surface-elevated text-secondary-color"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-brand text-white hover:opacity-90"
                >
                  Confirm & Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit / Configure Environment Modal */}
      {editingEnv && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Server className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">
                  Configure {editingEnv.code} Server & Product Link
                </h3>
              </div>
              <button
                onClick={() => setEditingEnv(null)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEnv} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-brand" />
                  <span>Product Link (Server Web URL) *</span>
                </label>
                <input
                  type="url"
                  required
                  value={editEnvProductUrl}
                  onChange={(e) => setEditEnvProductUrl(e.target.value)}
                  placeholder={`https://${editingEnv.code.toLowerCase()}.flowtrack.internal`}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                />
                <p className="text-[10px] text-muted-color">
                  Direct live application endpoint for this server so team members can test and verify deliverables.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Current Active Version</label>
                  <input
                    type="text"
                    required
                    value={editEnvVersion}
                    onChange={(e) => setEditEnvVersion(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Active Branch</label>
                  <input
                    type="text"
                    required
                    value={editEnvBranch}
                    onChange={(e) => setEditEnvBranch(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Cluster Health Status</label>
                <select
                  value={editEnvStatus}
                  onChange={(e) => setEditEnvStatus(e.target.value as any)}
                  className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                >
                  <option value="HEALTHY">HEALTHY (Operational)</option>
                  <option value="DEGRADED">DEGRADED (High Latency)</option>
                  <option value="DOWN">DOWN (Maintenance)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Health Details / Notes</label>
                <textarea
                  rows={2}
                  value={editEnvHealthDetails}
                  onChange={(e) => setEditEnvHealthDetails(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setEditingEnv(null)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-subtle bg-surface-subtle hover:bg-surface-elevated text-secondary-color"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-brand text-white hover:opacity-90"
                >
                  Save Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Deployment Confirmation Popup */}
      <ConfirmDialog
        isOpen={!!deleteDeployTarget}
        title="Delete Deployment Record"
        message="Are you sure you want to remove this deployment log record from the audit history?"
        itemName={deleteDeployTarget ? `${deleteDeployTarget.environmentCode}: ${deleteDeployTarget.version}` : undefined}
        itemType="Deployment Record"
        isLoading={isDeleting}
        onConfirm={confirmDeleteDeployment}
        onClose={() => setDeleteDeployTarget(null)}
      />
    </div>
  );
}
