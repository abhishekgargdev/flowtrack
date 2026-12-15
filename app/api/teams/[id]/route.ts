import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { id } = await params;
    const team = await dataStore.getTeamById(session.userId, id);
    if (!team) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Functional team not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: team });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to retrieve team' } },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { id } = await params;
    const body = await request.json();
    const updated = await dataStore.updateTeam(session.userId, id, body);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Functional team not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      data: updated,
      message: `Team ${updated.name} updated successfully`,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to update team' } },
      { status: 500 }
    );
  }
}

export const PUT = PATCH;

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { id } = await params;
    const deleted = await dataStore.deleteTeam(session.userId, id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Functional team not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      message: 'Functional team removed successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to delete team' } },
      { status: 500 }
    );
  }
}
