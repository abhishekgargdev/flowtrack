import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) return unauthorizedResponse();
    const data = await dataStore.getDashboardData(session.userId);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to aggregate dashboard data' } },
      { status: 500 }
    );
  }
}
