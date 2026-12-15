import { Suspense } from 'react';
import { Metadata } from 'next';
import { LessonPlayer } from '@/app/components/lesson/LessonPlayer';
import { getDemoLesson } from '@/lib/lessons';
import { ImpCharacter } from '@impulse/ui';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

interface DemoLessonPageProps {
  params: Promise<{ subject: string; grade: string }>;
}

async function DemoLessonContent({ params }: DemoLessonPageProps) {
  const { subject, grade } = await params;
  const lesson = getDemoLesson(subject, grade);

  return (
    <div className="min-h-screen bg-gradient-to-b from-warmwhite to-white py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <ImpCharacter state="greeting" size="xl" className="mx-auto" />
          <h1 className="text-3xl font-bold text-graphite">
            Демо-урок: {lesson.title}
          </h1>
          <p className="text-lg text-muted-foreground max-w-md mx-auto">
            {lesson.description || `Попробуй ${lesson.questions.length} задания по ${subject} бесплатно и без регистрации`}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <span className="px-3 py-1 bg-electric/10 text-electric rounded-full text-sm font-medium">
              {subject} • {grade} класс
            </span>
            <span className="px-3 py-1 bg-amber/10 text-amber rounded-full text-sm font-medium">
              ~{lesson.estimatedMinutes} мин
            </span>
            <span className="px-3 py-1 bg-green/10 text-green-700 rounded-full text-sm font-medium">
              {lesson.questions.length} задания
            </span>
          </div>
        </div>

        {/* Lesson Player */}
        <LessonPlayer
          lesson={lesson}
          demoMode={true}
          onComplete={(score, totalPoints) => {
            // Show completion modal with registration CTA
            console.log('Demo completed:', score, '/', totalPoints);
          }}
          onRegister={() => {
            // Navigate to registration
            window.location.href = '/register?demo=completed';
          }}
        />

        {/* CTA for Registration */}
        <div className="text-center pt-8">
          <p className="text-muted-foreground mb-4">
            Хочешь продолжить обучение и сохранить прогресс?
          </p>
          <Link href="/register?from=demo" className="inline-block">
            <button className="px-8 py-3 bg-electric text-white rounded-xl font-semibold text-lg hover:bg-electric/90 transition-colors">
              Создать аккаунт и продолжить →
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <ImpCharacter state="thinking" size="xl" />
    </div>
  );
}

export default function DemoLessonPage({ params }: DemoLessonPageProps) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <DemoLessonContent params={params} />
    </Suspense>
  );
}

export async function generateStaticParams() {
  const subjects = ['math', 'physics', 'russian', 'informatics', 'chemistry'];
  const grades = ['5', '6', '7', '8', '9', '10', '11'];
  const params = [];

  for (const subject of subjects) {
    for (const grade of grades) {
      params.push({ subject, grade });
    }
  }

  return params;
}

export const metadata: Metadata = {
  title: 'Демо-урок — Имп: твой AI-тьютор',
  description: 'Попробуй бесплатные задания по математике, физике, русскому языку, информатике и химии. Без регистрации.',
};