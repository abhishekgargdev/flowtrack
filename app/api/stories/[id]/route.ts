import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const story = await dataStore.getStoryById(id);
    if (!story) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'User Story not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: story });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to retrieve user story' } },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const updated = await dataStore.updateStory(id, body);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'User Story not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      data: updated,
      message: `User Story ${updated.storyId} updated successfully`,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to update user story' } },
      { status: 500 }
    );
  }
}

export const PUT = PATCH;

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const deleted = await dataStore.deleteStory(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'User Story not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      message: 'User Story deleted successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to delete user story' } },
      { status: 500 }
    );
  }
}
