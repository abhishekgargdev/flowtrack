import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';

export async function GET() {
  try {
    const deployments = await dataStore.getDeployments();
    return NextResponse.json({ success: true, data: deployments });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch deployments' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.environmentCode || !body.version) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Environment and version are required' } },
        { status: 400 }
      );
    }
    const record = await dataStore.createDeployment(body);
    return NextResponse.json(
      { success: true, data: record, message: `Deployment to ${record.environmentCode} recorded successfully` },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to record deployment' } },
      { status: 500 }
    );
  }
}
