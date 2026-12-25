import type { ReactNode } from 'react'
import { TH, type THProps } from '../primitives/table'
import { CaretDown, CaretUp } from '../icons'
import { cn } from '../lib/cn'

export type TableSortDirection = 'ascending' | 'descending' | 'none'

export interface SortableTHProps extends Omit<THProps, 'children'> {
  label: ReactNode
  sort?: TableSortDirection
  onSort?: () => void
  sortLabel?: string
}

export function SortableTH({
  label,
  sort = 'none',
  onSort,
  sortLabel,
  align = 'start',
  className,
  scope = 'col',
  ...props
}: SortableTHProps) {
  return (
    <TH
      {...props}
      scope={scope}
      align={align}
      aria-sort={onSort ? sort : undefined}
      className={cn('ob-table__th--sortable', className)}
    >
      {onSort ? (
        <button
          type="button"
          className="ob-table__sort"
          onClick={onSort}
          data-sort={sort}
        >
          <span>{label}</span>
          {sortLabel ? <span className="ob-sr"> {sortLabel}</span> : null}
          <span className="ob-table__sort-icon" aria-hidden="true">
            {sort === 'ascending' ? (
              <CaretUp size={12} />
            ) : sort === 'descending' ? (
              <CaretDown size={12} />
            ) : (
              <span className="ob-table__sort-idle">↕</span>
            )}
          </span>
        </button>
      ) : (
        label
      )}
    </TH>
  )
}
