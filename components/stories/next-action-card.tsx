'use client';

import React, { useState } from 'react';
import { NextAction, ChecklistItem } from '@/types';
import { CheckCircle2, ListTodo, SunMedium, Plus, Check } from 'lucide-react';

interface NextActionCardProps {
  storyId: string;
  storyNumber?: string;
  nextAction?: NextAction;
  onUpdate?: (updated: NextAction) => void;
}

export function NextActionCard({
  storyId,
  storyNumber = '',
  nextAction = { title: 'Pending Next Actions', items: [] },
  onUpdate,
}: NextActionCardProps) {
  const [items, setItems] = useState<ChecklistItem[]>(nextAction.items || []);
  const [addedToMyDay, setAddedToMyDay] = useState(false);
  const [newItemText, setNewItemText] = useState('');
  const [showInput, setShowInput] = useState(false);

  const toggleItem = async (id: string) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, completed: !item.completed, completedAt: !item.completed ? new Date().toISOString() : undefined } : item
    );
    setItems(updated);
    const updatedAction = { ...nextAction, items: updated };
    if (onUpdate) onUpdate(updatedAction);

    try {
      await fetch(`/api/stories/${storyId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nextAction: updatedAction }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    const newItem: ChecklistItem = {
      id: `na-${Date.now()}`,
      text: newItemText.trim(),
      completed: false,
    };
    const updated = [...items, newItem];
    setItems(updated);
    setNewItemText('');
    setShowInput(false);
    const updatedAction = { ...nextAction, items: updated };
    if (onUpdate) onUpdate(updatedAction);

    try {
      await fetch(`/api/stories/${storyId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nextAction: updatedAction }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddToMyDay = async () => {
    try {
      const res = await fetch('/api/daily-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `${storyNumber}: ${nextAction.title}`,
          storyId,
          storyNumber,
          timeBlock: 'MORNING',
          priority: 'CRITICAL',
          estimatedMinutes: 45,
          checklist: items,
          isFocusTarget: true,
        }),
      });
      if (res.ok) {
        setAddedToMyDay(true);
        setTimeout(() => setAddedToMyDay(false), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const completedCount = items.filter((i) => i.completed).length;

  return (
    <div className="rounded-xl border border-brand/30 bg-surface-elevated p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-subtle">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-md bg-brand/10 text-brand">
            <ListTodo className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-primary-color uppercase tracking-wider">
              Next Action
            </h4>
            <div className="text-sm font-medium text-primary-color mt-0.5">
              {nextAction.title || 'Execute current stage tasks'}
            </div>
          </div>
        </div>

        <button
          onClick={handleAddToMyDay}
          disabled={addedToMyDay}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
            addedToMyDay
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : 'border border-subtle bg-surface text-secondary-color hover:text-primary-color hover:border-brand'
          }`}
          title="Import to your daily personal task list"
        >
          {addedToMyDay ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added to My Day</span>
            </>
          ) : (
            <>
              <SunMedium className="w-3.5 h-3.5 text-brand" />
              <span>Add to My Day</span>
            </>
          )}
        </button>
      </div>

      {/* Progress */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] text-secondary-color">
          <span>Action Checklist</span>
          <span className="font-mono">
            {completedCount} / {items.length} completed
          </span>
        </div>
        <div className="w-full h-1.5 bg-surface rounded-full overflow-hidden">
          <div
            className="h-full bg-brand transition-all duration-300"
            style={{
              width: `${items.length > 0 ? (completedCount / items.length) * 100 : 0}%`,
            }}
          />
        </div>
      </div>

      {/* Checklist items */}
      <div className="space-y-1.5 pt-1">
        {items.map((item) => (
          <label
            key={item.id}
            className="flex items-start gap-2.5 p-2 rounded-lg bg-surface hover:bg-surface-subtle border border-subtle cursor-pointer transition-colors"
          >
            <input
              type="checkbox"
              checked={item.completed}
              onChange={() => toggleItem(item.id)}
              className="w-4 h-4 mt-0.5 rounded border-subtle bg-surface text-brand focus:ring-brand"
            />
            <span
              className={`text-xs leading-relaxed ${
                item.completed ? 'line-through text-muted-color' : 'text-primary-color'
              }`}
            >
              {item.text}
            </span>
          </label>
        ))}

        {showInput ? (
          <form onSubmit={handleAddItem} className="flex gap-2 pt-1">
            <input
              type="text"
              autoFocus
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              placeholder="Add next checklist action..."
              className="flex-1 h-8 px-2.5 rounded border border-subtle bg-surface text-xs text-primary-color outline-none focus:border-brand"
            />
            <button
              type="submit"
              className="px-3 h-8 rounded bg-brand text-white text-xs font-medium hover:opacity-90"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowInput(false)}
              className="px-2 h-8 rounded border border-subtle text-xs text-secondary-color"
            >
              Cancel
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setShowInput(true)}
            className="flex items-center gap-1.5 text-xs text-brand hover:underline pt-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add sub-action item</span>
          </button>
        )}
      </div>
    </div>
  );
}
