import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getDemoLesson } from '@/lib/lessons';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ subject: string; grade: string; topic: string }> }
) {
  try {
    const session = await getSession();
    const { subject, grade, topic } = await params;

    // For demo lessons, allow without auth
    const isDemo = topic === 'demo' || topic.endsWith('-demo');

    let lesson;
    let userProgress = null;

    if (isDemo) {
      // Return built-in demo lesson
      lesson = getDemoLesson(subject, grade);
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
            where: { isActive: true },
            orderBy: { order: 'asc' },
          },
        },
      }) as any;

      if (!subjectContent) {
        return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });
      }

      // Get user progress
      userProgress = await prisma.userProgress.findUnique({
        where: {
          userId_subjectContentId: {
            userId: session.sub,
            subjectContentId: subjectContent.id,
          },
        },
      });

      lesson = {
        id: subjectContent.id,
        subject: subjectContent.subject,
        grade: subjectContent.grade,
        topic: subjectContent.topic,
        subtopic: subjectContent.subtopic,
        title: subjectContent.title,
        description: subjectContent.description,
        order: subjectContent.order,
        difficulty: subjectContent.difficulty,
        estimatedMinutes: subjectContent.estimatedMinutes,
        content: subjectContent.content as any,
        questions: (subjectContent.questions as any[]).map(q => ({
          id: q.id,
          type: q.type,
          prompt: q.prompt,
          options: q.options as any,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          hints: q.hints as any,
          difficulty: q.difficulty,
          points: q.points,
          timeLimitSeconds: q.timeLimitSeconds,
          order: q.order,
        })),
      };
    }

    return NextResponse.json({
      lesson,
      userProgress,
      isDemo,
    });
  } catch (error) {
    console.error('Get lesson error:', error);
    return NextResponse.json({ error: 'Failed to load lesson' }, { status: 500 });
  }
}