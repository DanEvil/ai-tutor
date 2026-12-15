'use client';

import React from 'react';
import { useState, useCallback, useEffect } from 'react';
import { cn } from '@impulse/shared';
import { ImpCharacter } from '@impulse/ui';
import { Button } from '@impulse/ui';
import { Badge } from '@impulse/ui';
import { Card } from '@impulse/ui';
import { createContext, useContext, ReactNode } from 'react';

// Types
export interface LessonQuestion {
  id: string;
  order: number;
  prompt: string;
  type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'TEXT_INPUT' | 'NUMBER_INPUT' | 'MATCHING' | 'ORDERING' | 'DRAG_DROP';
  options?: { id: string; text: string }[];
  correctAnswer: unknown;
  explanation?: string;
  hints?: string[];
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  points: number;
}

export interface LessonContent {
  id: string;
  slug: string;
  title: string;
  description: string;
  subject: string;
  grade: string;
  topic: string;
  estimatedMinutes: number;
  questions: LessonQuestion[];
  xpReward: number;
}

interface LessonPlayerContextType {
  answers: Record<string, string | string[] | number | undefined>;
  setAnswer: (questionId: string, answer: string | string[] | number) => void;
  currentQuestionIndex: number;
  setCurrentQuestionIndex: (index: number) => void;
  hintsUsed: Record<string, number>;
  incrementHintsUsed: (questionId: string) => void;
  showExplanation: Record<string, boolean>;
  setShowExplanation: (questionId: string, show: boolean) => void;
  aiExplanation: Record<string, { explanation: string; encouragingMessage: string; nextSteps: string[] } | null>;
  setAIExplanation: (questionId: string, explanation: { explanation: string; encouragingMessage: string; nextSteps: string[] } | null) => void;
  isSubmitting: Record<string, boolean>;
  setIsSubmitting: (questionId: string, submitting: boolean) => void;
  demoMode: boolean;
  demoSessionId: string;
}

const LessonPlayerContext = createContext<LessonPlayerContextType | null>(null);

export function useLessonPlayer() {
  const context = useContext(LessonPlayerContext);
  if (!context) {
    throw new Error('useLessonPlayer must be used within a LessonPlayerProvider');
  }
  return context;
}

interface LessonPlayerProviderProps {
  children: ReactNode;
  initialLesson: LessonContent;
  demoMode?: boolean;
}

export function LessonPlayerProvider({ children, initialLesson, demoMode = false }: LessonPlayerProviderProps) {
  const [answers, setAnswers] = useState<Record<string, string | string[] | number | undefined>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [hintsUsed, setHintsUsed] = useState<Record<string, number>>({});
  const [showExplanation, setShowExplanationState] = useState<Record<string, boolean>>({});
  const [aiExplanation, setAIExplanationState] = useState<Record<string, { explanation: string; encouragingMessage: string; nextSteps: string[] } | null>>({});
  const [isSubmitting, setIsSubmittingState] = useState<Record<string, boolean>>({});
  const [demoSessionId] = useState(() => `demo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  const setAnswer = useCallback((questionId: string, answer: string | string[] | number) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  }, []);

  const incrementHintsUsed = useCallback((questionId: string) => {
    setHintsUsed(prev => ({ ...prev, [questionId]: (prev[questionId] || 0) + 1 }));
  }, []);

  const setShowExplanation = useCallback((questionId: string, show: boolean) => {
    setShowExplanationState(prev => ({ ...prev, [questionId]: show }));
  }, []);

  const setAIExplanation = useCallback((questionId: string, explanation: { explanation: string; encouragingMessage: string; nextSteps: string[] } | null) => {
    setAIExplanationState(prev => ({ ...prev, [questionId]: explanation }));
  }, []);

  const setIsSubmitting = useCallback((questionId: string, submitting: boolean) => {
    setIsSubmittingState(prev => ({ ...prev, [questionId]: submitting }));
  }, []);

  // Reset to first question when lesson changes
  useEffect(() => {
    setCurrentQuestionIndex(0);
  }, [initialLesson.id]);

  return (
    <LessonPlayerContext.Provider
      value={{
        answers,
        setAnswer,
        currentQuestionIndex,
        setCurrentQuestionIndex,
        hintsUsed,
        incrementHintsUsed,
        showExplanation,
        setShowExplanation,
        aiExplanation,
        setAIExplanation,
        isSubmitting,
        setIsSubmitting,
        demoMode,
        demoSessionId,
      }}
    >
      {children}
    </LessonPlayerContext.Provider>
  );
}

function AnswerInput({
  question,
  userAnswer,
  onChange,
  disabled,
}: {
  question: LessonQuestion;
  userAnswer: string | string[] | number | undefined;
  onChange: (answer: string | string[] | number) => void;
  disabled: boolean;
}) {
  switch (question.type) {
    case 'SINGLE_CHOICE':
      return (
        <div className="space-y-2" role="radiogroup" aria-label={question.prompt}>
          {question.options?.map(option => (
            <label
              key={option.id}
              className={cn(
                'flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all',
                userAnswer === option.id
                  ? 'border-electric bg-electric/5'
                  : 'border-muted hover:border-electric/50 hover:bg-muted/30'
              )}
            >
              <input
                type="radio"
                name={question.id}
                value={option.id}
                checked={userAnswer === option.id}
                onChange={() => !disabled && onChange(option.id)}
                disabled={disabled}
                className="w-5 h-5 text-electric focus:ring-2 focus:ring-electric focus:ring-offset-2"
              />
              <span className="text-graphite">{option.text}</span>
            </label>
          ))}
        </div>
      );

    case 'MULTIPLE_CHOICE':
      const selectedOptions = (userAnswer as string[]) || [];
      return (
        <div className="space-y-2" role="group" aria-label={question.prompt}>
          {question.options?.map(option => (
            <label
              key={option.id}
              className={cn(
                'flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all',
                selectedOptions.includes(option.id)
                  ? 'border-electric bg-electric/5'
                  : 'border-muted hover:border-electric/50 hover:bg-muted/30'
              )}
            >
              <input
                type="checkbox"
                value={option.id}
                checked={selectedOptions.includes(option.id)}
                onChange={e => {
                  if (disabled) return;
                  const newSelection = e.target.checked
                    ? [...selectedOptions, option.id]
                    : selectedOptions.filter(id => id !== option.id);
                  onChange(newSelection);
                }}
                disabled={disabled}
                className="w-5 h-5 text-electric rounded focus:ring-2 focus:ring-electric focus:ring-offset-2"
              />
              <span className="text-graphite">{option.text}</span>
            </label>
          ))}
        </div>
      );

    case 'TEXT_INPUT':
      return (
        <input
          type="text"
          value={(userAnswer as string) || ''}
          onChange={e => !disabled && onChange(e.target.value)}
          disabled={disabled}
          placeholder="Введите ответ..."
          className="w-full px-4 py-3 rounded-lg border-2 border-muted focus:border-electric focus:outline-none text-graphite placeholder:text-muted-foreground disabled:opacity-50"
        />
      );

    case 'NUMBER_INPUT':
      return (
        <input
          type="number"
          value={(userAnswer as string) || ''}
          onChange={e => !disabled && onChange(Number(e.target.value) || 0)}
          disabled={disabled}
          placeholder="Введите число..."
          className="w-full px-4 py-3 rounded-lg border-2 border-muted focus:border-electric focus:outline-none text-graphite placeholder:text-muted-foreground disabled:opacity-50"
        />
      );

    default:
      return null;
  }
}

function ExplanationPanel({
  explanation,
  questionExplanation,
  isCorrect,
}: {
  explanation: { explanation: string; encouragingMessage: string; nextSteps: string[] } | null;
  questionExplanation?: string;
  isCorrect: boolean;
}) {
  if (!explanation) return null;

  return (
    <Card className={cn('p-4', isCorrect ? 'border-green-200 bg-green-50' : 'border-amber-200 bg-amber-50')}>
      <div className="flex items-center gap-2 mb-2">
        <ImpCharacter state={isCorrect ? 'happy' : 'supporting'} size="sm" />
        <span className="font-semibold text-graphite">{explanation.encouragingMessage}</span>
      </div>
      <p className="text-graphite/80 mb-2">{explanation.explanation}</p>
      {questionExplanation && (
        <p className="text-sm text-muted-foreground mb-2"><strong>Пояснение:</strong> {questionExplanation}</p>
      )}
      {explanation.nextSteps && explanation.nextSteps.length > 0 && (
        <ul className="text-sm text-graphite/80 space-y-1">
          {explanation.nextSteps.map((step, i) => (
            <li key={i}>→ {step}</li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function QuestionContent({ question }: { question: LessonQuestion }) {
  const {
    answers,
    setAnswer,
    hintsUsed,
    incrementHintsUsed,
    showExplanation,
    setShowExplanation,
    aiExplanation,
    setAIExplanation,
    isSubmitting,
    setIsSubmitting,
    demoMode,
    demoSessionId,
  } = useLessonPlayer();

  const userAnswer = answers[question.id];
  const hasAnswered = userAnswer !== undefined && userAnswer !== '' && (!Array.isArray(userAnswer) || userAnswer.length > 0);
  const submitted = showExplanation[question.id];
  const explanation = aiExplanation[question.id];
  const submitting = isSubmitting[question.id];

  const handleSubmit = async () => {
    if (!hasAnswered || submitting) return;
    setIsSubmitting(question.id, true);

    try {
      const response = await fetch(
        `/api/lessons/${question.id}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionId: question.id,
            userAnswer,
            timeSpentSeconds: 0,
            hintsUsed: hintsUsed[question.id] || 0,
            demoSessionId,
          }),
        }
      );

      const data = await response.json();
      if (data.isCorrect !== undefined) {
        setAIExplanation(question.id, {
          explanation: data.explanation,
          encouragingMessage: data.encouragingMessage,
          nextSteps: data.nextSteps,
        });
        setShowExplanation(question.id, true);
      }
    } catch (error) {
      console.error('Submit error:', error);
    } finally {
      setIsSubmitting(question.id, false);
    }
  };

  const handleHint = async () => {
    incrementHintsUsed(question.id);
    if (question.hints && hintsUsed[question.id] < question.hints.length) {
      // Local hint available
    } else {
      try {
        const response = await fetch('/api/ai/hint', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: question.prompt,
            correctAnswer: question.correctAnswer,
            subject: 'subject',
            topic: 'topic',
            grade: 5,
            previousHints: question.hints || [],
          }),
        });
        const data = await response.json();
        console.log('AI Hint:', data.hint);
      } catch (error) {
        console.error('Hint error:', error);
      }
    }
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Badge variant={question.difficulty === 'EASY' ? 'success' : question.difficulty === 'MEDIUM' ? 'warning' : 'error'}>
          {question.difficulty}
        </Badge>
        <span className="text-sm text-muted-foreground">+{question.points} XP</span>
      </div>

      <p className="text-lg font-medium text-graphite">{question.prompt}</p>

      <AnswerInput
        question={question}
        userAnswer={userAnswer}
        onChange={ans => setAnswer(question.id, ans)}
        disabled={submitted || submitting}
      />

      {!submitted && hasAnswered && question.hints && question.hints.length > 0 && (
        <Button variant="ghost" size="sm" onClick={handleHint} className="w-fit">
          💡 Подсказка ({hintsUsed[question.id] || 0}/{question.hints.length})
        </Button>
      )}

      {submitted ? (
        <ExplanationPanel
          explanation={explanation}
          questionExplanation={question.explanation}
          isCorrect={!!(explanation?.encouragingMessage?.includes('Молодец') || explanation?.encouragingMessage?.includes('правильн'))}
        />
      ) : hasAnswered ? (
        <Button onClick={handleSubmit} disabled={submitting} className="w-full">
          {submitting ? 'Проверяем...' : 'Ответить'}
        </Button>
      ) : null}
    </Card>
  );
}

function LessonPlayerContent({
  lesson,
  totalPoints,
  onComplete,
  onRegister,
}: {
  lesson: LessonContent;
  totalPoints: number;
  onComplete?: (score: number, totalPoints: number) => void;
  onRegister?: () => void;
}) {
  const { answers, currentQuestionIndex, setCurrentQuestionIndex, isSubmitting, demoMode } = useLessonPlayer();

  const earnedPoints = lesson.questions
    .filter(q => {
      const answer = answers[q.id];
      if (answer === undefined || answer === '') return false;
      if (Array.isArray(answer)) return answer.length > 0;
      return true;
    })
    .reduce((sum, q) => sum + q.points, 0);

  const handleFinish = async () => {
    if (onComplete) {
      onComplete(earnedPoints, totalPoints);
    }
    if (demoMode && onRegister) {
      onRegister();
    }
  };

  const demoModeNotice = demoMode ? (
    <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
      <div className="flex items-center gap-2 text-amber-800 text-sm">
        <ImpCharacter state="listening" size="sm" />
        <span>Это демо-урок. Прогресс не сохранится. Зарегистрируйтесь, чтобы отслеживать достижения!</span>
      </div>
    </div>
  ) : null;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ImpCharacter state="happy" size="sm" />
          <div>
            <h2 className="text-xl font-semibold text-graphite">{lesson.title}</h2>
            <p className="text-sm text-muted-foreground">{lesson.subject} • {lesson.grade} класс • {lesson.estimatedMinutes} мин</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="default">{lesson.questions[currentQuestionIndex]?.order}/{lesson.questions.length}</Badge>
          <div className="w-48 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-electric transition-all duration-300"
              style={{ width: `${((currentQuestionIndex + 1) / lesson.questions.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <QuestionContent question={lesson.questions[currentQuestionIndex]} />

      <div className="flex items-center justify-between pt-4 border-t">
        <Button
          variant="outline"
          onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
          disabled={currentQuestionIndex === 0}
        >
          ← Назад
        </Button>

        <div className="flex gap-2">
          {lesson.questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentQuestionIndex(i)}
              className={cn(
                'w-8 h-8 rounded-full text-sm font-medium transition-colors',
                i === currentQuestionIndex
                  ? 'bg-electric text-white'
                  : answers[lesson.questions[i].id] !== undefined
                  ? 'bg-green-100 text-green-700'
                  : 'bg-muted text-muted-foreground hover:bg-muted-foreground/20'
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {currentQuestionIndex === lesson.questions.length - 1 ? (
          <Button
            onClick={handleFinish}
            disabled={isSubmitting[lesson.questions[currentQuestionIndex]?.id]}
          >
            {isSubmitting[lesson.questions[currentQuestionIndex]?.id] ? 'Проверяем...' : 'Завершить урок'}
          </Button>
        ) : (
          <Button
            onClick={() => setCurrentQuestionIndex(Math.min(lesson.questions.length - 1, currentQuestionIndex + 1))}
          >
            Далее →
          </Button>
        )}
      </div>

      {demoModeNotice}
    </div>
  );
}

export interface LessonPlayerProps {
  lesson: LessonContent;
  demoMode?: boolean;
  onComplete?: (score: number, totalPoints: number) => void;
  onRegister?: () => void;
}

export function LessonPlayer({
  lesson,
  demoMode = false,
  onComplete,
  onRegister,
}: LessonPlayerProps) {
  const totalPoints = lesson.questions.reduce((sum, q) => sum + q.points, 0);

  return (
    <LessonPlayerProvider initialLesson={lesson} demoMode={demoMode}>
      <LessonPlayerContent lesson={lesson} totalPoints={totalPoints} onComplete={onComplete} onRegister={onRegister} />
    </LessonPlayerProvider>
  );
}

export { LessonPlayerContext };