'use client';

import React, { useState, useEffect } from 'react';
import { Person, FunctionalTeam } from '@/types';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Pagination } from '@/components/shared/pagination';
import { Users, Plus, Mail, Edit2, Trash2, X, Briefcase, CheckCircle2, Shield, UserPlus } from 'lucide-react';

export default function PeoplePage() {
  const [people, setPeople] = useState<Person[]>([]);
  const [teams, setTeams] = useState<FunctionalTeam[]>([]);
  const [loading, setLoading] = useState(true);

  // Add state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newTeamId, setNewTeamId] = useState('');
  const [newAvailability, setNewAvailability] = useState<'AVAILABLE' | 'BUSY' | 'OOF'>('AVAILABLE');
  const [newResponsibility, setNewResponsibility] = useState('');

  // Edit state
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editTeamId, setEditTeamId] = useState('');
  const [editAvailability, setEditAvailability] = useState<'AVAILABLE' | 'BUSY' | 'OOF'>('AVAILABLE');
  const [editResponsibility, setEditResponsibility] = useState('');

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<Person | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination & filter state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [teamFilter, setTeamFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/people').then((r) => r.json()),
      fetch('/api/teams').then((r) => r.json()),
    ])
      .then(([peopleRes, teamRes]) => {
        if (!active) return;
        if (peopleRes.success) setPeople(peopleRes.data);
        if (teamRes.success) {
          setTeams(teamRes.data);
          if (teamRes.data.length > 0) {
            setNewTeamId(teamRes.data[0].id);
          }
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

  const handleCreatePerson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    const selectedTeam = teams.find((t) => t.id === newTeamId) || teams[0];

    try {
      const res = await fetch('/api/people', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          email: newEmail.trim(),
          role: newRole.trim() || 'Software Engineer',
          teamId: selectedTeam?.id || 'team-be',
          teamName: selectedTeam?.name || 'Backend Engineering',
          availability: newAvailability,
          responsibilities: newResponsibility ? [newResponsibility.trim()] : [],
          defaultResponsibility: newResponsibility.trim() || 'Core module engineering',
        }),
      });
      const json = await res.json();
      if (json.success) {
        setPeople((prev) => [json.data, ...prev]);
        setShowAddModal(false);
        resetAddForm();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (person: Person) => {
    setEditingPerson(person);
    setEditName(person.name);
    setEditEmail(person.email);
    setEditRole(person.role);
    setEditTeamId(person.teamId || teams[0]?.id || '');
    setEditAvailability(person.availability || 'AVAILABLE');
    setEditResponsibility(person.defaultResponsibility || person.responsibilities?.[0] || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPerson || !editName.trim() || !editEmail.trim()) return;

    const selectedTeam = teams.find((t) => t.id === editTeamId);

    try {
      const res = await fetch(`/api/people/${editingPerson.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName.trim(),
          email: editEmail.trim(),
          role: editRole.trim(),
          teamId: selectedTeam?.id || editingPerson.teamId,
          teamName: selectedTeam?.name || editingPerson.teamName,
          availability: editAvailability,
          defaultResponsibility: editResponsibility.trim(),
          responsibilities: [editResponsibility.trim()],
        }),
      });
      const json = await res.json();
      if (json.success) {
        setPeople((prev) => prev.map((p) => (p.id === editingPerson.id ? json.data : p)));
        setEditingPerson(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/people/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setPeople((prev) => prev.filter((p) => p.id !== deleteTarget.id));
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
    setNewEmail('');
    setNewRole('');
    setNewAvailability('AVAILABLE');
    setNewResponsibility('');
  };

  const filteredPeople = people.filter((p) => {
    if (teamFilter === 'ALL') return true;
    return p.teamId === teamFilter;
  });

  const paginatedPeople = filteredPeople.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
            <Users className="w-4 h-4" />
            <span>Personnel & Responsibilities</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Team Members & Stakeholders Directory
          </h1>
          <p className="text-xs text-secondary-color">
            Engineers, QA leads, and business stakeholders assigned to delivery stages and waiting-for blockers.
          </p>
        </div>

        <button
          onClick={() => {
            resetAddForm();
            setShowAddModal(true);
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-brand text-white font-medium text-xs hover:opacity-90 transition-opacity shrink-0 cursor-pointer shadow-xs"
        >
          <UserPlus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Member</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-subtle">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-color">Team:</span>
          <select
            value={teamFilter}
            onChange={(e) => {
              setTeamFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-8 px-2 rounded-lg border border-subtle bg-surface text-primary-color text-xs outline-none focus:border-brand"
          >
            <option value="ALL">All Teams ({people.length})</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs font-mono text-muted-color">
          Showing {paginatedPeople.length} of {filteredPeople.length} members
        </span>
      </div>

      {/* People Grid */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            <div className="py-12 text-center text-xs text-secondary-color col-span-3">
              Loading team directory...
            </div>
          ) : paginatedPeople.length === 0 ? (
            <div className="py-12 text-center text-xs text-secondary-color col-span-3">
              No team members found.
            </div>
          ) : (
            paginatedPeople.map((person) => (
              <div
                key={person.id}
                className="p-5 rounded-xl border border-subtle bg-surface hover:border-hover transition-all flex flex-col justify-between space-y-4 shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-brand/10 text-brand font-bold text-xs flex items-center justify-center border border-brand/20 shrink-0">
                        {person.name
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-primary-color">{person.name}</h4>
                        <span className="text-[11px] text-muted-color block">{person.role}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => startEdit(person)}
                        className="p-1.5 rounded-lg text-secondary-color hover:text-primary-color hover:bg-surface-elevated transition-colors"
                        title="Edit Member"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-brand" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(person)}
                        className="p-1.5 rounded-lg text-muted-color hover:text-rose-400 hover:bg-surface-elevated transition-colors cursor-pointer"
                        title="Delete Member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-subtle text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-muted-color">Functional Team:</span>
                      <span className="text-primary-color font-medium">{person.teamName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-muted-color">Email:</span>
                      <span className="text-secondary-color font-mono truncate max-w-[160px]">{person.email}</span>
                    </div>
                    <div className="text-[11px] text-secondary-color pt-1">
                      <strong className="text-muted-color block">Primary Responsibility:</strong>
                      <span>{person.defaultResponsibility || person.responsibilities?.[0] || 'Core deliverable execution'}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-subtle flex items-center justify-between text-[11px]">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border ${
                      person.availability === 'AVAILABLE'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : person.availability === 'BUSY'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    {person.availability || 'AVAILABLE'}
                  </span>
                  <span className="text-muted-color font-mono">
                    {person.activeStoryIds?.length || 0} active stories
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {filteredPeople.length > pageSize && (
          <Pagination
            currentPage={currentPage}
            totalPages={Math.max(1, Math.ceil(filteredPeople.length / pageSize))}
            totalItems={filteredPeople.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[6, 9, 12, 18]}
          />
        )}
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">Add Team Member</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePerson} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Full Name</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., Sarah Chen"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Email Address</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="sarah.chen@company.com"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Role / Title</label>
                  <input
                    type="text"
                    required
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="e.g., Staff Security Architect"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Functional Team</label>
                  <select
                    value={newTeamId}
                    onChange={(e) => setNewTeamId(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Availability</label>
                <select
                  value={newAvailability}
                  onChange={(e) => setNewAvailability(e.target.value as any)}
                  className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="BUSY">Busy</option>
                  <option value="OOF">Out of Office</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Primary Responsibility</label>
                <textarea
                  rows={2}
                  value={newResponsibility}
                  onChange={(e) => setNewResponsibility(e.target.value)}
                  placeholder="e.g., Passkeys FIDO2 signoff, InfoSec architecture approvals"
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
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingPerson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Edit2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">Edit Team Member</h3>
              </div>
              <button
                onClick={() => setEditingPerson(null)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Email Address</label>
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Role / Title</label>
                  <input
                    type="text"
                    required
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Functional Team</label>
                  <select
                    value={editTeamId}
                    onChange={(e) => setEditTeamId(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Availability</label>
                <select
                  value={editAvailability}
                  onChange={(e) => setEditAvailability(e.target.value as any)}
                  className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="BUSY">Busy</option>
                  <option value="OOF">Out of Office</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Primary Responsibility</label>
                <textarea
                  rows={2}
                  value={editResponsibility}
                  onChange={(e) => setEditResponsibility(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setEditingPerson(null)}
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
        title="Remove Team Member"
        message="Are you sure you want to remove this person from the organization directory? Existing story owner assignments will remain as historical logs."
        itemName={deleteTarget?.name}
        itemType="Team Member"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
