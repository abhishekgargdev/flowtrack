'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { UserStory, Ticket, Priority, StoryStatus } from '@/types';
import { HealthBadge, PriorityBadge, StatusBadge, EnvironmentBadge } from '@/components/shared/badges';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Pagination } from '@/components/shared/pagination';
import {
  Briefcase,
  AlertTriangle,
  Clock,
  ShieldAlert,
  ArrowRight,
  SunMedium,
  ListTodo,
  CheckCircle2,
  Calendar,
  Rocket,
  Plus,
  Edit2,
  Trash2,
  X,
  Ticket as TicketIcon,
} from 'lucide-react';

export default function MyWorkPage() {
  const [stories, setStories] = useState<UserStory[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  // Add Ticket state
  const [showAddTicket, setShowAddTicket] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('HIGH');
  const [newStoryTitle, setNewStoryTitle] = useState('');
  const [newStageName, setNewStageName] = useState('Development');

  // Edit Ticket state
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('HIGH');
  const [editStatus, setEditStatus] = useState<StoryStatus>('IN_PROGRESS');
  const [editStageName, setEditStageName] = useState('');

  // Delete Ticket state
  const [deleteTarget, setDeleteTarget] = useState<Ticket | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination for tickets
  const [ticketPage, setTicketPage] = useState(1);
  const [ticketPageSize, setTicketPageSize] = useState(4);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/stories').then((r) => r.json()),
      fetch('/api/tickets').then((r) => r.json()),
    ])
      .then(([storyRes, ticketRes]) => {
        if (!active) return;
        if (storyRes.success) setStories(storyRes.data);
        if (ticketRes.success) setTickets(ticketRes.data);
      })
      .catch(console.error)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          priority: newPriority,
          storyTitle: newStoryTitle.trim() || 'Active Story',
          stageName: newStageName.trim(),
        }),
      });
      const json = await res.json();
      if (json.success) {
        setTickets((prev) => [json.data, ...prev]);
        setShowAddTicket(false);
        setNewTitle('');
        setNewStoryTitle('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (t: Ticket) => {
    setEditingTicket(t);
    setEditTitle(t.title);
    setEditPriority(t.priority);
    setEditStatus(t.status);
    setEditStageName(t.stageName || 'Development');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTicket || !editTitle.trim()) return;

    try {
      const res = await fetch(`/api/tickets/${editingTicket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle.trim(),
          priority: editPriority,
          status: editStatus,
          stageName: editStageName.trim(),
        }),
      });
      const json = await res.json();
      if (json.success) {
        setTickets((prev) => prev.map((t) => (t.id === editingTicket.id ? json.data : t)));
        setEditingTicket(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const confirmDeleteTicket = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/tickets/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        setTickets((prev) => prev.filter((t) => t.id !== deleteTarget.id));
        setDeleteTarget(null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const overdueStories = stories.filter((s) => s.delayDays > 0 && s.status !== 'COMPLETED');
  const blockedStories = stories.filter((s) => s.status === 'BLOCKED' || s.health === 'BLOCKED');
  const waitingStories = stories.filter((s) => s.waitingFor && s.status !== 'COMPLETED');
  const activeStories = stories.filter((s) => s.status === 'IN_PROGRESS');

  const paginatedTickets = tickets.slice(
    (ticketPage - 1) * ticketPageSize,
    ticketPage * ticketPageSize
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-subtle bg-surface shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-brand mb-1">
            <Briefcase className="w-4 h-4" />
            <span>Execution Queue</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-primary-color">
            My Work Command Center
          </h1>
          <p className="text-xs text-secondary-color">
            Actionable items assigned to you. Resolve blockers and push stories to the next environment.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/my-day"
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-brand text-white font-medium text-xs hover:opacity-90 transition-opacity shrink-0 shadow-xs"
          >
            <SunMedium className="w-4 h-4" />
            <span>Today&apos;s Planner</span>
          </Link>
        </div>
      </div>

      {/* Tickets Work Item Section (Full CRUD) */}
      <div className="rounded-xl border border-subtle bg-surface p-5 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-subtle">
          <div className="flex items-center gap-2">
            <TicketIcon className="w-4 h-4 text-brand" />
            <h2 className="text-base font-semibold text-primary-color">
              Assigned Tickets & Work Items
            </h2>
            <span className="text-xs font-mono text-muted-color">({tickets.length} total)</span>
          </div>

          <button
            onClick={() => setShowAddTicket(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-medium hover:opacity-90 transition-opacity shrink-0 cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>New Ticket</span>
          </button>
        </div>

        {/* Tickets List */}
        <div className="divide-y divide-subtle">
          {loading ? (
            <div className="py-8 text-center text-xs text-secondary-color">Loading tickets...</div>
          ) : paginatedTickets.length === 0 ? (
            <div className="py-8 text-center text-xs text-secondary-color">
              No tickets assigned. Click &quot;New Ticket&quot; to log work.
            </div>
          ) : (
            paginatedTickets.map((t) => (
              <div
                key={t.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:bg-surface-subtle transition-colors group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-brand">{t.ticketId}</span>
                    <span className="font-medium text-primary-color">{t.title}</span>
                    <span className="text-[11px] text-muted-color">· {t.stageName}</span>
                  </div>
                  <div className="text-[11px] text-secondary-color flex items-center gap-2">
                    <span>Story: {t.storyTitle}</span>
                    <span>·</span>
                    <span>Owner: {t.ownerName}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 justify-end">
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />

                  <div className="flex items-center gap-1 pl-2 border-l border-subtle">
                    <button
                      onClick={() => startEdit(t)}
                      className="p-1.5 rounded-lg text-secondary-color hover:text-brand hover:bg-surface-elevated transition-colors"
                      title="Edit Ticket"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(t)}
                      className="p-1.5 rounded-lg text-muted-color hover:text-rose-400 hover:bg-surface-elevated transition-colors cursor-pointer"
                      title="Delete Ticket"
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
        {tickets.length > ticketPageSize && (
          <div className="pt-2">
            <Pagination
              currentPage={ticketPage}
              totalPages={Math.max(1, Math.ceil(tickets.length / ticketPageSize))}
              totalItems={tickets.length}
              pageSize={ticketPageSize}
              onPageChange={setTicketPage}
              onPageSizeChange={setTicketPageSize}
              pageSizeOptions={[4, 6, 8]}
            />
          </div>
        )}
      </div>

      {/* Grid of Actionable Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Overdue Work */}
        <div className="rounded-xl border border-rose-500/30 bg-surface p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-subtle">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <h3 className="text-sm font-semibold text-primary-color">
                Overdue Work Items ({overdueStories.length})
              </h3>
            </div>
            <span className="text-xs font-mono text-rose-400 font-semibold">Immediate Priority</span>
          </div>

          <div className="space-y-2">
            {overdueStories.length === 0 ? (
              <p className="text-xs text-secondary-color py-4 text-center">No overdue stories!</p>
            ) : (
              overdueStories.map((story) => (
                <div key={story.id} className="p-3 rounded-lg border border-subtle bg-surface-subtle space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <Link href={`/stories/${story.id}`} className="font-mono font-semibold text-brand hover:underline">
                      {story.storyId}
                    </Link>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-400">
                      +{story.delayDays} days delay
                    </span>
                  </div>
                  <div className="font-medium text-primary-color">{story.title}</div>
                  <div className="flex items-center justify-between text-[11px] text-muted-color pt-1 border-t border-subtle">
                    <span>Current: <strong>{story.currentStageName}</strong></span>
                    <Link href={`/stories/${story.id}/ladder`} className="text-brand hover:underline flex items-center gap-1">
                      <span>Inspect Ladder</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Blocked Items */}
        <div className="rounded-xl border border-amber-500/30 bg-surface p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-subtle">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-primary-color">
                Blocked Items ({blockedStories.length})
              </h3>
            </div>
            <span className="text-xs font-mono text-amber-400 font-semibold">Needs Unblocking</span>
          </div>

          <div className="space-y-2">
            {blockedStories.length === 0 ? (
              <p className="text-xs text-secondary-color py-4 text-center">No stories currently blocked!</p>
            ) : (
              blockedStories.map((story) => (
                <div key={story.id} className="p-3 rounded-lg border border-subtle bg-surface-subtle space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <Link href={`/stories/${story.id}`} className="font-mono font-semibold text-brand hover:underline">
                      {story.storyId}
                    </Link>
                    <HealthBadge health="BLOCKED" />
                  </div>
                  <div className="font-medium text-primary-color">{story.title}</div>
                  {story.waitingFor && (
                    <div className="p-2 rounded bg-amber-500/10 text-amber-300 text-[11px]">
                      Waiting on: <strong>{story.waitingFor.who}</strong> ({story.waitingFor.reason})
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Next Actions */}
        <div className="rounded-xl border border-subtle bg-surface p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-subtle">
            <div className="flex items-center gap-2">
              <ListTodo className="w-4 h-4 text-brand" />
              <h3 className="text-sm font-semibold text-primary-color">
                Next Actions on Active Stories ({activeStories.length})
              </h3>
            </div>
          </div>

          <div className="space-y-2">
            {activeStories.slice(0, 4).map((story) => (
              <div key={story.id} className="p-3 rounded-lg border border-subtle bg-surface-subtle space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-brand font-semibold">{story.storyId}</span>
                  <span className="text-muted-color font-mono">{story.progress}%</span>
                </div>
                <div className="font-semibold text-primary-color">{story.nextAction?.title}</div>
                <div className="text-[11px] text-secondary-color flex items-center justify-between pt-1 border-t border-subtle">
                  <span>{story.nextAction?.items?.filter((i) => i.completed).length || 0} of {story.nextAction?.items?.length || 0} sub-tasks complete</span>
                  <Link href={`/stories/${story.id}`} className="text-brand hover:underline">
                    Execute
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Waiting For Others */}
        <div className="rounded-xl border border-subtle bg-surface p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-subtle">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-semibold text-primary-color">
                Waiting on Stakeholders ({waitingStories.length})
              </h3>
            </div>
            <Link href="/reminders" className="text-xs text-brand hover:underline">
              Reminders
            </Link>
          </div>

          <div className="space-y-2">
            {waitingStories.slice(0, 4).map((story) => (
              <div key={story.id} className="p-3 rounded-lg border border-subtle bg-surface-subtle space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-brand font-semibold">{story.storyId}</span>
                  <span className="text-sky-400 font-medium">Awaiting response</span>
                </div>
                <p className="font-medium text-primary-color">{story.waitingFor?.who}</p>
                <p className="text-[11px] text-secondary-color">{story.waitingFor?.reason}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Ticket Modal */}
      {showAddTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Plus className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">Create New Ticket</h3>
              </div>
              <button
                onClick={() => setShowAddTicket(false)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Ticket Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Implement WebAuthn biometric challenge callback"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Stage</label>
                  <input
                    type="text"
                    value={newStageName}
                    onChange={(e) => setNewStageName(e.target.value)}
                    placeholder="Development"
                    className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Associated Story Title</label>
                <input
                  type="text"
                  value={newStoryTitle}
                  onChange={(e) => setNewStoryTitle(e.target.value)}
                  placeholder="e.g., US-1042 Passkeys Multi-Device"
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setShowAddTicket(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-subtle bg-surface-subtle hover:bg-surface-elevated text-secondary-color"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-brand text-white hover:opacity-90"
                >
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Ticket Modal */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-subtle bg-surface p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-subtle">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-brand/10 text-brand">
                  <Edit2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-semibold text-primary-color">Edit Ticket</h3>
              </div>
              <button
                onClick={() => setEditingTicket(null)}
                className="p-1 rounded-lg text-secondary-color hover:text-primary-color"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Title</label>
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

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-secondary-color">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as StoryStatus)}
                    className="w-full h-9 px-2 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                  >
                    <option value="NOT_STARTED">Not Started</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="BLOCKED">Blocked</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-secondary-color">Stage</label>
                <input
                  type="text"
                  value={editStageName}
                  onChange={(e) => setEditStageName(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-subtle bg-surface-subtle text-primary-color text-xs outline-none focus:border-brand"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-subtle">
                <button
                  type="button"
                  onClick={() => setEditingTicket(null)}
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

      {/* Delete Ticket Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Ticket"
        message="Are you sure you want to delete this work item ticket? This action cannot be undone."
        itemName={deleteTarget ? `${deleteTarget.ticketId}: ${deleteTarget.title}` : undefined}
        itemType="Ticket"
        isLoading={isDeleting}
        onConfirm={confirmDeleteTicket}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
