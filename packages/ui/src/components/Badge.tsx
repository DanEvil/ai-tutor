'use client'

import { cn } from '@impulse/shared/lib/utils'
import { forwardRef } from 'react'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'amber'
  size?: 'sm' | 'md' | 'lg'
  dot?: boolean
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', dot = false, children, ...props }, ref) => {
    const variants = {
      default: 'bg-gray-100 text-gray-700',
      success: 'bg-green-50 text-green-700',
      warning: 'bg-orange-50 text-orange-700',
      error: 'bg-red-50 text-red-700',
      info: 'bg-blue-50 text-blue-700',
      amber: 'bg-amber-50 text-amber-700 border border-amber-200',
    }

    const sizes = {
      sm: 'px-2 py-0.5 text-caption gap-1',
      md: 'px-2.5 py-1 text-body gap-1.5',
      lg: 'px-3 py-1 text-body-lg gap-1.5',
    }

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center font-medium rounded-badge border transition-colors',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={cn(
              'w-1.5 h-1.5 rounded-full flex-shrink-0',
              variant === 'default' && 'bg-gray-400',
              variant === 'success' && 'bg-green-500',
              variant === 'warning' && 'bg-orange-500',
              variant === 'error' && 'bg-red-500',
              variant === 'info' && 'bg-blue-500',
              variant === 'amber' && 'bg-amber-500'
            )}
          />
        )}
        {children}
      </span>
    )
  }
)

Badge.displayName = 'Badge'