'use client';

import React, { useState, useEffect } from 'react';
import { Reminder, Priority } from '@/types';
import { PriorityBadge } from '@/components/shared/badges';
import { ReminderModal } from '@/components/reminders/reminder-modal';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Pagination } from '@/components/shared/pagination';
import { Bell, Copy, Check, MessageSquareText, Plus, Clock, Trash2, Edit2, X, Calendar, User } from 'lucide-react';

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReminder, setSelectedReminder] = useState<Reminder | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Add Reminder state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newRecipientName, setNewRecipientName] = useState('');
  const [newStoryNumber, setNewStoryNumber] = useState('');
  const [newStageName, setNewStageName] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('HIGH');
  const [newDate, setNewDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [newTime, setNewTime] = useState('09:30');

  // Edit Reminder state
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editRecipientName, setEditRecipientName] = useState('');
  const [editStoryNumber, setEditStoryNumber] = useState('');
  const [editStageName, setEditStageName] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('HIGH');
  const [editDate, setEditDate] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<Reminder | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  useEffect(() => {
    fetch('/api/reminders')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setReminders(data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleCreateReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newRecipientName.trim()) return;

    try {
      const res = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          recipientName: newRecipientName.trim(),
          storyNumber: newStoryNumber.trim() || undefined,
          stageName: newStageName.trim() || undefined,
          priority: newPriority,
          reminderDate: newDate,
          reminderTime: newTime,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setReminders((prev) => [json.data, ...prev]);
        setShowAddModal(false);
        resetAddForm();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (rem: Reminder) => {
    setEditingReminder(rem);
    setEditTitle(rem.title);
    setEditRecipientName(rem.recipientName);
    setEditStoryNumber(rem.storyNumber || '');
    setEditStageName(rem.stageName || '');
    setEditPriority(rem.priority);
    setEditDate(rem.reminderDate || new Date().toISOString().split('T')[0]);
    setEditDescription(rem.description || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReminder || !editTitle.trim() || !editRecipientName.trim()) return;

    try {
      const res = await fetch(`/api/reminders/${editingReminder.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle.trim(),
          recipientName: editRecipientName.trim(),
          storyNumber: editStoryNumber.trim(),
          stageName: editStageName.trim(),
          priority: editPriority,
          reminderDate: editDate,
          description: editDescription.trim(),
        }),
      });
      const json = await res.json();
      if (json.success) {
        setReminders((prev) => prev.map((r) => (r.id === editingReminder.id ? json.data : r)));
        setEditingReminder(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/reminders/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setReminders((prev) => prev.filter((r) => r.id !== deleteTarget.id));
        setDeleteTarget(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const resetAddForm = () => {
    setNewTitle('');
    setNewRecipientName('');
    setNewStoryNumber('');
    setNewStageName('');
    setNewPriority('HIGH');
    setNewDate(new Date().toISOString().split('T')[0]);
    setNewTime('09:30');
  };

  const handleQuickCopy = (rem: Reminder) => {
    navigator.clipboard.writeText(rem.generatedMessages?.professional || rem.title);
    setCopiedId(rem.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const paginatedReminders = reminders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-amber-400 mb-1">
            <Bell className="w-4 h-4" />
            <span>Communication & Escalation Engine</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            Reminders & Follow-Up Generator
          </h1>
          <p className="text-xs text-secondary-color">
            Draft and copy polite, professional, or urgent reminders for pending stages without manual writing.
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
          <span>New Reminder</span>
        </button>
      </div>

      {/* Grid of Reminders */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {loading ? (
            <div className="py-12 text-center text-xs text-secondary-color col-span-2">
              Loading reminders...
            </div>
          ) : paginatedReminders.length === 0 ? (
            <div className="py-12 text-center text-xs text-secondary-color col-span-2">
              No active reminders. Click &quot;New Reminder&quot; to schedule follow-ups.
            </div>
          ) : (
            paginatedReminders.map((rem) => (
              <div
                key={rem.id}
                className="p-5 rounded-xl border border-subtle bg-surface hover:border-hover transition-all flex flex-col justify-between space-y-4 shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {rem.storyNumber && (
                        <span className="font-mono text-xs font-bold text-brand">
                          {rem.storyNumber}
                        </span>
                      )}
                      <span className="text-[11px] text-muted-color">· {rem.stageName || 'Deliverable'}</span>
                    </div>
                    <PriorityBadge priority={rem.priority} />
                  </div>

                  <h3 className="text-sm font-semibold text-primary-color">{rem.title}</h3>

                  <div className="p-3 rounded-lg bg-surface-subtle border border-subtle text-xs text-secondary-color leading-relaxed font-sans">
                    &ldquo;{rem.generatedMessages?.professional || rem.description}&rdquo;
                  </div>
                </div>

                <div className="pt-2 border-t border-subtle flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="text-[11px] text-muted-color">
                    Recipient: <strong className="text-primary-color">{rem.recipientName}</strong>
                    {rem.reminderDate && (
                      <span className="ml-2 font-mono text-secondary-color">({rem.reminderDate})</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setSelectedReminder(rem)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-subtle bg-surface hover:bg-surface-elevated text-primary-color transition-colors text-xs"
                      title="View Tone Variants"
                    >
                      <MessageSquareText className="w-3.5 h-3.5" />
                      <span>Variants</span>
                    </button>

                    <button
                      onClick={() => handleQuickCopy(rem)}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer ${
                        copiedId === rem.id ? 'bg-emerald-600' : 'bg-brand hover:opacity-90'
                      }`}
                      title="Copy to Clipboard"
                    >
                      {copiedId === rem.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => startEdit(rem)}
                      className="p-1.5 rounded-lg text-secondary-color hover:text-primary-color hover:bg-surface-elevated transition-colors"
                      title="Edit Reminder"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-brand" />
                    </button>

                    <button
                      onClick={() => setDeleteTarget(rem)}
                      className="p-1.5 rounded-lg text-muted-color hover:text-rose-400 hover:bg-surface-elevated transition-colors cursor-pointer"
                      title="Delete Reminder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {reminders.length > pageSize && (
          <Pagination
            currentPage={currentPage}
            totalPages={Math.max(1, Math.ceil(reminders.length / pageSize))}
            totalItems={reminders.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[4, 6, 8, 12]}
          />
        )}
      </div>

      {/* New Reminder Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                  <Bell className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">Create Follow-Up Reminder</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateReminder} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Reminder Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Follow up on QA Passkeys Test Execution"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Recipient Name</label>
                  <input
                    type="text"
                    required
                    value={newRecipientName}
                    onChange={(e) => setNewRecipientName(e.target.value)}
                    placeholder="e.g., Neha Sharma"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as Priority)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Story Number (Optional)</label>
                  <input
                    type="text"
                    value={newStoryNumber}
                    onChange={(e) => setNewStoryNumber(e.target.value)}
                    placeholder="US-1042"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Stage Name (Optional)</label>
                  <input
                    type="text"
                    value={newStageName}
                    onChange={(e) => setNewStageName(e.target.value)}
                    placeholder="Business UAT"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Target Date</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Time</label>
                  <input
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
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
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-brand text-white hover:opacity-90"
                >
                  Create Reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Reminder Modal */}
      {editingReminder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Edit2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">Edit Reminder</h3>
              </div>
              <button
                onClick={() => setEditingReminder(null)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Reminder Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Recipient Name</label>
                  <input
                    type="text"
                    required
                    value={editRecipientName}
                    onChange={(e) => setEditRecipientName(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Priority</label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as Priority)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Story Number</label>
                  <input
                    type="text"
                    value={editStoryNumber}
                    onChange={(e) => setEditStoryNumber(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Stage Name</label>
                  <input
                    type="text"
                    value={editStageName}
                    onChange={(e) => setEditStageName(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Date</label>
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Custom Message / Description</label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setEditingReminder(null)}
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

      {/* Tone Variants Modal */}
      {selectedReminder && (
        <ReminderModal
          isOpen={true}
          onClose={() => setSelectedReminder(null)}
          storyNumber={selectedReminder.storyNumber || 'Task Item'}
          stageName={selectedReminder.stageName || 'Deliverable'}
          recipientName={selectedReminder.recipientName}
          plannedEnd={selectedReminder.reminderDate}
          daysLate={2}
        />
      )}

      {/* Delete Confirmation Popup */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Reminder"
        message="Are you sure you want to dismiss and delete this follow-up reminder?"
        itemName={deleteTarget?.title}
        itemType="Reminder"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
