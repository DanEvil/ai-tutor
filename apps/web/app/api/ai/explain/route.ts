import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { generateExplanation, generateHint } from '@/lib/ai';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { question, userAnswer, correctAnswer, subject, topic, grade, hintsUsed = 0 } = body;

    if (!question || userAnswer === undefined || !correctAnswer || !subject || !topic || !grade) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const aiResponse = await generateExplanation({
      question,
      userAnswer,
      correctAnswer,
      subject,
      topic,
      grade,
    });

    return NextResponse.json({
      explanation: aiResponse.explanation,
      encouragingMessage: aiResponse.encouragingMessage,
      nextSteps: aiResponse.nextSteps,
    });
  } catch (error) {
    console.error('AI explanation error:', error);
    return NextResponse.json({ error: 'Failed to generate explanation' }, { status: 500 });
  }
}