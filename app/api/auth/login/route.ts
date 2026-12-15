import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { UserModel } from '@/lib/db/models';
import { verifyPassword } from '@/lib/auth-server';
import { AUTH_COOKIE_NAME, signSessionToken } from '@/lib/auth-token';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Email and password are required' } },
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

    const user = (await UserModel.findOne({ email }).lean()) as
      | { _id: unknown; id?: string; email: string; name: string; role?: string; passwordHash: string }
      | null;

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' } },
        { status: 401 }
      );
    }

    const userId = user.id || String(user._id);
    const role = user.role || 'Delivery Lead';
    const token = await signSessionToken({
      userId,
      email: user.email,
      name: user.name,
      role,
    });

    const response = NextResponse.json({
      success: true,
      data: { id: userId, name: user.name, email: user.email, role },
      message: 'Signed in successfully',
    });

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
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to sign in' } },
      { status: 500 }
    );
  }
}
