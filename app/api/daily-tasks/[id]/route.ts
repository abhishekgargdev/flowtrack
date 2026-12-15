import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { calculateDayOverview } from '@/lib/calculations';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { id } = await params;
    const task = await dataStore.getDailyTaskById(session.userId, id);
    if (!task) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Daily task not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: task });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to retrieve task' } },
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
    const updated = await dataStore.updateDailyTask(session.userId, id, body);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Daily task not found' } },
        { status: 404 }
      );
    }

    const allTasks = await dataStore.getDailyTasks(session.userId, updated.date);
    const overview = calculateDayOverview(allTasks);

    return NextResponse.json({
      success: true,
      data: updated,
      overview,
      message: updated.completed ? 'Task marked complete! Great progress.' : 'Task updated',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to update daily task' } },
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
    const task = await dataStore.getDailyTaskById(session.userId, id);
    const date = task?.date;
    const deleted = await dataStore.deleteDailyTask(session.userId, id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Daily task not found' } },
        { status: 404 }
      );
    }

    const allTasks = await dataStore.getDailyTasks(session.userId, date);
    const overview = calculateDayOverview(allTasks);

    return NextResponse.json({
      success: true,
      overview,
      message: 'Daily task removed from today’s plan',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to delete daily task' } },
      { status: 500 }
    );
  }
}
