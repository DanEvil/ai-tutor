'use client'

import { cn } from '@impulse/shared/lib/utils'
import { forwardRef } from 'react'

export type ImpState = 'greeting' | 'listening' | 'thinking' | 'happy' | 'supporting'

export interface ImpCharacterProps {
  state: ImpState
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
  className?: string
  animate?: boolean
  'aria-label'?: string
}

const stateDescriptions: Record<ImpState, string> = {
  greeting: 'Имп приветствует: поднятая рука, книга под мышкой',
  listening: 'Имп слушает: наклон вперёд, рука на наушнике',
  thinking: 'Имп думает: рука у подбородка, янтарные точки над головой',
  happy: 'Имп радуется: руки вверх, открытая книга, искры',
  supporting: 'Имп поддерживает: большой палец вверх, книга под рукой',
}

const stateAnimations: Record<ImpState, string> = {
  greeting: 'imp-bounce imp-pulse',
  listening: 'imp-nod',
  thinking: 'imp-amber-pulse',
  happy: 'imp-sparkle',
  supporting: 'imp-warm-nod',
}

const sizes = {
  sm: 'w-16 h-16',
  md: 'w-24 h-24',
  lg: 'w-32 h-32',
  xl: 'w-40 h-40',
  full: 'w-64 h-64',
}

export const ImpCharacter = forwardRef<SVGSVGElement, ImpCharacterProps>(
  ({ state, size = 'md', className, animate = true, 'aria-label': ariaLabel, ...props }, ref) => {
    const description = ariaLabel || stateDescriptions[state]
    const animationClass = animate ? stateAnimations[state] : ''

    return (
      <svg
        ref={ref}
        className={cn('imp-character', sizes[size], animationClass, className)}
        viewBox="0 0 128 128"
        role="img"
        aria-label={description}
        {...props}
      >
        <defs>
          {/* Градиенты для цветов бренда */}
          <linearGradient id="warm-white" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBF6EC" />
            <stop offset="100%" stopColor="#F4F6FA" />
          </linearGradient>
          <linearGradient id="amber-glow" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFB020" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FF8C00" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id="electric-blue" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1F5BFF" />
            <stop offset="100%" stopColor="#3B7BFF" />
          </linearGradient>
          <radialGradient id="pulse-gradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1F5BFF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#1F5BFF" stopOpacity="0" />
          </radialGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Группа для анимаций состояний */}
        <g className="imp-body">
          {/* ТЕЛО / ОСНОВА */}
          <ellipse cx="64" cy="100" rx="35" ry="15" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />

          {/* КНИГА ПОД РУКОЙ (по умолчанию видна для greeting, supporting, thinking) */}
          {['greeting', 'supporting', 'thinking'].includes(state) && (
            <g className="imp-book" transform="translate(70, 75) rotate(-15)">
              <rect x="0" y="0" width="28" height="36" rx="2" fill="url(#electric-blue)" opacity="0.9" />
              <rect x="2" y="2" width="24" height="32" rx="1" fill="#0B1220" opacity="0.1" />
              <line x1="14" y1="4" x2="14" y2="30" stroke="#1F5BFF" strokeWidth="1" opacity="0.5" />
            </g>
          )}

          {/* ОТКРЫТАЯ КНИГА (для happy) */}
          {state === 'happy' && (
            <g className="imp-book-open" transform="translate(48, 70)">
              <ellipse cx="14" cy="18" rx="14" ry="18" fill="url(#electric-blue)" opacity="0.9" />
              <ellipse cx="14" cy="18" rx="12" ry="16" fill="#0B1220" opacity="0.1" />
              <path d="M14 4 Q14 10 14 18 Q14 26 14 32" stroke="#1F5BFF" strokeWidth="1.5" fill="none" opacity="0.6" />
              {/* Искры */}
              <g className="imp-sparks" filter="url(#glow)">
                <circle cx="8" cy="8" r="2" fill="#FFB020" className="spark-1" />
                <circle cx="24" cy="10" r="1.5" fill="#FFB020" className="spark-2" />
                <circle cx="16" cy="30" r="1.5" fill="#FFB020" className="spark-3" />
                <circle cx="4" cy="20" r="1" fill="#FFB020" className="spark-4" />
                <circle cx="26" cy="24" r="1" fill="#FFB020" className="spark-5" />
              </g>
            </g>
          )}

          {/* ГОЛОВА */}
          <circle cx="64" cy="52" r="28" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />

          {/* УШИ */}
          <ellipse cx="38" cy="50" rx="6" ry="10" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />
          <ellipse cx="90" cy="50" rx="6" ry="10" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />

          {/* ГЛАЗА - базовые */}
          <g className="imp-eyes">
            {/* Левый глаз */}
            <ellipse cx="52" cy="48" rx="8" ry="10" fill="white" stroke="#0B1220" strokeWidth="1" />
            <ellipse cx="52" cy="48" rx="4" ry="5" fill="#0B1220" className="pupil-left" />
            <circle cx="50" cy="45" r="1.5" fill="white" opacity="0.8" />

            {/* Правый глаз */}
            <ellipse cx="76" cy="48" rx="8" ry="10" fill="white" stroke="#0B1220" strokeWidth="1" />
            <ellipse cx="76" cy="48" rx="4" ry="5" fill="#0B1220" className="pupil-right" />
            <circle cx="74" cy="45" r="1.5" fill="white" opacity="0.8" />
          </g>

          {/* БРОВИ - зависят от состояния */}
          <g className="imp-brows">
            {state === 'thinking' && (
              <>
                <path d="M42 38 Q52 32 62 38" stroke="#0B1220" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d="M66 38 Q76 32 86 38" stroke="#0B1220" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </>
            )}
            {state === 'supporting' && (
              <>
                <path d="M44 40 Q52 44 60 40" stroke="#0B1220" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d="M68 40 Q76 44 84 40" stroke="#0B1220" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </>
            )}
            {state === 'happy' && (
              <>
                <path d="M42 36 Q52 30 62 36" stroke="#0B1220" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d="M66 36 Q76 30 86 36" stroke="#0B1220" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </>
            )}
            {state === 'listening' && (
              <>
                <path d="M42 40 Q52 36 62 40" stroke="#0B1220" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d="M66 40 Q76 36 86 40" stroke="#0B1220" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </>
            )}
            {state === 'greeting' && (
              <>
                <path d="M42 38 Q52 34 62 38" stroke="#0B1220" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                <path d="M66 38 Q76 34 86 38" stroke="#0B1220" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </>
            )}
          </g>

          {/* РОТ */}
          <g className="imp-mouth">
            {state === 'happy' && (
              <path d="M50 62 Q64 72 78 62" stroke="#0B1220" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            )}
            {state === 'supporting' && (
              <path d="M54 64 Q64 68 74 64" stroke="#0B1220" strokeWidth="2" fill="none" strokeLinecap="round" />
            )}
            {state === 'thinking' && (
              <path d="M56 64 Q64 65 72 64" stroke="#0B1220" strokeWidth="2" fill="none" strokeLinecap="round" />
            )}
            {state === 'listening' && (
              <ellipse cx="64" cy="64" rx="4" ry="3" fill="#0B1220" opacity="0.6" />
            )}
            {state === 'greeting' && (
              <path d="M54 62 Q64 66 74 62" stroke="#0B1220" strokeWidth="2" fill="none" strokeLinecap="round" />
            )}
          </g>

          {/* РУКИ - зависят от состояния */}
          <g className="imp-arms">
            {state === 'greeting' && (
              <>
                {/* Левая рука вверх */}
                <path
                  d="M36 70 Q25 50 20 40"
                  stroke="url(#warm-white)"
                  strokeWidth="14"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="arm-left"
                />
                <circle cx="20" cy="40" r="8" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />
                {/* Правая рука на книге */}
                <path
                  d="M88 70 Q95 65 98 60"
                  stroke="url(#warm-white)"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="arm-right"
                />
                <circle cx="98" cy="60" r="7" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />
              </>
            )}
            {state === 'listening' && (
              <>
                {/* Обе руки наклонены вперёд, левая на "наушнике" */}
                <path
                  d="M36 70 Q38 55 45 48"
                  stroke="url(#warm-white)"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  className="arm-left"
                />
                <circle cx="45" cy="48" r="7" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />
                {/* Наушник */}
                <path
                  d="M38 45 Q32 45 32 52 Q32 58 38 58"
                  stroke="#1F5BFF"
                  strokeWidth="3"
                  fill="none"
                  className="headphone-left"
                />
                <path
                  d="M90 70 Q88 55 80 48"
                  stroke="url(#warm-white)"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  className="arm-right"
                />
                <circle cx="80" cy="48" r="7" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />
                <path
                  d="M90 45 Q96 45 96 52 Q96 58 90 58"
                  stroke="#1F5BFF"
                  strokeWidth="3"
                  fill="none"
                  className="headphone-right"
                />
              </>
            )}
            {state === 'thinking' && (
              <>
                {/* Левая рука у подбородка */}
                <path
                  d="M36 70 Q40 55 52 50"
                  stroke="url(#warm-white)"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  className="arm-left"
                />
                <circle cx="52" cy="50" r="7" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />
                {/* Янтарные точки над головой */}
                <g className="amber-dots">
                  <circle cx="58" cy="20" r="4" fill="url(#amber-glow)" className="dot-1" />
                  <circle cx="64" cy="16" r="5" fill="url(#amber-glow)" className="dot-2" />
                  <circle cx="70" cy="20" r="4" fill="url(#amber-glow)" className="dot-3" />
                </g>
                {/* Правая рука на книге */}
                <path
                  d="M92 70 Q90 65 88 60"
                  stroke="url(#warm-white)"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  className="arm-right"
                />
                <circle cx="88" cy="60" r="7" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />
              </>
            )}
            {state === 'happy' && (
              <>
                {/* Обе руки вверх */}
                <path
                  d="M36 70 Q25 40 20 25"
                  stroke="url(#warm-white)"
                  strokeWidth="14"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="arm-left"
                />
                <circle cx="20" cy="25" r="8" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />
                <path
                  d="M92 70 Q103 40 108 25"
                  stroke="url(#warm-white)"
                  strokeWidth="14"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="arm-right"
                />
                <circle cx="108" cy="25" r="8" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />
              </>
            )}
            {state === 'supporting' && (
              <>
                {/* Большой палец вверх (левая рука) */}
                <path
                  d="M36 70 Q40 50 48 42"
                  stroke="url(#warm-white)"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  className="arm-left"
                />
                <g transform="translate(48, 42) rotate(-30)">
                  <ellipse cx="0" cy="0" rx="6" ry="14" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />
                  <ellipse cx="-6" cy="0" rx="4" ry="8" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" transform="rotate(-20)" />
                </g>
                {/* Правая рука на книге */}
                <path
                  d="M92 70 Q90 65 88 60"
                  stroke="url(#warm-white)"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  className="arm-right"
                />
                <circle cx="88" cy="60" r="7" fill="url(#warm-white)" stroke="#E2E8F0" strokeWidth="1.5" />
              </>
            )}
          </g>

          {/* ЛИНИЯ ПУЛЬСА НА ГРУДИ (для greeting) */}
          {state === 'greeting' && (
            <g className="pulse-line">
              <path
                d="M50 85 Q55 82 60 85 Q65 88 70 85 Q75 82 78 85"
                stroke="url(#pulse-gradient)"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
                className="pulse-path"
              />
              <circle cx="64" cy="85" r="8" fill="url(#pulse-gradient)" className="pulse-core" />
            </g>
          )}

          {/* ТЁПЛОЕ СВЕЧЕНИЕ (для supporting) */}
          {state === 'supporting' && (
            <ellipse cx="64" cy="90" rx="30" ry="15" fill="#FFB020" opacity="0.1" className="warm-glow" />
          )}
        </g>

        {/* CSS анимации через style */}
        <style>
          {`
            .imp-character {
              width: 100%;
              height: 100%;
            }
            /* Bounce - приветствие */
            @keyframes imp-bounce {
              0%, 100% { transform: translateY(0); }
              25% { transform: translateY(-8px); }
              50% { transform: translateY(0); }
              75% { transform: translateY(-4px); }
            }
            .imp-bounce { animation: imp-bounce 1.2s ease-out; }
            /* Pulse line on chest */
            @keyframes imp-pulse {
              0% { stroke-dashoffset: 40; opacity: 0.6; }
              50% { stroke-dashoffset: 0; opacity: 1; }
              100% { stroke-dashoffset: -40; opacity: 0.6; }
            }
            .imp-pulse .pulse-path {
              stroke-dasharray: 40;
              animation: imp-pulse 1.5s ease-in-out infinite;
            }
            @keyframes imp-pulse-core {
              0%, 100% { r: 6; opacity: 0.4; }
              50% { r: 10; opacity: 0.8; }
            }
            .imp-pulse .pulse-core { animation: imp-pulse-core 1.5s ease-in-out infinite; }
            /* Nod - слушает */
            @keyframes imp-nod {
              0%, 100% { transform: rotate(0deg); }
              25% { transform: rotate(-3deg); }
              75% { transform: rotate(3deg); }
            }
            .imp-nod { animation: imp-nod 2s ease-in-out infinite; transform-origin: center 40px; }
            /* Amber pulse - думает */
            @keyframes imp-amber-pulse {
              0%, 100% { opacity: 0.5; transform: scale(1); }
              33% { opacity: 1; transform: scale(1.1); }
              66% { opacity: 0.7; transform: scale(0.95); }
            }
            .imp-amber-pulse .amber-dots .dot-1 { animation: imp-amber-pulse 1.8s ease-in-out infinite; }
            .imp-amber-pulse .amber-dots .dot-2 { animation: imp-amber-pulse 1.8s ease-in-out infinite 0.2s; }
            .imp-amber-pulse .amber-dots .dot-3 { animation: imp-amber-pulse 1.8s ease-in-out infinite 0.4s; }
            /* Sparkle - радуется */
            @keyframes imp-sparkle {
              0%, 100% { opacity: 0; transform: scale(0) rotate(0deg); }
              20% { opacity: 1; transform: scale(1) rotate(45deg); }
              40% { opacity: 1; transform: scale(1.2) rotate(90deg); }
              60% { opacity: 0.5; transform: scale(0.8) rotate(135deg); }
              80% { opacity: 0; transform: scale(0) rotate(180deg); }
            }
            .imp-sparkle .imp-sparks .spark-1 { animation: imp-sparkle 1.2s ease-out infinite; }
            .imp-sparkle .imp-sparks .spark-2 { animation: imp-sparkle 1.2s ease-out infinite 0.1s; }
            .imp-sparkle .imp-sparks .spark-3 { animation: imp-sparkle 1.2s ease-out infinite 0.2s; }
            .imp-sparkle .imp-sparks .spark-4 { animation: imp-sparkle 1.2s ease-out infinite 0.3s; }
            .imp-sparkle .imp-sparks .spark-5 { animation: imp-sparkle 1.2s ease-out infinite 0.4s; }
            .imp-sparkle .arm-left,
            .imp-sparkle .arm-right { animation: imp-arm-raise 0.6s ease-out; }
            @keyframes imp-arm-raise {
              from { transform: translateY(20px); opacity: 0; }
              to { transform: translateY(0); opacity: 1; }
            }
            /* Warm nod - поддерживает */
            @keyframes imp-warm-nod {
              0%, 100% { transform: translateY(0) rotate(0deg); }
              30% { transform: translateY(-3px) rotate(-2deg); }
              60% { transform: translateY(-2px) rotate(2deg); }
            }
            .imp-warm-nod { animation: imp-warm-nod 3s ease-in-out infinite; transform-origin: center 60px; }
            .imp-warm-nod .warm-glow {
              animation: warm-glow-pulse 3s ease-in-out infinite;
            }
            @keyframes warm-glow-pulse {
              0%, 100% { opacity: 0.1; transform: scale(1); }
              50% { opacity: 0.2; transform: scale(1.05); }
            }
            /* Blinking eyes */
            @keyframes imp-blink {
              0%, 90%, 100% { transform: scaleY(1); }
              95% { transform: scaleY(0.1); }
            }
            .imp-eyes .pupil-left,
            .imp-eyes .pupil-right { animation: imp-blink 4s ease-in-out infinite; transform-origin: center; }
            /* Reduced motion */
            @media (prefers-reduced-motion: reduce) {
              .imp-character * {
                animation: none !important;
                transition: none !important;
              }
            }
          `}
        </style>
      </svg>
    )
  }
)

ImpCharacter.displayName = 'ImpCharacter'