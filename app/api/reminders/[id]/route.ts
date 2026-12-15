import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const reminder = await dataStore.getReminderById(id);
    if (!reminder) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Reminder not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: reminder });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to retrieve reminder' } },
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
    const updated = await dataStore.updateReminder(id, body);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Reminder not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: updated, message: 'Reminder updated' });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to update reminder' } },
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
    const deleted = await dataStore.deleteReminder(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Reminder not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, message: 'Reminder deleted' });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to delete reminder' } },
      { status: 500 }
    );
  }
}
