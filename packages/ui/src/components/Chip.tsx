'use client'

import { cn } from '@impulse/shared/lib/utils'
import { forwardRef } from 'react'
import { X } from 'lucide-react'

export interface ChipProps {
  label: string
  selected?: boolean
  onSelect?: () => void
  onRemove?: () => void
  removable?: boolean
  icon?: React.ReactNode
  variant?: 'default' | 'outline' | 'filled'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  disabled?: boolean
}

export const Chip = forwardRef<HTMLButtonElement, ChipProps>(
  ({ label, selected = false, onSelect, onRemove, removable = false, icon, variant = 'default', size = 'md', className, disabled = false }, ref) => {
    const isClickable = onSelect && !disabled
    const Component = isClickable ? 'button' : 'span'

    const variants = {
      default: selected
        ? 'bg-electric text-white border-electric'
        : 'bg-white text-graphite border-gray-300 hover:border-gray-400',
      outline: selected
        ? 'bg-electric/10 text-electric border-electric'
        : 'bg-transparent text-graphite border-gray-300 hover:border-gray-400',
      filled: selected
        ? 'bg-electric text-white'
        : 'bg-gray-100 text-graphite hover:bg-gray-200',
    }

    const sizes = {
      sm: 'px-3 py-1 text-caption gap-1',
      md: 'px-4 py-1.5 text-body gap-1.5',
      lg: 'px-5 py-2 text-body-lg gap-2',
    }

    const baseStyles = 'inline-flex items-center font-medium rounded-chip border transition-all duration-200'

    return (
      <Component
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        onClick={onSelect}
        disabled={disabled}
        aria-pressed={selected}
        role={isClickable ? 'button' : undefined}
      >
        {icon && <span className="flex-shrink-0">{icon}</span>}
        <span>{label}</span>
        {removable && onRemove && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onRemove() }}
            className={cn('flex-shrink-0 p-0.5 rounded-full transition-colors', selected ? 'text-white hover:bg-white/20' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100')}
            aria-label={`Удалить ${label}`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </Component>
    )
  }
)

Chip.displayName = 'Chip'