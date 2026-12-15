import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, clearSessionCookie } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (session?.sessionId) {
      // Delete session from database
      await prisma.session.deleteMany({
        where: { token: session.jti || '' },
      });
    }

    clearSessionCookie();

    const response = NextResponse.json({ success: true });
    response.cookies.delete('csrf_token');

    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Ошибка при выходе' },
      { status: 500 }
    );
  }
}