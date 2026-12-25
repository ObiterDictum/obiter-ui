import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface EmptyStateProps {
  title: ReactNode
  titleAs?: 'h2' | 'h3' | 'h4' | 'p'
  body?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({
  title,
  titleAs: Title = 'h2',
  body,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('ob-empty', className)}>
      {icon ? (
        <div aria-hidden="true" className="ob-empty__icon">
          {icon}
        </div>
      ) : null}
      <div className="ob-empty__main">
        <Title className="ob-empty__title">{title}</Title>
        {body ? <div className="ob-empty__body">{body}</div> : null}
      </div>
      {action ? <div className="ob-empty__action">{action}</div> : null}
    </div>
  )
}
