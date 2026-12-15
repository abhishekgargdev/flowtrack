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
    const env = await dataStore.getEnvironmentById(session.userId, id);
    if (!env) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Environment not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: env });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to retrieve environment' } },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { id } = await params;
    const body = await req.json();
    const updated = await dataStore.updateEnvironment(session.userId, id, body);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Environment not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      data: updated,
      message: `Environment ${updated.name} updated successfully`,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to update environment' } },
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
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { id } = await params;
    const deleted = await dataStore.deleteEnvironment(session.userId, id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Environment not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      message: 'Environment deleted successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to delete environment' } },
      { status: 500 }
    );
  }
}
