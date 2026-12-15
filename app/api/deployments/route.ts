import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const deployments = await dataStore.getDeployments(session.userId);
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
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const body = await req.json();
    if (!body.environmentCode || !body.version) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Environment and version are required' } },
        { status: 400 }
      );
    }
    const record = await dataStore.createDeployment(session.userId, body);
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
