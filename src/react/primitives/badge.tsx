import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../lib/cn'

export type BadgeTone =
  'neutral' | 'brand' | 'info' | 'success' | 'warning' | 'danger'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone
  children: ReactNode
}

export function Badge({
  tone = 'neutral',
  children,
  className,
  ...props
}: BadgeProps) {
  return (
    <span className={cn('ob-badge', `is-${tone}`, className)} {...props}>
      {children}
    </span>
  )
}
