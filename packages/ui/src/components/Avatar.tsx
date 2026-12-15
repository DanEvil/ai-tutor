'use client'

import * as React from 'react'
import { cn } from '@impulse/shared/lib/utils'
import { forwardRef } from 'react'
import { User } from 'lucide-react'

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null
  alt?: string
  name?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  shape?: 'circle' | 'square'
  status?: 'online' | 'offline' | 'busy' | 'away'
  statusPosition?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
}

const sizes = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
  '2xl': 'w-24 h-24 text-xl',
}

const statusSizes = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-3.5 h-3.5',
  '2xl': 'w-4 h-4',
}

const statusColors = {
  online: 'bg-green-500',
  offline: 'bg-gray-400',
  busy: 'bg-red-500',
  away: 'bg-amber-500',
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, name, size = 'md', shape = 'circle', status, statusPosition = 'bottom-right', ...props }, ref) => {
    const showStatus = !!status
    const statusSize = statusSizes[size]
    const statusColor = statusColors[status || 'offline']

    const positionClasses = {
      'bottom-right': 'bottom-0 right-0',
      'bottom-left': 'bottom-0 left-0',
      'top-right': 'top-0 right-0',
      'top-left': 'top-0 left-0',
    }

    return (
      <div
        ref={ref}
        className={cn('relative inline-flex shrink-0', className)}
        {...props}
      >
        <div
          className={cn(
            'overflow-hidden bg-gray-100 flex items-center justify-center text-white font-medium',
            sizes[size],
            shape === 'circle' ? 'rounded-full' : 'rounded-lg'
          )}
        >
          {src ? (
            <img
              src={src}
              alt={alt || name || 'Avatar'}
              className="w-full h-full object-cover"
            />
          ) : name ? (
            <span>{getInitials(name)}</span>
          ) : (
            <User className="w-1/2 h-1/2 text-gray-400" />
          )}
        </div>
        {showStatus && (
          <span
            className={cn(
              'absolute border-2 border-white rounded-full',
              statusColor,
              statusSize,
              positionClasses[statusPosition]
            )}
            aria-label={`Статус: ${status === 'online' ? 'в сети' : status === 'offline' ? 'не в сети' : status === 'busy' ? 'занят' : '자리 비움'}`}
          />
        )}
      </div>
    )
  }
)

Avatar.displayName = 'Avatar'

export const AvatarGroup = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { max?: number; size?: AvatarProps['size'] }>(
  ({ className, max = 5, size = 'md', children, ...props }, ref) => {
    const kids = React.Children.toArray(children)
    const visible = kids.slice(0, max)
    const remaining = kids.length - max

    return (
      <div ref={ref} className={cn('flex -space-x-2', className)} {...props}>
        {visible.map((child, index) =>
          React.cloneElement(child as React.ReactElement, {
            key: index,
            size,
            className: cn('ring-2 ring-white', (child as React.ReactElement).props.className),
          })
        )}
        {remaining > 0 && (
          <div
            className={cn(
              'flex items-center justify-center bg-gray-100 text-gray-600 font-medium border-2 border-white',
              sizes[size],
              'rounded-full'
            )}
            aria-label={`${remaining} ещё`}
          >
            +{remaining}
          </div>
        )}
      </div>
    )
  }
)
AvatarGroup.displayName = 'AvatarGroup'