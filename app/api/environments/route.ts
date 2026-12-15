import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const environments = await dataStore.getEnvironments(session.userId);
    const deployments = await dataStore.getDeployments(session.userId);
    return NextResponse.json({
      success: true,
      data: {
        environments,
        deployments,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch environments' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();

    const body = await req.json();
    if (!body.name && !body.code) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Environment code or name is required' } },
        { status: 400 }
      );
    }
    const env = await dataStore.createEnvironment(session.userId, body);
    return NextResponse.json(
      { success: true, data: env, message: `Environment ${env.name} created successfully` },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to create environment' } },
      { status: 500 }
    );
  }
}
