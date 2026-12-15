'use client'

import { cn } from '@impulse/shared/lib/utils'
import { Button } from '@impulse/ui'
import { Card, CardContent } from '@impulse/ui'
import { Badge } from '@impulse/ui'
import { ArrowRight, CheckCircle, Target, Users, Brain, Sparkles, Zap, Shield, Clock, BookOpen, MessageSquare, Trophy, BarChart } from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'Персональный ИИ-репетитор',
    description: 'Имп подстраивается под твой уровень, темп и стиль обучения. Никаких шаблонов — только то, что нужно тебе.',
  },
  {
    icon: Target,
    title: 'Целевая подготовка',
    description: 'ОГЭ, ЕГЭ, олимпиады или просто подтянуть оценки. Программа строится под твою цель.',
  },
  {
    icon: Sparkles,
    title: 'Интерактивные уроки',
    description: 'Не просто текст — рисуем схемы, решаем по шагам, голосуем за варианты, записываем голосом.',
  },
  {
    icon: Clock,
    title: 'Занимайся когда удобно',
    description: 'Никакого расписания. Урок ждёт тебя 24/7. 15 минут в автобусе или час перед сном — решаешь ты.',
  },
  {
    icon: Shield,
    title: 'Безопасно для детей',
    description: 'Никакой рекламы, трекинга или чатов со 낯ными. Только обучение и родительский контроль.',
  },
  {
    icon: BarChart,
    title: 'Понятная аналитика',
    description: 'Родителям — отчёт за неделю. Ученику — прогресс-бар и достижения. Всё прозрачно.',
  },
]

const benefits = [
  { icon: CheckCircle, text: 'Первый урок — бесплатно и без карты' },
  { icon: CheckCircle, text: 'Все школьные предметы 5–11 класс' },
  { icon: CheckCircle, text: 'Работает на телефоне, планшете и компьютере' },
  { icon: CheckCircle, text: 'Голосовой ввод и рукописный ввод' },
  { icon: CheckCircle, text: 'Родительский кабинет с отчётами' },
  { icon: CheckCircle, text: 'Офлайн-режим для занятий в дороге' },
]

const testimonials = [
  {
    quote: 'Сын сам просит заниматься математикой. Имп объясняет так, что наконец понял дроби за один урок.',
    author: 'Мария, мама 7-классника',
    subject: 'Математика',
    result: '4 → 5 за четверть',
  },
  {
    quote: 'Подготавливала дочку к ОГЭ по физике. Сэкономили на репетиторе, а результат — 5. Имп нашёл все пробелы за 2 недели.',
    author: 'Елена, мама 9-классницы',
    subject: 'Физика',
    result: 'ОГЭ: 5',
  },
  {
    quote: 'Учусь в 10 классе, времени на репетиторов нет. Импульс — в телефоне всегда под рукой. Подтянул информатику с 3 до 4 за месяц.',
    author: 'Артём, 10 класс',
    subject: 'Информатика',
    result: '3 → 4 за месяц',
  },
]

export function Features() {
  return (
    <section className="py-20 lg:py-28 px-4 bg-warmwhite" aria-labelledby="features-heading">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-16">
          <Badge variant="amber" size="lg" className="mb-4" dot>
            Как это работает
          </Badge>
          <h2 id="features-heading" className="text-h2-desktop font-extrabold text-graphite mb-4">
            Всё, чтобы учеба стала проще
          </h2>
          <p className="text-lead text-gray-600 max-w-2xl mx-auto">
            Имп — не просто чат-бот. Это полноценная обучающая среда с методикой, прогресс-трекингом и поддержкой.
          </p>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} variant="elevated" padding="lg" hover className="group">
              <div className="w-12 h-12 rounded-xl bg-electric/10 flex items-center justify-center mb-4 group-hover:bg-electric/20 transition-colors">
                <feature.icon className="w-6 h-6 text-electric" aria-hidden="true" />
              </div>
              <h3 className="text-h4 font-semibold text-graphite mb-2">{feature.title}</h3>
              <p className="text-body text-gray-600">{feature.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Benefits() {
  return (
    <section className="py-20 lg:py-28 px-4 bg-light" aria-labelledby="benefits-heading">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-16">
          <h2 id="benefits-heading" className="text-h2-desktop font-extrabold text-graphite mb-4">
            Почему родители выбирают Импульс
          </h2>
          <p className="text-lead text-gray-600 max-w-2xl mx-auto">
            Никаких скрытых условий. Прозрачная модель, безопасная среда и результат, который видно.
          </p>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {benefits.map((benefit, index) => (
            <div key={index} className="flex items-start gap-4 p-6 bg-white rounded-xl border border-gray-200 hover:border-electric/30 transition-colors">
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <benefit.icon className="w-5 h-5 text-green-600" aria-hidden="true" />
              </div>
              <p className="text-body text-graphite pt-0.5">{benefit.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Testimonials() {
  return (
    <section className="py-20 lg:py-28 px-4 bg-warmwhite" aria-labelledby="testimonials-heading">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-16">
          <h2 id="testimonials-heading" className="text-h2-desktop font-extrabold text-graphite mb-4">
            Уже помогаем тысячам школьников
          </h2>
          <p className="text-lead text-gray-600 max-w-2xl mx-auto">
            Реальные истории родителей и учеников, которым Имп помог улучшить оценки и уверенность.
          </p>
        </header>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card key={index} variant="outlined" padding="lg" className="h-full">
              <div className="flex items-center gap-2 mb-4">
                <Badge variant="amber" size="sm">{testimonial.subject}</Badge>
                <Badge variant="success" size="sm" dot>{testimonial.result}</Badge>
              </div>
              <blockquote className="text-body text-gray-700 mb-6 italic">
                «{testimonial.quote}»
              </blockquote>
              <cite className="text-caption text-gray-500 not-italic">{testimonial.author}</cite>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export function CTA() {
  return (
    <section className="py-20 lg:py-28 px-4" aria-labelledby="cta-heading">
      <div className="max-w-4xl mx-auto text-center">
        <div className="relative rounded-3xl bg-gradient-to-br from-electric via-electric/90 to-indigo-700 p-10 lg:p-16 overflow-hidden">
          <div className="absolute inset-0 bg-[url('/pattern-grid.svg')] opacity-5" aria-hidden="true" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber/20 rounded-full blur-3xl" aria-hidden="true" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" aria-hidden="true" />

          <div className="relative z-10">
            <Badge variant="amber" size="lg" className="mb-4 inline-block" dot>
              Начни прямо сейчас
            </Badge>
            <h2 id="cta-heading" className="text-h2-desktop lg:text-h1-desktop font-extrabold text-white mb-6">
              Первый урок за 5 минут.<br />Без карты. Без риска.
            </h2>
            <p className="text-lead text-electric/80 mb-8 max-w-xl mx-auto">
              Выбери предмет, укажи класс — и Имп уже готовит персональное задание.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="xl" variant="secondary" className="w-full sm:w-auto bg-white text-electric hover:bg-gray-50 border-2 border-white/30">
                Попробовать бесплатно
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
              <Button size="xl" variant="ghost" className="w-full sm:w-auto text-white hover:bg-white/10 border-white/30">
                Как это работает
              </Button>
            </div>
            <p className="mt-6 text-caption text-electric/60">
              После демо-урока предложим подходящую подписку. Отменить можно в любой момент.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}