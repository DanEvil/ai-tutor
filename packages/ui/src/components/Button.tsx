'use client'

import { cn } from '@impulse/shared/lib/utils'
import { forwardRef, type ElementType, type ComponentPropsWithoutRef } from 'react'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  loading?: boolean
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
  asChild?: boolean
}

type ButtonElement = ElementType<'button'>

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      icon,
      iconPosition = 'left',
      disabled,
      children,
      asChild = false,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-200 rounded-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none'

    const variants = {
      primary: 'bg-electric text-white hover:bg-electric/90 active:bg-electric/80',
      secondary: 'border-2 border-electric text-electric hover:bg-electric/10 active:bg-electric/15',
      ghost: 'text-electric hover:bg-electric/10 active:bg-electric/15',
      outline: 'border-2 border-gray-300 text-graphite hover:border-gray-400 hover:bg-gray-50',
    }

    const sizes = {
      sm: 'h-10 px-4 text-caption gap-1.5',
      md: 'h-12 px-5 text-body gap-2',
      lg: 'h-14 px-6 text-body-lg gap-2',
      xl: 'h-16 px-8 text-lead gap-2.5',
    }

    const Comp = asChild ? 'span' : 'button'

    const childProps = asChild
      ? { className: cn(baseStyles, variants[variant], sizes[size], className), ref }
      : {
          className: cn(baseStyles, variants[variant], sizes[size], className),
          disabled: disabled || loading,
          ref,
          ...props,
        }

    return (
      <Comp {...childProps}>
        {loading ? (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        ) : icon && iconPosition === 'left' ? (
          <span className="flex-shrink-0">{icon}</span>
        ) : null}
        {children}
        {icon && iconPosition === 'right' && <span className="flex-shrink-0">{icon}</span>}
      </Comp>
    )
  }
)

Button.displayName = 'Button'