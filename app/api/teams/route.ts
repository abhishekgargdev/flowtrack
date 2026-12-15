import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const teams = await dataStore.getTeams(session.userId);
    return NextResponse.json({ success: true, data: teams });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch teams' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const body = await req.json();
    if (!body.name || !body.code || !body.lead) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Team name, code, and lead are required fields',
          },
        },
        { status: 400 }
      );
    }

    const newTeam = await dataStore.createTeam(session.userId, {
      name: body.name.trim(),
      code: body.code.trim().toUpperCase(),
      lead: body.lead.trim(),
      description: body.description || '',
      color: body.color || 'blue',
      active: body.active !== undefined ? body.active : true,
    });

    return NextResponse.json(
      { success: true, data: newTeam, message: `Functional team ${newTeam.name} created successfully` },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to create team' } },
      { status: 500 }
    );
  }
}
