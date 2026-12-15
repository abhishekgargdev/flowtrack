import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { StoryStatus } from '@/types';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { searchParams } = new URL(req.url);
    const storyId = searchParams.get('storyId') || undefined;
    const stageId = searchParams.get('stageId') || undefined;
    const status = (searchParams.get('status') as StoryStatus) || undefined;

    const tickets = await dataStore.getTickets(session.userId, { storyId, stageId, status });
    return NextResponse.json({ success: true, data: tickets });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch tickets' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const body = await req.json();
    if (!body.title) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Ticket title is required' } },
        { status: 400 }
      );
    }
    const ticket = await dataStore.createTicket(session.userId, body);
    return NextResponse.json(
      { success: true, data: ticket, message: `Ticket ${ticket.ticketId} created successfully` },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to create ticket' } },
      { status: 500 }
    );
  }
}
