import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();
    const activity = await dataStore.getActivityLogs(session.userId);
    return NextResponse.json({ success: true, data: activity });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch activity logs' } },
      { status: 500 }
    );
  }
}
