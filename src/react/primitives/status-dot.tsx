import type { HTMLAttributes } from 'react'
import { cn } from '../lib/cn'

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export interface StatusDotProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'children'
> {
  children: string
  tone?: StatusTone
}

export function StatusDot({
  children,
  tone = 'neutral',
  className,
  ...props
}: StatusDotProps) {
  return (
    <span className={cn('ob-status', `is-${tone}`, className)} {...props}>
      <span aria-hidden="true" className="ob-dot" />
      {children}
    </span>
  )
}
