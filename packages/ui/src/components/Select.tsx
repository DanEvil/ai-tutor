'use client'

import { cn } from '@impulse/shared/lib/utils'
import { forwardRef } from 'react'
import { ChevronDown } from 'lucide-react'

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string
  error?: string
  hint?: string
  options: { value: string; label: string }[]
  placeholder?: string
  fullWidth?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, options, placeholder, fullWidth = true, size = 'md', id, ...props }, ref) => {
    const selectId = id || `select-${Math.random().toString(36).slice(2, 9)}`
    const hintId = hint ? `${selectId}-hint` : undefined
    const errorId = error ? `${selectId}-error` : undefined
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

    const sizeClasses = {
      sm: 'py-2 text-sm pr-8',
      md: 'py-3 text-body pr-10',
      lg: 'py-4 text-lg pr-10',
    }

    return (
      <div className={cn('w-full', fullWidth ? 'max-w-xs' : '', className)}>
        {label && (
          <label htmlFor={selectId} className="block text-caption font-medium text-graphite mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={cn(
              'w-full rounded-input border bg-white text-graphite appearance-none',
              'transition-colors duration-200',
              'focus:outline-none focus:ring-2 focus:ring-electric focus:border-transparent',
              'disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed',
              'pl-4',
              sizeClasses[size],
              error
                ? 'border-error focus:ring-error'
                : 'border-gray-300 hover:border-gray-400'
            )}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={describedBy}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        </div>
        {error && (
          <p id={errorId} className="mt-1.5 text-caption text-error" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="mt-1.5 text-caption text-gray-500">
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Select.displayName = 'Select'