import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface ListRowProps extends HTMLAttributes<HTMLDivElement> {
  leading?: ReactNode
  trailing?: ReactNode
}

export function ListRow({
  leading,
  trailing,
  children,
  className,
  ...props
}: ListRowProps) {
  return (
    <div className={cn('ob-list-row', className)} {...props}>
      {leading ? <div className="ob-list-row__leading">{leading}</div> : null}
      <div className="ob-list-row__main">{children}</div>
      {trailing ? (
        <div className="ob-list-row__trailing">{trailing}</div>
      ) : null}
    </div>
  )
}
