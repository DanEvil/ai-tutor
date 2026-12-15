'use client'

import { cn } from '@impulse/shared/lib/utils'
import { Button, Card, Badge } from '@impulse/ui'
import { Hero } from './components/Hero'
import { Features, Benefits, Testimonials, CTA } from './components/LandingSections'
import { Menu, X, BookOpen, Users, Settings, LogOut, Crown } from 'lucide-react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'

const navLinks = [
  { href: '#features', label: 'Как это работает' },
  { href: '#subjects', label: 'Предметы' },
  { href: '#pricing', label: 'Тарифы' },
  { href: '#reviews', label: 'Отзывы' },
]

export default function HomePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const { user, loading } = useAuth()

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = () => {
    // The logout is handled by the auth context
    // We just need to trigger it, but for now we'll use the local state
    // In a real app, we'd call the logout function from useAuth
    localStorage.removeItem('impulse_user')
    window.location.reload()
  }

  return (
    <>
      {/* Header */}
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-200'
            : 'bg-transparent'
        )}
        role="banner"
      >
        <nav className="max-w-7xl mx-auto px-4" aria-label="Главная навигация">
          <div className="flex items-center justify-between h-16 lg:h-18">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2" aria-label="Импульс — главная">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-electric to-indigo-600 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" aria-hidden="true" />
              </span>
              <span className="text-h4 font-extrabold text-graphite hidden sm:block">Импульс</span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-body font-medium text-gray-600 hover:text-electric transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex items-center gap-3 ml-4">
                {loading ? (
                  <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse" />
                ) : user ? (
                  <div className="flex items-center gap-3">
                    <Link
                      href="/cabinet"
                      className="flex items-center gap-2 text-body font-medium text-graphite hover:text-electric transition-colors"
                    >
                      {user.subscription?.plan !== 'FREE' && <Crown className="w-4 h-4 text-amber" aria-hidden="true" />}
                      <span>{user.name}</span>
                    </Link>
                    <Button variant="ghost" size="sm" onClick={handleLogout}>
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      Выход
                    </Button>
                  </div>
                ) : (
                  <>
                    <Button variant="ghost" size="md" asChild>
                      <Link href="/login">Войти</Link>
                    </Button>
                    <Button size="md" asChild>
                      <Link href="/register">Начать бесплатно</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Mobile menu button */}
            <button
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile menu */}
          {isMenuOpen && (
            <div id="mobile-menu" className="lg:hidden py-4 border-t border-gray-200 animate-slide-down">
              <div className="flex flex-col gap-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="px-2 py-3 text-body font-medium text-gray-600 hover:text-electric hover:bg-gray-50 rounded-lg transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="pt-4 border-t border-gray-200 flex flex-col gap-3">
                  {user ? (
                    <>
                      <Link
                        href="/cabinet"
                        className="flex items-center gap-3 px-2 py-3 text-body font-medium text-graphite hover:text-electric hover:bg-gray-50 rounded-lg transition-colors"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        {user.subscription?.plan !== 'FREE' && <Crown className="w-4 h-4 text-amber" />}
                        {user.name}
                      </Link>
                      <Button variant="outline" className="w-full" onClick={handleLogout}>
                        <LogOut className="w-4 h-4" aria-hidden="true" />
                        Выход
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" className="w-full" asChild>
                        <Link href="/login" onClick={() => setIsMenuOpen(false)}>Войти</Link>
                      </Button>
                      <Button className="w-full" asChild>
                        <Link href="/register" onClick={() => setIsMenuOpen(false)}>Начать бесплатно</Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Main content */}
      <main id="main-content" className="pt-16 lg:pt-18">
        <Hero user={user} />

        <section id="features" aria-labelledby="features-heading">
          <Features />
        </section>

        <section id="subjects" aria-labelledby="subjects-heading" className="py-20 lg:py-28 px-4 bg-light">
          <div className="max-w-7xl mx-auto">
            <header className="text-center mb-16">
              <h2 id="subjects-heading" className="text-h2-desktop font-extrabold text-graphite mb-4">
                Все школьные предметы в одном месте
              </h2>
              <p className="text-lead text-gray-600 max-w-2xl mx-auto">
                От 5 до 11 класса. ОГЭ, ЕГЭ, олимпиады и просто подтянуть оценки.
              </p>
            </header>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {[
                { name: 'Математика', icon: '📐', color: 'bg-blue-50', textColor: 'text-blue-700', borderColor: 'border-blue-200', grades: '5–11 класс, ОГЭ, ЕГЭ' },
                { name: 'Физика', icon: '⚛️', color: 'bg-purple-50', textColor: 'text-purple-700', borderColor: 'border-purple-200', grades: '7–11 класс, ОГЭ, ЕГЭ' },
                { name: 'Русский язык', icon: '📝', color: 'bg-green-50', textColor: 'text-green-700', borderColor: 'border-green-200', grades: '5–11 класс, ОГЭ, ЕГЭ' },
                { name: 'Информатика', icon: '💻', color: 'bg-orange-50', textColor: 'text-orange-700', borderColor: 'border-orange-200', grades: '7–11 класс, ОГЭ, ЕГЭ' },
                { name: 'Химия', icon: '🧪', color: 'bg-pink-50', textColor: 'text-pink-700', borderColor: 'border-pink-200', grades: '8–11 класс, ОГЭ, ЕГЭ' },
                { name: 'Биология', icon: '🌿', color: 'bg-emerald-50', textColor: 'text-emerald-700', borderColor: 'border-emerald-200', grades: '6–11 класс, ОГЭ, ЕГЭ' },
                { name: 'История', icon: '🏛️', color: 'bg-amber-50', textColor: 'text-amber-700', borderColor: 'border-amber-200', grades: '6–11 класс, ОГЭ, ЕГЭ' },
                { name: 'Обществознание', icon: '👥', color: 'bg-teal-50', textColor: 'text-teal-700', borderColor: 'border-teal-200', grades: '9–11 класс, ЕГЭ' },
                { name: 'География', icon: '🌍', color: 'bg-cyan-50', textColor: 'text-cyan-700', borderColor: 'border-cyan-200', grades: '5–9 класс, ОГЭ' },
                { name: 'Английский', icon: '🇬🇧', color: 'bg-indigo-50', textColor: 'text-indigo-700', borderColor: 'border-indigo-200', grades: '5–11 класс, ОГЭ, ЕГЭ' },
              ].map((subject) => (
                <Link
                  key={subject.name}
                  href={`/subject/${subject.name.toLowerCase().replace(' ', '-')}`}
                  className={cn(
                    'p-6 rounded-2xl border transition-all duration-200 group',
                    subject.color,
                    subject.borderColor,
                    'hover:border-electric/50 hover:shadow-lg hover:-translate-y-1'
                  )}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-3xl" aria-hidden="true">{subject.icon}</span>
                    <h3 className={cn('text-h4 font-semibold', subject.textColor)}>{subject.name}</h3>
                  </div>
                  <p className={cn('text-caption', subject.textColor)}>{subject.grades}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <Benefits />

        <Testimonials />

        <CTA />

        {/* Pricing section placeholder */}
        <section id="pricing" className="py-20 lg:py-28 px-4 bg-warmwhite" aria-labelledby="pricing-heading">
          <div className="max-w-7xl mx-auto">
            <header className="text-center mb-16">
              <h2 id="pricing-heading" className="text-h2-desktop font-extrabold text-graphite mb-4">
                Простые и честные тарифы
              </h2>
              <p className="text-lead text-gray-600 max-w-2xl mx-auto">
                Платишь только за результат. Отменить можно в любой клик.
              </p>
            </header>
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {[
                { name: 'Старт', price: 0, period: 'месяц', features: ['3 урока в месяц', '1 предмет', 'Базовая аналитика', 'Родительский доступ'], cta: 'Попробовать', variant: 'outline' as const },
                { name: 'Базовый', price: 1490, period: 'мес', features: ['Безлимитные уроки', 'Все предметы', 'Полная аналитика', 'Голосовой ввод', 'Офлайн-режим'], cta: 'Подключить', variant: 'primary' as const, popular: true },
                { name: 'Семейный', price: 2490, period: 'мес', features: ['Всё из Базового', 'До 3 детей', 'Индивидуальные планы', 'Приоритетная поддержка', 'Еженедельные отчёты'], cta: 'Подключить', variant: 'outline' as const },
              ].map((plan) => (
                <Card key={plan.name} variant={plan.popular ? 'elevated' : 'outlined'} padding="lg" className={cn('relative', plan.popular && 'ring-2 ring-electric')}>
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge variant="amber" size="sm">Популярный</Badge>
                    </div>
                  )}
                  <div className="text-center mb-6">
                    <h3 className="text-h4 font-semibold text-graphite mb-2">{plan.name}</h3>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-4xl lg:text-5xl font-extrabold text-graphite">{plan.price}</span>
                      {plan.price > 0 && <span className="text-body text-gray-500">₽/{plan.period}</span>}
                      {plan.price === 0 && <span className="text-body text-gray-500">бесплатно</span>}
                    </div>
                  </div>
                  <ul className="space-y-3 mb-8" role="list">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3 text-body text-gray-600">
                        <svg className="flex-shrink-0 w-5 h-5 text-green-500 mt-0.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={plan.variant}
                    className="w-full"
                    size="lg"
                  >
                    {plan.cta}
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-graphite text-white py-16 px-4" role="contentinfo">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div className="md:col-span-2">
              <Link href="/" className="flex items-center gap-2 mb-4" aria-label="Импульс — главная">
                <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-electric to-indigo-600 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-h4 font-extrabold">Импульс</span>
              </Link>
              <p className="text-body text-gray-400 max-w-xs mb-6">
                Персональный ИИ-репетитор для школьников. Понятно и в своём темпе.
              </p>
              <div className="flex gap-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors" aria-label="Telegram">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.107.793-.258.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors" aria-label="VK">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M21.532 2.245c-.083-.044-1.195-.094-2.438.074-1.523.207-3.897.722-5.67 1.97V1.78c0-.542-.44-.98-.98-.98h-3.44c-.54 0-.98.438-.98.98v2.452C7.298 4.52 3.774 3.848 1.782 3.238c-.95-.044-2.205.339-2.32 1.486-.083.829.604 2.75 1.869 3.831.438.373.868.834 1.182 1.486.094.207 1.859 2.621 2.809 4.38 1.088 1.955.877 4.274.577 6.112-.482 2.946-.044 6.89 2.348 7.592.251.504-.015 1.269-.182 1.205-.664-.03-.326-.075-.433-.616-.403-.45-.03-2.405.118-5.392-.916-.433-.148-.748-.208-1.183-.297-.385-.074-.816.074-1.07.266l-.104.074c-.238.182-.356.516-.118.876.654.99 1.58 1.842 2.767 2.53 1.485.853 2.795.72 3.884.422.71-.192 1.869-.776 2.928-1.696 1.195-.853 1.801-2.163 2.233-3.79.326-1.253-.193-2.827-1.269-3.604-1.533-.99-3.875-1.955-6.53-2.589z"/></svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors" aria-label="YouTube">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </a>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Продукт</h4>
              <nav className="space-y-2" aria-label="Продукт">
                <a href="#features" className="text-gray-400 hover:text-white transition-colors block">Как это работает</a>
                <a href="#subjects" className="text-gray-400 hover:text-white transition-colors block">Предметы</a>
                <a href="#pricing" className="text-gray-400 hover:text-white transition-colors block">Тарифы</a>
                <a href="#reviews" className="text-gray-400 hover:text-white transition-colors block">Отзывы</a>
              </nav>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Компания</h4>
              <nav className="space-y-2" aria-label="Компания">
                <a href="#" className="text-gray-400 hover:text-white transition-colors block">О нас</a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors block">Карьера</a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors block">Блог</a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors block">Пресса</a>
              </nav>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Правовое</h4>
              <nav className="space-y-2" aria-label="Правовое">
                <a href="#" className="text-gray-400 hover:text-white transition-colors block">Политика конфиденциальности</a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors block">Условия использования</a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors block">Пользовательское соглашение</a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors block">Cookie</a>
              </nav>
            </div>
          </div>
          <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-caption text-gray-500">© 2025 Импульс. Все права защищены.</p>
            <p className="text-caption text-gray-500">Сделано с заботой о школьниках и родителях</p>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-down { animation: slide-down 0.2s ease-out; }
      `}</style>
    </>
  )
}