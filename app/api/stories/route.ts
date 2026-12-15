import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { StoryStatus, Priority, HealthStatus } from '@/types';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { searchParams } = new URL(req.url);
    const status = (searchParams.get('status') as StoryStatus) || undefined;
    const priority = (searchParams.get('priority') as Priority) || undefined;
    const health = (searchParams.get('health') as HealthStatus) || undefined;
    const teamId = searchParams.get('teamId') || undefined;
    const releaseId = searchParams.get('releaseId') || undefined;
    const search = searchParams.get('search') || undefined;

    const stories = await dataStore.getStories(session.userId, { status, priority, health, teamId, releaseId, search });
    return NextResponse.json({
      success: true,
      data: stories,
      count: stories.length,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch user stories' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const body = await req.json();
    if (!body.title || body.title.trim().length < 3) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Story title is required and must be at least 3 characters',
          },
        },
        { status: 400 }
      );
    }

    const story = await dataStore.createStory(session.userId, body);
    return NextResponse.json(
      {
        success: true,
        data: story,
        message: `User Story ${story.storyId} created with standard delivery stages`,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to create user story' } },
      { status: 500 }
    );
  }
}
