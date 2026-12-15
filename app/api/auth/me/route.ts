import { NextResponse } from 'next/server';
import { getSessionUser, unauthorizedResponse } from '@/lib/auth-server';

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return unauthorizedResponse();
  }
  return NextResponse.json({
    success: true,
    data: {
      id: session.userId,
      email: session.email,
      name: session.name,
      role: session.role,
    },
  });
}
