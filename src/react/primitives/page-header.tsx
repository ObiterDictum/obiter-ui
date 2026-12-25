import type { ReactElement, ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface PageHeaderProps {
  title: ReactNode
  titleId?: string
  subtitle?: ReactNode
  meta?: ReactNode
  primaryAction?: ReactElement
  secondaryActions?: ReactNode
  className?: string
}

export function PageHeader({
  title,
  titleId,
  subtitle,
  meta,
  primaryAction,
  secondaryActions,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('ob-page-header', className)}>
      <div className="ob-page-header__main">
        <h1 id={titleId} className="ob-page-header__title">
          {title}
        </h1>
        {subtitle ? (
          <p className="ob-page-header__subtitle">{subtitle}</p>
        ) : null}
        {meta ? <div className="ob-page-header__meta">{meta}</div> : null}
      </div>
      {primaryAction || secondaryActions ? (
        <div className="ob-page-header__actions">
          {secondaryActions}
          {primaryAction}
        </div>
      ) : null}
    </header>
  )
}
