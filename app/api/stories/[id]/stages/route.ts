import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { id } = await params;
    const story = await dataStore.getStoryById(session.userId, id);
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
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { id } = await params;
    const story = await dataStore.getStoryById(session.userId, id);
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

    const newStage = await dataStore.createStage(session.userId, story.id, body);
    if (!newStage) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'User Story not found' } },
        { status: 404 }
      );
    }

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
