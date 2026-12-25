import type { TdHTMLAttributes, ThHTMLAttributes, HTMLAttributes } from 'react'
import { cn } from '../lib/cn'

export interface TableProps extends HTMLAttributes<HTMLTableElement> {
  scrollLabel?: string
}

export function Table({ className, scrollLabel, ...props }: TableProps) {
  const wrapProps = scrollLabel
    ? { role: 'region' as const, 'aria-label': scrollLabel, tabIndex: 0 }
    : {}
  return (
    <div className="ob-table-wrap" {...wrapProps}>
      <table className={cn('ob-table', className)} {...props} />
    </div>
  )
}

export function THead({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn('ob-table__head', className)} {...props} />
}

export function TBody({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn('ob-table__body', className)} {...props} />
}

export function TR({
  className,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cn('ob-table__row', className)} {...props} />
}

export interface THProps extends Omit<
  ThHTMLAttributes<HTMLTableCellElement>,
  'align'
> {
  align?: 'start' | 'end'
}

export function TH({ className, align = 'start', ...props }: THProps) {
  return (
    <th
      className={cn('ob-table__th', align === 'end' && 'is-end', className)}
      {...props}
    />
  )
}

export function TD({
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn('ob-table__td', className)} {...props} />
}
