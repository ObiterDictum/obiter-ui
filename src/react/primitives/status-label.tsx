import type { HTMLAttributes } from 'react'
import { cn } from '../lib/cn'

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export interface StatusLabelProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'children'
> {
  children: string
  tone?: StatusTone
  variant?: 'dot' | 'tag'
}

export function StatusLabel({
  children,
  tone = 'neutral',
  variant = 'dot',
  className,
  ...props
}: StatusLabelProps) {
  if (variant === 'tag') {
    return (
      <span
        className={cn(
          'ob-status-label',
          'ob-status-label--tag',
          `is-${tone}`,
          className,
        )}
        {...props}
      >
        {children}
      </span>
    )
  }
  return (
    <span className={cn('ob-status-label', `is-${tone}`, className)} {...props}>
      <span aria-hidden="true" className="ob-status-label__dot" />
      {children}
    </span>
  )
}
