import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const environment = searchParams.get('environment') || undefined;
    const search = searchParams.get('search') || undefined;

    const stages = await dataStore.getMasterStages({ environment, search });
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

    const newStage = await dataStore.createMasterStage(body);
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
