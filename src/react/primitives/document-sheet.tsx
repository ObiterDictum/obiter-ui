import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface DocumentSheetProps extends HTMLAttributes<HTMLElement> {
  label?: string
  children: ReactNode
}

export function DocumentSheet({
  label,
  className,
  children,
  ...props
}: DocumentSheetProps) {
  return (
    <article
      {...props}
      aria-label={label}
      data-theme="light"
      className={cn('ob-document-sheet', className)}
    >
      {children}
    </article>
  )
}

export function DocumentPageNumber({
  page,
  total,
}: {
  page: number
  total?: number
}) {
  return (
    <p className="ob-document-page-number">
      {total ? `Page ${page} of ${total}` : `Page ${page}`}
    </p>
  )
}
