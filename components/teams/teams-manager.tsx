'use client';

import React, { useState, useEffect } from 'react';
import { FunctionalTeam } from '@/types';
import { TeamBadge } from '@/components/shared/badges';
import { Pagination } from '@/components/shared/pagination';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Users2, Plus, Edit2, Trash2, Check, X, Sparkles } from 'lucide-react';

export function TeamsManager() {
  const [teams, setTeams] = useState<FunctionalTeam[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTeam, setEditingTeam] = useState<FunctionalTeam | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  // Form fields
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [lead, setLead] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState<'blue' | 'emerald' | 'amber' | 'violet' | 'rose' | 'cyan' | 'indigo'>('blue');
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/teams')
      .then((r) => r.json())
      .then((json) => {
        if (active && json.success) {
          setTeams(json.data);
        }
      })
      .catch(console.error);

    return () => {
      active = false;
    };
  }, []);

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim() || !lead.trim()) return;

    if (editingTeam) {
      // Update
      try {
        const res = await fetch(`/api/teams/${editingTeam.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            code: code.trim().toUpperCase(),
            lead: lead.trim(),
            description: description.trim(),
            color,
          }),
        });
        const json = await res.json();
        if (json.success) {
          setTeams((prev) => prev.map((t) => (t.id === editingTeam.id ? json.data : t)));
          resetForm();
          showToast(`Team ${json.data.name} updated!`);
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      // Create
      try {
        const res = await fetch('/api/teams', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            code: code.trim().toUpperCase(),
            lead: lead.trim(),
            description: description.trim(),
            color,
          }),
        });
        const json = await res.json();
        if (json.success) {
          setTeams((prev) => [json.data, ...prev]);
          resetForm();
          showToast(`Functional team ${json.data.name} added!`);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/teams/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setTeams((prev) => prev.filter((t) => t.id !== deleteTarget.id));
        showToast(`Team ${deleteTarget.name} deleted.`);
        setDeleteTarget(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const startEdit = (team: FunctionalTeam) => {
    setEditingTeam(team);
    setName(team.name);
    setCode(team.code);
    setLead(team.lead);
    setDescription(team.description);
    setColor(team.color);
    setShowAddForm(true);
  };

  const resetForm = () => {
    setName('');
    setCode('');
    setLead('');
    setDescription('');
    setColor('blue');
    setEditingTeam(null);
    setShowAddForm(false);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
            <Users2 className="w-4 h-4" />
            <span>Functional Team Configuration</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Functional Teams Directory
          </h1>
          <p className="text-xs text-secondary-color max-w-xl">
            Manage your organization&apos;s functional delivery teams. Any team created or updated here instantly appears in all story, ticket, and filter dropdown selectors.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowAddForm(true);
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand text-white font-medium text-xs shadow-xs hover:opacity-90 transition-opacity shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Functional Team</span>
        </button>
      </div>

      {toastMessage && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Add / Edit Form Modal or Card */}
      {showAddForm && (
        <div className="rounded-xl border border-brand/40 bg-surface-elevated p-5 shadow-lg space-y-4 animate-in fade-in duration-150">
          <div className="flex items-center justify-between pb-2 border-b border-subtle">
            <h3 className="text-sm font-semibold text-primary-color">
              {editingTeam ? `Edit Team: ${editingTeam.name}` : 'New Functional Team'}
            </h3>
            <button onClick={resetForm} className="p-1 rounded text-secondary-color hover:text-primary-color">
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSaveTeam} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-secondary-color mb-1">
                  Team Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Data Platform & ML"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-secondary-color mb-1">
                  Team Code (2-4 uppercase letters) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={5}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g., DATA"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs font-mono uppercase outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-secondary-color mb-1">
                  Functional Lead *
                </label>
                <input
                  type="text"
                  required
                  value={lead}
                  onChange={(e) => setLead(e.target.value)}
                  placeholder="e.g., Priya Patel"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-secondary-color mb-1">
                  Scope & Responsibility
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., ETL pipelines, Spark transformations, model inference"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-secondary-color mb-1">
                  Color Tag
                </label>
                <select
                  value={color}
                  onChange={(e) => setColor(e.target.value as any)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand"
                >
                  <option value="blue">Blue</option>
                  <option value="emerald">Emerald</option>
                  <option value="amber">Amber</option>
                  <option value="violet">Violet</option>
                  <option value="rose">Rose</option>
                  <option value="cyan">Cyan</option>
                  <option value="indigo">Indigo</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-subtle">
              <button
                type="button"
                onClick={resetForm}
                className="px-3.5 py-1.5 rounded-lg border border-subtle bg-surface text-xs text-secondary-color hover:text-primary-color"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-brand text-white font-medium text-xs hover:opacity-90 transition-opacity"
              >
                {editingTeam ? 'Save Changes' : 'Create Team'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Real-time sync callout */}
      <div className="p-3 rounded-xl border border-subtle bg-surface-subtle flex items-center justify-between text-xs text-secondary-color">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand" />
          <span>
            Active in all dropdowns: <strong>{teams.length} teams</strong> configured.
          </span>
        </div>
        <span className="font-mono text-muted-color">Auto-Synced</span>
      </div>

      {/* Teams Grid */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {teams.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((team) => (
            <div
              key={team.id}
              className="rounded-xl border border-subtle bg-surface p-4 flex flex-col justify-between space-y-3 hover:border-hover transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <TeamBadge name={team.name} code={team.code} color={team.color} />
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => startEdit(team)}
                      className="p-1.5 rounded-md text-secondary-color hover:text-primary-color hover:bg-surface-elevated transition-colors"
                      title="Edit Team"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget({ id: team.id, name: team.name })}
                      className="p-1.5 rounded-md text-secondary-color hover:text-rose-400 hover:bg-surface-elevated transition-colors"
                      title="Delete Team"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-primary-color">{team.name}</h4>
                  <p className="text-xs text-secondary-color line-clamp-2 mt-1 leading-relaxed">
                    {team.description || 'No specific description provided.'}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-subtle flex items-center justify-between text-[11px] text-muted-color">
                <span>Lead: <strong className="text-primary-color font-medium">{team.lead}</strong></span>
                <span className="font-mono px-1.5 py-0.5 rounded bg-surface-subtle border border-subtle">
                  {team.code}
                </span>
              </div>
            </div>
          ))}
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={Math.max(1, Math.ceil(teams.length / pageSize))}
          totalItems={teams.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[6, 9, 12, 18]}
        />
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Functional Team"
        message="Are you sure you want to delete this functional team? Existing user stories and stages will retain historical references."
        itemName={deleteTarget?.name}
        itemType="Functional Team"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
