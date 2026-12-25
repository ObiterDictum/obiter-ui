import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { ContentFrame } from './content-frame'
import { PagePanelToggle } from './page-panel'

export interface PageScaffoldProps {
  title: ReactNode
  eyebrow?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
  compact?: boolean
}

export function PageScaffold({
  title,
  eyebrow,
  description,
  actions,
  children,
  className,
  compact = false,
}: PageScaffoldProps) {
  return (
    <ContentFrame
      className={cn(
        'ob-page-scaffold',
        compact && 'ob-page-scaffold--compact',
        className,
      )}
    >
      {compact ? (
        <header className="ob-page-scaffold__head ob-page-scaffold__head--compact">
          <div className="ob-page-scaffold__compact-row">
            <div className="ob-page-scaffold__compact-title">
              <PagePanelToggle className="ob-page-scaffold__toggle" />
              <h1 className="ob-page-scaffold__title ob-page-scaffold__title--compact">
                {title}
              </h1>
              {eyebrow ? (
                <p className="ob-page-scaffold__eyebrow">{eyebrow}</p>
              ) : null}
            </div>
            {actions ? (
              <div className="ob-page-scaffold__actions ob-page-scaffold__actions--compact">
                {actions}
              </div>
            ) : null}
          </div>
          {description ? (
            <div className="ob-page-scaffold__description">{description}</div>
          ) : null}
        </header>
      ) : (
        <header className="ob-page-scaffold__head">
          <div className="ob-page-scaffold__main">
            {eyebrow ? (
              <p className="ob-page-scaffold__eyebrow">{eyebrow}</p>
            ) : null}
            <div className="ob-page-scaffold__title-row">
              <PagePanelToggle />
              <h1 className="ob-page-scaffold__title">{title}</h1>
            </div>
            {description ? (
              <div className="ob-page-scaffold__description">{description}</div>
            ) : null}
          </div>
          {actions ? (
            <div className="ob-page-scaffold__actions">{actions}</div>
          ) : null}
        </header>
      )}
      <div className="ob-page-scaffold__body">{children}</div>
    </ContentFrame>
  )
}
