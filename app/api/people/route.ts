import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';

export async function GET() {
  try {
    const people = await dataStore.getPeople();
    return NextResponse.json({ success: true, data: people });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch team members' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name || !body.email) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Name and email are required' } },
        { status: 400 }
      );
    }
    const person = await dataStore.createPerson(body);
    return NextResponse.json(
      { success: true, data: person, message: `Team member ${person.name} created successfully` },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to create team member' } },
      { status: 500 }
    );
  }
}
