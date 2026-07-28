'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Layers, GitBranch, Zap, Users2, ArrowRight } from 'lucide-react';

interface SearchResultGroup {
  stories: { id: string; storyId: string; title: string; progress: number }[];
  stages: { storyId: string; storyNumber: string; stageName: string; status: string; environment?: string }[];
  tickets: { id: string; ticketId: string; title: string; storyTitle: string }[];
  quickTasks: { id: string; taskId: string; title: string; status: string }[];
  people: { id: string; name: string; role: string; teamName: string }[];
  teams: { id: string; name: string; code: string }[];
}

export function CommandPalette({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultGroup | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClose = React.useCallback(() => {
    setQuery('');
    setResults(null);
    onClose();
  }, [onClose]);

  // Global Cmd+K / Ctrl+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) {
          handleClose();
        } else {
          inputRef.current?.focus();
        }
      }
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) return;

    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const json = await res.json();
        if (active && json.success) {
          setResults(json.data);
        }
      } catch (err) {
        console.error('Search error', err);
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  if (!isOpen) return null;

  const navigateTo = (url: string) => {
    handleClose();
    router.push(url);
  };

  const hasAnyResults =
    results &&
    (results.stories.length > 0 ||
      results.stages.length > 0 ||
      results.tickets.length > 0 ||
      results.quickTasks.length > 0 ||
      results.people.length > 0 ||
      results.teams.length > 0);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-100">
      <div className="w-full max-w-2xl rounded-xl border border-subtle bg-surface shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
        {/* Search Input */}
        <div className="flex items-center px-4 border-b border-subtle h-12 gap-3 bg-surface-subtle">
          <Search className="w-4 h-4 text-secondary-color shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!e.target.value.trim()) setResults(null);
            }}
            placeholder="Search stories (e.g. US-1042), stages, tickets, teams, people..."
            className="w-full bg-transparent text-sm text-primary-color placeholder:text-muted-color outline-none"
          />
          {loading && <span className="text-xs text-muted-color animate-pulse">Searching...</span>}
          {query && (
            <button
              onClick={() => {
                setQuery('');
                setResults(null);
              }}
              className="p-1 text-muted-color hover:text-primary-color"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Results Container */}
        <div className="overflow-y-auto p-3 space-y-4">
          {!query && (
            <div className="py-8 text-center text-xs text-secondary-color space-y-2">
              <p>Type to search across the entire FlowTrack delivery workspace.</p>
              <div className="flex justify-center gap-2 text-muted-color">
                <span className="px-2 py-0.5 rounded bg-surface-elevated border border-subtle">US-1042</span>
                <span className="px-2 py-0.5 rounded bg-surface-elevated border border-subtle">N2P Testing</span>
                <span className="px-2 py-0.5 rounded bg-surface-elevated border border-subtle">Backend Engineering</span>
              </div>
            </div>
          )}

          {query && !loading && !hasAnyResults && (
            <div className="py-10 text-center text-xs text-secondary-color">
              No results found for &ldquo;{query}&rdquo;.
            </div>
          )}

          {results?.stories && results.stories.length > 0 && (
            <div>
              <div className="text-[11px] font-mono text-muted-color uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3 h-3 text-brand" />
                <span>User Stories</span>
              </div>
              <div className="space-y-1">
                {results.stories.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => navigateTo(`/stories/${s.id}`)}
                    className="w-full text-left px-3 py-2 rounded-lg bg-surface-subtle hover:bg-surface-elevated border border-subtle hover:border-hover flex items-center justify-between text-xs transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-semibold text-brand">{s.storyId}</span>
                      <span className="text-primary-color font-medium">{s.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-color font-mono">{s.progress}%</span>
                      <ArrowRight className="w-3.5 h-3.5 text-muted-color group-hover:text-primary-color group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results?.stages && results.stages.length > 0 && (
            <div>
              <div className="text-[11px] font-mono text-muted-color uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1.5">
                <GitBranch className="w-3 h-3 text-emerald-400" />
                <span>Delivery Stages</span>
              </div>
              <div className="space-y-1">
                {results.stages.map((st, i) => (
                  <button
                    key={i}
                    onClick={() => navigateTo(`/stories/${st.storyId}/ladder`)}
                    className="w-full text-left px-3 py-2 rounded-lg bg-surface-subtle hover:bg-surface-elevated border border-subtle hover:border-hover flex items-center justify-between text-xs transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-secondary-color">{st.storyNumber}</span>
                      <span className="text-muted-color">→</span>
                      <span className="text-primary-color font-medium">{st.stageName}</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-surface border border-subtle text-muted-color">
                      {st.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results?.teams && results.teams.length > 0 && (
            <div>
              <div className="text-[11px] font-mono text-muted-color uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1.5">
                <Users2 className="w-3 h-3 text-indigo-400" />
                <span>Functional Teams</span>
              </div>
              <div className="space-y-1">
                {results.teams.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => navigateTo('/teams')}
                    className="w-full text-left px-3 py-2 rounded-lg bg-surface-subtle hover:bg-surface-elevated border border-subtle hover:border-hover flex items-center justify-between text-xs transition-colors cursor-pointer"
                  >
                    <span className="text-primary-color font-medium">{t.name}</span>
                    <span className="font-mono text-[11px] text-brand">{t.code}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results?.quickTasks && results.quickTasks.length > 0 && (
            <div>
              <div className="text-[11px] font-mono text-muted-color uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1.5">
                <Zap className="w-3 h-3 text-amber-400" />
                <span>Quick Tasks</span>
              </div>
              <div className="space-y-1">
                {results.quickTasks.map((qt) => (
                  <button
                    key={qt.id}
                    onClick={() => navigateTo('/quick-tasks')}
                    className="w-full text-left px-3 py-2 rounded-lg bg-surface-subtle hover:bg-surface-elevated border border-subtle hover:border-hover flex items-center justify-between text-xs transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-amber-400">{qt.taskId}</span>
                      <span className="text-primary-color">{qt.title}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 border-t border-subtle bg-surface-subtle flex items-center justify-between text-[11px] text-muted-color">
          <span>Press ESC to exit</span>
          <span>FlowTrack Global Search</span>
        </div>
      </div>
    </div>
  );
}
