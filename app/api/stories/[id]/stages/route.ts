import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const story = dataStore.getStoryById(id);
    if (!story) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'User Story not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: story.stages || [] });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch stages' } },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const story = dataStore.getStoryById(id);
    if (!story) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'User Story not found' } },
        { status: 404 }
      );
    }

    const body = await req.json();
    if (!body.name) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Stage name is required' } },
        { status: 400 }
      );
    }

    const currentStages = story.stages || [];
    const newStage = {
      id: `stage-${story.id}-${currentStages.length + 1}`,
      storyId: story.id,
      name: body.name,
      order: currentStages.length + 1,
      status: body.status || 'NOT_STARTED',
      ownerId: body.ownerId || story.primaryOwnerId,
      ownerName: body.ownerName || story.primaryOwnerName,
      teamId: body.teamId || story.teamId,
      teamName: body.teamName || story.teamName,
      plannedStart: body.plannedStart || new Date().toISOString().split('T')[0],
      plannedEnd: body.plannedEnd || new Date().toISOString().split('T')[0],
      delayDays: 0,
      environment: body.environment || 'NONE',
      branch: body.branch || story.storyBranch,
      productUrl: body.productUrl,
      prNumber: body.prNumber,
      prUrl: body.prUrl,
      prTitle: body.prTitle,
      prStatus: body.prStatus || 'OPEN',
      checklist: body.checklist || [],
    };

    currentStages.push(newStage);
    dataStore.updateStory(story.id, { stages: currentStages });

    return NextResponse.json(
      { success: true, data: newStage, message: `Stage ${newStage.name} added to ${story.storyId}` },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to add stage' } },
      { status: 500 }
    );
  }
}
