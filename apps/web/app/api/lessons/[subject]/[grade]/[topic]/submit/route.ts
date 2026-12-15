import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getDemoLesson } from '@/lib/lessons';
import prisma from '@/lib/prisma';
import { generateExplanation, generateHint } from '@/lib/ai';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ subject: string; grade: string; topic: string }> }
) {
  try {
    const session = await getSession();
    const { subject, grade, topic } = await params;
    const body = await request.json();
    const { questionId, userAnswer, timeSpentSeconds, hintsUsed = 0, demoSessionId } = body;

    if (!questionId || userAnswer === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const isDemo = topic === 'demo' || topic.endsWith('-demo');
    let question: any;
    let lessonId: string;

    if (isDemo) {
      // For demo, find question in built-in lesson
      const lesson = getDemoLesson(subject, grade);
      question = lesson.questions.find(q => q.id === questionId);
      lessonId = lesson.id;

      if (!question) {
        return NextResponse.json({ error: 'Question not found' }, { status: 404 });
      }
    } else {
      // Require auth for full lessons
      if (!session?.sub) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      // Load from database
      const subjectContent = await prisma.subjectContent.findFirst({
        where: {
          subject: subject.toUpperCase() as any,
          grade: grade as any,
          topic,
          isPublished: true,
        },
        include: {
          questions: {
            where: { id: questionId, isActive: true },
          },
        },
      });

      if (!subjectContent || !subjectContent.questions[0]) {
        return NextResponse.json({ error: 'Question not found' }, { status: 404 });
      }

      question = subjectContent.questions[0];
      lessonId = subjectContent.id;
    }

    // Check answer
    const isCorrect = checkAnswer(userAnswer, question.correctAnswer, question.type);
    const pointsEarned = isCorrect ? question.points : 0;

    // Generate AI explanation
    const aiResponse = await generateExplanation({
      question: question.prompt,
      userAnswer,
      correctAnswer: question.correctAnswer,
      subject,
      topic: question.topic || topic,
      grade,
      hints: question.hints,
    });

    // Generate next hint if wrong
    let nextHint: string | null = null;
    if (!isCorrect && question.hints && question.hints.length > hintsUsed) {
      nextHint = question.hints[hintsUsed];
    } else if (!isCorrect) {
      nextHint = await generateHint(
        question.prompt,
        question.correctAnswer,
        subject,
        topic,
        grade,
        question.hints || []
      );
    }

    // Save attempt if authenticated
    let attempt = null;
    let updatedProgress = null;

    if (!isDemo && session?.sub) {
      // Create attempt record
      attempt = await prisma.lessonAttempt.create({
        data: {
          userId: session.sub,
          questionId: question.id,
          userAnswer,
          isCorrect,
          score: pointsEarned,
          timeSpentSeconds: timeSpentSeconds || 0,
          hintsUsed,
          metadata: { demoSessionId },
        },
      });

      // Update user progress
      updatedProgress = await updateUserProgress(session.sub, lessonId, isCorrect, pointsEarned, timeSpentSeconds || 0);
    }

    return NextResponse.json({
      isCorrect,
      pointsEarned,
      explanation: aiResponse.explanation,
      encouragingMessage: aiResponse.encouragingMessage,
      nextSteps: aiResponse.nextSteps,
      nextHint,
      correctAnswer: question.correctAnswer,
      questionExplanation: question.explanation,
      attemptId: attempt?.id,
      updatedProgress,
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    return NextResponse.json({ error: 'Failed to submit answer' }, { status: 500 });
  }
}

function checkAnswer(userAnswer: unknown, correctAnswer: unknown, type: string): boolean {
  if (type === 'SINGLE_CHOICE' || type === 'MULTIPLE_CHOICE') {
    const userArr = Array.isArray(userAnswer) ? userAnswer : [userAnswer];
    const correctArr = Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer];
    if (userArr.length !== correctArr.length) return false;
    return userArr.every((v, i) => v === correctArr[i]);
  }

  if (type === 'TEXT_INPUT' || type === 'NUMBER_INPUT') {
    const userStr = String(userAnswer).trim().toLowerCase();
    const correctStr = String(correctAnswer).trim().toLowerCase();
    return userStr === correctStr;
  }

  if (type === 'MATCHING' || type === 'ORDERING') {
    if (!userAnswer || typeof userAnswer !== 'object') return false;
    const correctObj = correctAnswer as Record<string, unknown>;
    const userObj = userAnswer as Record<string, unknown>;
    const keys = Object.keys(correctObj);
    return keys.every(k => userObj[k] === correctObj[k]);
  }

  if (type === 'DRAG_DROP') {
    // Compare arrays
    const userArr = Array.isArray(userAnswer) ? userAnswer : [];
    const correctArr = Array.isArray(correctAnswer) ? correctAnswer : [];
    return JSON.stringify(userArr) === JSON.stringify(correctArr);
  }

  return false;
}

async function updateUserProgress(
  userId: string,
  lessonId: string,
  isCorrect: boolean,
  pointsEarned: number,
  timeSpent: number
) {
  const existing = await prisma.userProgress.findUnique({
    where: { userId_subjectContentId: { userId, subjectContentId: lessonId } },
  });

  const totalQuestions = await prisma.question.count({ where: { subjectContentId: lessonId } });
  const correctAttempts = await prisma.lessonAttempt.count({
    where: { userId, question: { subjectContentId: lessonId }, isCorrect: true },
  });

  const totalPoints = await prisma.lessonAttempt.aggregate({
    where: { userId, question: { subjectContentId: lessonId } },
    _sum: { score: true },
  });

  const maxPoints = await prisma.question.aggregate({
    where: { subjectContentId: lessonId },
    _sum: { points: true },
  });

  const score = maxPoints._sum.points ? Math.round((totalPoints._sum.score || 0) / maxPoints._sum.points * 100) : 0;
  const masteryLevel = totalQuestions > 0 ? correctAttempts / totalQuestions : 0;
  const status = score >= 100 ? 'COMPLETED' : score > 0 ? 'IN_PROGRESS' : 'NOT_STARTED';

  return prisma.userProgress.upsert({
    where: { userId_subjectContentId: { userId, subjectContentId: lessonId } },
    create: {
      userId,
      subjectContentId: lessonId,
      status,
      score,
      timeSpentSeconds: timeSpent,
      attemptsCount: 1,
      lastAttemptAt: new Date(),
      masteryLevel,
      completedAt: status === 'COMPLETED' ? new Date() : null,
    },
    update: {
      status,
      score,
      timeSpentSeconds: { increment: timeSpent },
      attemptsCount: { increment: 1 },
      lastAttemptAt: new Date(),
      masteryLevel,
      completedAt: status === 'COMPLETED' ? new Date() : undefined,
    },
  });
}