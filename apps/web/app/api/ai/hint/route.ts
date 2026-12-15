import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { generateHint } from '@/lib/ai';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    // Allow demo users without auth for hints too
    const body = await request.json();
    const { question, correctAnswer, subject, topic, grade, previousHints = [] } = body;

    if (!question || !correctAnswer || !subject || !topic || !grade) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const hint = await generateHint(question, correctAnswer, subject, topic, grade, previousHints);

    return NextResponse.json({ hint });
  } catch (error) {
    console.error('AI hint error:', error);
    return NextResponse.json({ error: 'Failed to generate hint' }, { status: 500 });
  }
}