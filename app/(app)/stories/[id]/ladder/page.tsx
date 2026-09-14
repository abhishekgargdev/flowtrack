'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { UserStory, StoryStage } from '@/types';
import { StoryLadder } from '@/components/stories/story-ladder';
import { ArrowLeft, Layers, GitBranch } from 'lucide-react';

export default function StoryLadderPage() {
  const params = useParams();
  const id = params?.id as string;
  const [story, setStory] = useState<UserStory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetch(`/api/stories/${id}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.success) setStory(data.data);
        })
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleStageUpdate = (stageId: string, updates: Partial<StoryStage>) => {
    if (!story) return;
    const updatedStages = (story.stages || []).map((s) => (s.id === stageId ? { ...s, ...updates } : s));
    setStory({ ...story, stages: updatedStages });
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-secondary-color">Loading Story Ladder...</div>;
  }

  if (!story) {
    return (
      <div className="py-20 text-center text-xs text-secondary-color">
        Story not found.{' '}
        <Link href="/stories" className="text-brand underline">
          Return to stories
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href={`/stories/${story.id}`}
          className="flex items-center gap-1.5 text-xs text-secondary-color hover:text-primary-color"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Story Detail ({story.storyId})</span>
        </Link>
        <span className="text-xs font-mono text-muted-color">Delivery Command Ladder</span>
      </div>

      <div className="p-5 rounded-2xl border border-subtle bg-surface space-y-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-brand">{story.storyId}</span>
          <span className="text-sm font-semibold text-primary-color">{story.title}</span>
        </div>
        <p className="text-xs text-secondary-color">
          Full 12-stage sequential delivery lifecycle from partner scoping to live cutover.
        </p>
      </div>

      <div className="rounded-xl border border-subtle bg-surface p-6 shadow-sm">
        <StoryLadder
          stages={story.stages || []}
          storyId={story.id}
          storyNumber={story.storyId}
          onStageUpdate={handleStageUpdate}
        />
      </div>
    </div>
  );
}
