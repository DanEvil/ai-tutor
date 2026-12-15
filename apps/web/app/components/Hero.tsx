'use client'

import { cn } from '@impulse/shared/lib/utils'
import { Button } from '@impulse/ui'
import { ImpCharacter } from '@impulse/ui'
import { Chip } from '@impulse/ui'
import { Select } from '@impulse/ui'
import { ArrowRight, Sparkles, Shield, Clock, Zap } from 'lucide-react'
import { useState } from 'react'

const subjects = [
  { value: 'math', label: 'Математика', icon: '📐' },
  { value: 'physics', label: 'Физика', icon: '⚛️' },
  { value: 'russian', label: 'Русский язык', icon: '📝' },
  { value: 'informatics', label: 'Информатика', icon: '💻' },
  { value: 'chemistry', label: 'Химия', icon: '🧪' },
]

const grades = [
  { value: '', label: 'Класс или цель' },
  { value: '5', label: '5 класс' },
  { value: '6', label: '6 класс' },
  { value: '7', label: '7 класс' },
  { value: '8', label: '8 класс' },
  { value: '9', label: '9 класс (ОГЭ)' },
  { value: '10', label: '10 класс' },
  { value: '11', label: '11 класс (ЕГЭ)' },
  { value: 'exam', label: 'Подготовка к экзамену' },
  { value: 'catchup', label: 'Подтянуть пробелы' },
  { value: 'olymp', label: 'Олимпиады' },
]

interface HeroProps {
  user?: {
    name: string
    subscription?: { plan: string } | null
  } | null
}

export function Hero({ user }: HeroProps) {
  const [selectedSubject, setSelectedSubject] = useState<string>('')
  const [selectedGrade, setSelectedGrade] = useState<string>('')
  const [impState, setImpState] = useState<'greeting' | 'listening' | 'thinking' | 'happy' | 'supporting'>('greeting')

  const isReturning = !!user

  const handleStart = () => {
    if (!selectedSubject || !selectedGrade) {
      setImpState('supporting')
      setTimeout(() => setImpState('greeting'), 2000)
      return
    }
    setImpState('thinking')
    // TODO: navigate to demo lesson
    setTimeout(() => setImpState('happy'), 1500)
  }

  const handleSubjectClick = (subject: string) => {
    setSelectedSubject(subject)
    setImpState('listening')
    setTimeout(() => setImpState('greeting'), 1000)
  }

  const handleGradeChange = (grade: string) => {
    setSelectedGrade(grade)
    if (grade) setImpState('listening')
    setTimeout(() => setImpState('greeting'), 1000)
  }

  const getResumeTopic = () => {
    // TODO: Get from user's last lesson
    return 'дробей'
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 py-20 lg:py-0 overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-electric/5 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber/5 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-electric/3 via-transparent to-amber/3 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left side - Copy */}
          <div className="text-center lg:text-left">
            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-8" role="list" aria-label="Преимущества">
              <span className="inline-flex items-center gap-1.5 text-caption text-gray-600 bg-white/80 backdrop-blur px-3 py-1.5 rounded-full border border-gray-200" role="listitem">
                <Shield className="w-4 h-4 text-electric" aria-hidden="true" />
                Без карты
              </span>
              <span className="inline-flex items-center gap-1.5 text-caption text-gray-600 bg-white/80 backdrop-blur px-3 py-1.5 rounded-full border border-gray-200" role="listitem">
                <Clock className="w-4 h-4 text-amber" aria-hidden="true" />
                5 мин на старт
              </span>
              <span className="inline-flex items-center gap-1.5 text-caption text-gray-600 bg-white/80 backdrop-blur px-3 py-1.5 rounded-full border border-gray-200" role="listitem">
                <Sparkles className="w-4 h-4 text-electric" aria-hidden="true" />
                ИИ-репетитор
              </span>
            </div>

            {/* Main headline */}
            <h1 className="text-h1-desktop lg:text-h1-desktop font-extrabold text-graphite leading-tight mb-6">
              Персональный ИИ-репетитор<span className="text-electric">.</span>
              <br />
              <span className="text-graphite">Понятно и в своём темпе</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lead text-gray-600 mb-10 max-w-xl mx-auto lg:mx-0">
              Первый урок бесплатно. Без карты. За 5 минут начнёшь решать задачи, которые казались сложными.
            </p>

            {/* Subject chips */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 mb-6" role="group" aria-label="Выбери предмет">
              {subjects.map((subject) => (
                <Chip
                  key={subject.value}
                  label={subject.label}
                  icon={<span aria-hidden="true" className="text-lg">{subject.icon}</span>}
                  selected={selectedSubject === subject.value}
                  onSelect={() => handleSubjectClick(subject.value)}
                  variant="outline"
                  size="md"
                />
              ))}
            </div>

            {/* Grade/Goal select */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 mb-8 max-w-xs">
              <Select
                options={grades}
                placeholder="Класс или цель"
                value={selectedGrade}
                onChange={(e) => handleGradeChange(e.target.value)}
                size="lg"
                fullWidth={false}
              />
              <Button
                size="xl"
                variant="primary"
                onClick={handleStart}
                disabled={!selectedSubject || !selectedGrade}
                className="w-full sm:w-auto"
              >
                Попробовать бесплатно
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </div>

            {/* Trust line */}
            <p className="text-caption text-gray-500 flex items-center justify-center lg:justify-start gap-2">
              <span className="w-6 h-0.5 bg-gray-300" aria-hidden="true" />
              Первый урок бесплатно · без карты · 5 минут на старт
              <span className="w-6 h-0.5 bg-gray-300" aria-hidden="true" />
            </p>

            {/* Secondary CTA */}
            <Button variant="ghost" size="lg" className="mt-6">
              <Zap className="w-5 h-5" aria-hidden="true" />
              Как это работает
            </Button>
          </div>

          {/* Right side - Imp Character */}
          <div className="relative lg:order-first flex justify-center items-center">
            <div className="relative">
              {/* Speech bubble for new users */}
              {!isReturning && (
                <div
                  className="absolute bottom-full right-0 mb-4 w-max max-w-[280px] bg-white rounded-2xl shadow-lg p-4 border border-gray-200 animate-fade-in-up"
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex items-start gap-3">
                    <ImpCharacter state="greeting" size="sm" animate={false} aria-hidden="true" />
                    <div className="pt-1">
                      <p className="text-body font-medium text-graphite">Привет! Я Имп.</p>
                      <p className="text-body text-gray-600 mt-0.5">Что подтягиваем?</p>
                    </div>
                  </div>
                  {/* Bubble tail */}
                  <div className="absolute bottom-[-8px] right-8 w-0 h-0 border-4 border-transparent border-t-white" />
                </div>
              )}

              {/* Returning user bubble */}
              {isReturning && (
                <div
                  className="absolute bottom-full right-0 mb-4 w-max max-w-[280px] bg-electric rounded-2xl shadow-lg p-4 animate-fade-in-up"
                  role="status"
                  aria-live="polite"
                >
                  <p className="text-body font-medium text-white">С возвращением, {user?.name}!</p>
                  <p className="text-body text-electric/80 mt-0.5">Продолжим с {getResumeTopic()}?</p>
                  <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={() => setImpState('thinking')}>
                    Продолжить
                  </Button>
                  {/* Bubble tail */}
                  <div className="absolute bottom-[-8px] right-8 w-0 h-0 border-4 border-transparent border-t-electric" />
                </div>
              )}

              {/* Main Imp Character */}
              <div className="relative">
                <ImpCharacter
                  state={impState}
                  size="full"
                  animate={true}
                  aria-label={isReturning ? 'Имп приветствует вас снова' : 'Имп предлагает выбрать предмет'}
                />
              </div>

              {/* Pulse ring for greeting state */}
              {impState === 'greeting' && (
                <div className="absolute inset-0 -inset-8 rounded-full border-2 border-electric/30 animate-pulse-ring" aria-hidden="true" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-slow" aria-hidden="true">
        <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>

      {/* Custom animations */}
      <style jsx global>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.05); }
        }
        .animate-pulse-slow { animation: pulse-slow 6s ease-in-out infinite; }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.4s ease-out; }
        @keyframes pulse-ring {
          0% { transform: scale(0.9); opacity: 0.4; }
          100% { transform: scale(1.1); opacity: 0; }
        }
        .animate-pulse-ring { animation: pulse-ring 2s ease-out infinite; }
        @keyframes bounce-slow {
          0%, 20%, 50%, 80%, 100% { transform: translateX(-50%) translateY(0); }
          40% { transform: translateX(-50%) translateY(-10px); }
          60% { transform: translateX(-50%) translateY(-5px); }
        }
        .animate-bounce-slow { animation: bounce-slow 3s infinite; }
      `}</style>
    </section>
  )
}