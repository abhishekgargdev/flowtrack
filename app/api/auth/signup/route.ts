import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { UserModel } from '@/lib/db/models';
import { hashPassword } from '@/lib/auth-server';
import { AUTH_COOKIE_NAME, signSessionToken } from '@/lib/auth-token';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const role = typeof body.role === 'string' && body.role.trim() ? body.role.trim() : 'Delivery Lead';

    if (name.length < 2) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Full name must be at least 2 characters' } },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Please provide a valid email address' } },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Password must be at least 6 characters' } },
        { status: 400 }
      );
    }

    const db = await connectToDatabase();
    if (!db.isConnected) {
      return NextResponse.json(
        { success: false, error: { code: 'DB_UNAVAILABLE', message: db.error || 'Database connection unavailable' } },
        { status: 503 }
      );
    }

    const existing = await UserModel.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { success: false, error: { code: 'CONFLICT', message: 'An account with this email already exists' } },
        { status: 409 }
      );
    }

    const userId = `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    await UserModel.create({
      id: userId,
      name,
      email,
      passwordHash: hashPassword(password),
      role,
      createdAt: now,
      updatedAt: now,
    });

    const token = await signSessionToken({ userId, email, name, role });
    const response = NextResponse.json(
      {
        success: true,
        data: { id: userId, name, email, role },
        message: 'Account created successfully',
      },
      { status: 201 }
    );

    const isHttps = req.nextUrl.protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https';
    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: isHttps,
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to create account' } },
      { status: 500 }
    );
  }
}
