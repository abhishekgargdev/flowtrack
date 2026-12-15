import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';

export async function GET() {
  try {
    const activity = await dataStore.getActivityLogs();
    return NextResponse.json({ success: true, data: activity });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch activity logs' } },
      { status: 500 }
    );
  }
}
