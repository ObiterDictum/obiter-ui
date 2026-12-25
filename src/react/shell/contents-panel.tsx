import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { PagePanelToggle } from './page-panel'

export interface ContentsPanelProps {
  id?: string
  label: string
  title?: ReactNode
  overlay?: boolean
  onDismiss?: () => void
  className?: string
  children: ReactNode
}

export function ContentsPanel({
  id = 'app-shell-contents',
  label,
  title,
  overlay = false,
  onDismiss,
  className,
  children,
}: ContentsPanelProps) {
  return (
    <aside
      id={id}
      aria-label={label}
      className={cn(
        'ob-shell-contents',
        overlay && 'ob-shell-contents--overlay',
        className,
      )}
    >
      <div className="ob-shell-contents__head">
        <span className="ob-shell-contents__title">{title ?? label}</span>
        <PagePanelToggle site="panel" />
      </div>
      <div
        className="ob-shell-contents__body"
        onClick={(event) => {
          if (!overlay || !onDismiss) return
          const target = event.target
          if (target instanceof Element && target.closest('a')) onDismiss()
        }}
      >
        {children}
      </div>
    </aside>
  )
}
