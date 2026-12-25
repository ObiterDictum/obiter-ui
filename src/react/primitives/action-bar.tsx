import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface ActionBarProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'title'
> {
  label: string
  context?: ReactNode
  status?: ReactNode
  navigation?: ReactNode
  secondary?: ReactNode
  primary?: ReactNode
  warning?: ReactNode
}

export function ActionBar({
  label,
  context,
  status,
  navigation,
  secondary,
  primary,
  warning,
  className,
  children,
  ...props
}: ActionBarProps) {
  return (
    <section
      {...props}
      aria-label={label}
      className={cn('ob-action-bar', className)}
    >
      {warning ? <div className="ob-action-bar__warning">{warning}</div> : null}
      <div className="ob-action-bar__row">
        <div className="ob-action-bar__context">
          {context}
          {status ? (
            <div className="ob-action-bar__status">{status}</div>
          ) : null}
        </div>
        <div className="ob-action-bar__actions">
          {navigation ? (
            <div className="ob-action-bar__navigation">{navigation}</div>
          ) : null}
          {secondary}
          {primary}
          {children}
        </div>
      </div>
    </section>
  )
}
