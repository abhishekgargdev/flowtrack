import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';

export async function GET() {
  try {
    const templates = await dataStore.getTemplates();
    return NextResponse.json({ success: true, data: templates });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch templates' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Template name is required' } },
        { status: 400 }
      );
    }
    const template = await dataStore.createTemplate(body);
    return NextResponse.json(
      { success: true, data: template, message: `Template ${template.name} created successfully` },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to create template' } },
      { status: 500 }
    );
  }
}
