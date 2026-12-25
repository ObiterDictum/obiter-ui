import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../lib/cn'

export function FilterRow({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      data-scroll-x="true"
      className={cn('ob-filter-row', className)}
    >
      {children}
    </div>
  )
}

export interface FilterOptionProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-pressed' | 'type'
> {
  active: boolean
  count?: number
}

export function FilterOption({
  active,
  count,
  children,
  className,
  ...props
}: FilterOptionProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn('ob-filter-option', active && 'is-active', className)}
      {...props}
    >
      {children}
      {count === undefined ? null : (
        <>
          {' '}
          <span className="ob-filter-option__count">{count}</span>
        </>
      )}
    </button>
  )
}
