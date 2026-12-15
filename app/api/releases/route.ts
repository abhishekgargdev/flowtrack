import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';

export async function GET() {
  try {
    const releases = await dataStore.getReleases();
    return NextResponse.json({ success: true, data: releases });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch releases' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name && !body.releaseId) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Release identifier or name is required' } },
        { status: 400 }
      );
    }
    const release = await dataStore.createRelease(body);
    return NextResponse.json(
      { success: true, data: release, message: `Release ${release.releaseId} created successfully` },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to create release' } },
      { status: 500 }
    );
  }
}
