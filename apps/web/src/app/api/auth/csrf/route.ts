import { NextResponse } from 'next/server';
import { createCsrfToken, hashCsrfToken } from '@/lib/auth';

export async function GET() {
  const csrfToken = createCsrfToken();
  const csrfHash = await hashCsrfToken(csrfToken);

  const response = NextResponse.json({ csrfToken });
  response.cookies.set('csrf_token', csrfHash, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  });

  return response;
}