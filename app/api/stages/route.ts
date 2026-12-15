import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const { searchParams } = new URL(req.url);
    const environment = searchParams.get('environment') || undefined;
    const search = searchParams.get('search') || undefined;

    const stages = await dataStore.getMasterStages(session.userId, { environment, search });
    return NextResponse.json({
      success: true,
      data: stages,
      count: stages.length,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch delivery stages catalog' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const body = await req.json();
    if (!body.name || body.name.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Delivery stage name is required',
          },
        },
        { status: 400 }
      );
    }

    const newStage = await dataStore.createMasterStage(session.userId, body);
    return NextResponse.json(
      {
        success: true,
        data: newStage,
        message: `Delivery stage ${newStage.name} created successfully`,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to create delivery stage' } },
      { status: 500 }
    );
  }
}
