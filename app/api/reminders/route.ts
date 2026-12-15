import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { generateReminderMessages } from '@/lib/calculations';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const reminders = await dataStore.getReminders(session.userId);
    return NextResponse.json({ success: true, data: reminders });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch reminders' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const body = await req.json();
    if (!body.title || !body.recipientName) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Title and recipient are required' } },
        { status: 400 }
      );
    }

    const messages = generateReminderMessages({
      storyNumber: body.storyNumber || 'Task Item',
      stageName: body.stageName || 'Deliverable',
      recipientName: body.recipientName,
      plannedEnd: body.reminderDate || new Date().toISOString().split('T')[0],
      daysLate: body.daysLate || 0,
    });

    const reminder = await dataStore.createReminder(session.userId, {
      ...body,
      generatedMessages: messages,
    });

    return NextResponse.json(
      { success: true, data: reminder, message: 'Follow-up reminder and copy templates generated' },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to create reminder' } },
      { status: 500 }
    );
  }
}
