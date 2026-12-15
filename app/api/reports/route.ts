import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';

export async function GET() {
  try {
    const data = await dataStore.getReportsData();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to aggregate reports data' } },
      { status: 500 }
    );
  }
}
