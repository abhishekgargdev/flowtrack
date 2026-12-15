import { NextRequest, NextResponse } from 'next/server';
import { dataStore } from '@/lib/db/data-store';
import { calculateDayOverview } from '@/lib/calculations';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date') || undefined;

    const tasks = await dataStore.getDailyTasks(date);
    const overview = calculateDayOverview(tasks);

    return NextResponse.json({
      success: true,
      data: {
        tasks,
        overview,
        date: date || new Date().toISOString().split('T')[0],
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch daily tasks' } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.title || body.title.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Task title is required' } },
        { status: 400 }
      );
    }

    const newTask = await dataStore.createDailyTask(body);
    const allTasks = await dataStore.getDailyTasks(newTask.date);
    const overview = calculateDayOverview(allTasks);

    return NextResponse.json(
      {
        success: true,
        data: newTask,
        overview,
        message: 'Daily task added to your plan',
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to create daily task' } },
      { status: 500 }
    );
  }
}
