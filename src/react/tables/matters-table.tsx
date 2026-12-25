import { useId, useMemo, useState } from 'react'
import { EmptyState } from '../primitives/empty-state'
import { Skeleton } from '../primitives/skeleton'
import { StatusDot, type StatusTone } from '../primitives/status-dot'
import { Table, TBody, TD, TH, THead, TR } from '../primitives/table'
import { CaretRight } from '../icons'
import { cn } from '../lib/cn'
import { SortableTH, type TableSortDirection } from './data-table'
import { formatDateTime, initialsOf } from './format'

export interface MatterTileProps {
  name: string
  className?: string
}

export function MatterTile({ name, className }: MatterTileProps) {
  return (
    <span aria-hidden="true" className={cn('ob-tables-tile', className)}>
      {initialsOf(name)}
    </span>
  )
}

export interface OpenWorkPart {
  label: string
  tone?: StatusTone
}

export interface MatterTableRow {
  id: string
  name: string
  clientReference?: string | null
  jurisdiction?: string | null
  documentCount: number | null
  openWork: readonly OpenWorkPart[] | null
  lastActivity: string
}

export type MatterSortColumn = 'name' | 'documents' | 'lastActivity'

export interface MatterSort {
  column: MatterSortColumn
  direction: Exclude<TableSortDirection, 'none'>
}

export interface MattersTableProps {
  rows: readonly MatterTableRow[]
  selectedId?: string | null
  onSelect?: (matterId: string) => void
  onOpenMatter?: (matterId: string) => void
  openWorkUnavailable?: boolean
  loading?: boolean
  emptyTitle?: string
  emptyBody?: string
  sort?: MatterSort | null
  defaultSort?: MatterSort | null
  onSortChange?: (sort: MatterSort | null) => void
  caption?: string
  className?: string
}

function sortRows(
  rows: readonly MatterTableRow[],
  sort: MatterSort | null,
): MatterTableRow[] {
  if (!sort) return [...rows]
  const factor = sort.direction === 'ascending' ? 1 : -1
  return [...rows].sort((left, right) => {
    if (sort.column === 'name') {
      return (
        left.name.localeCompare(right.name, 'en', {
          sensitivity: 'base',
        }) * factor
      )
    }
    if (sort.column === 'documents') {
      return ((left.documentCount ?? 0) - (right.documentCount ?? 0)) * factor
    }
    const leftTime = Date.parse(left.lastActivity)
    const rightTime = Date.parse(right.lastActivity)
    if (Number.isNaN(leftTime) || Number.isNaN(rightTime)) {
      return left.lastActivity.localeCompare(right.lastActivity) * factor
    }
    return (leftTime - rightTime) * factor
  })
}

function nextSort(current: MatterSort | null, column: MatterSortColumn) {
  if (!current || current.column !== column) {
    return { column, direction: 'ascending' as const }
  }
  if (current.direction === 'ascending') {
    return { column, direction: 'descending' as const }
  }
  return null
}

export function MattersTable({
  rows,
  selectedId = null,
  onSelect,
  onOpenMatter,
  openWorkUnavailable = false,
  loading = false,
  emptyTitle = 'No matters yet',
  emptyBody = 'Matters you open or create will appear here.',
  sort: controlledSort,
  defaultSort = null,
  onSortChange,
  caption = 'Matters',
  className,
}: MattersTableProps) {
  const [internalSort, setInternalSort] = useState<MatterSort | null>(
    defaultSort,
  )
  const sort = controlledSort === undefined ? internalSort : controlledSort
  const sortedRows = useMemo(() => sortRows(rows, sort), [rows, sort])
  const [selectionMessage, setSelectionMessage] = useState('')
  const captionId = useId()

  function updateSort(column: MatterSortColumn) {
    const next = nextSort(sort, column)
    if (controlledSort === undefined) setInternalSort(next)
    onSortChange?.(next)
  }

  function sortFor(column: MatterSortColumn): TableSortDirection {
    if (!sort || sort.column !== column) return 'none'
    return sort.direction
  }

  function selectMatter(row: MatterTableRow) {
    onSelect?.(row.id)
    setSelectionMessage(`Selected ${row.name}`)
  }

  if (loading) {
    return (
      <div className={cn('ob-tables-table-card', className)}>
        <Table
          className="ob-table--wide"
          aria-busy="true"
          scrollLabel={caption}
        >
          <caption className="ob-sr">{caption}</caption>
          <THead>
            <TR className="ob-table__row--static">
              <TH scope="col">Matter</TH>
              <TH scope="col" align="end">
                Documents
              </TH>
              <TH scope="col">Open work</TH>
              <TH scope="col" align="end">
                Last activity
              </TH>
              <TH scope="col">
                <span className="ob-sr">Open</span>
              </TH>
            </TR>
          </THead>
          <TBody>
            {[0, 1, 2].map((index) => (
              <TR key={index} className="ob-table__row--static">
                <TD>
                  <div className="ob-tables-matter-cell">
                    <Skeleton className="ob-tables-skeleton-tile" />
                    <Skeleton className="ob-tables-skeleton-name" />
                  </div>
                </TD>
                <TD>
                  <Skeleton className="ob-tables-skeleton-count" />
                </TD>
                <TD>
                  <Skeleton className="ob-tables-skeleton-status" />
                </TD>
                <TD>
                  <Skeleton className="ob-tables-skeleton-date" />
                </TD>
                <TD />
              </TR>
            ))}
          </TBody>
        </Table>
      </div>
    )
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        body={emptyBody}
        className={cn('ob-tables-empty', className)}
      />
    )
  }

  return (
    <div className={cn('ob-tables-table-card', className)}>
      <p className="ob-sr" role="status" aria-live="polite">
        {selectionMessage}
      </p>
      <Table
        className="ob-table--wide"
        scrollLabel={caption}
        aria-labelledby={captionId}
      >
        <caption id={captionId} className="ob-sr">
          {caption}
        </caption>
        <THead>
          <TR className="ob-table__row--static">
            <SortableTH
              label="Matter"
              sort={sortFor('name')}
              onSort={() => updateSort('name')}
              sortLabel="Sort matters by name"
            />
            <SortableTH
              label="Documents"
              align="end"
              sort={sortFor('documents')}
              onSort={() => updateSort('documents')}
              sortLabel="Sort matters by document count"
            />
            <TH scope="col">Open work</TH>
            <SortableTH
              label="Last activity"
              align="end"
              sort={sortFor('lastActivity')}
              onSort={() => updateSort('lastActivity')}
              sortLabel="Sort matters by last activity"
            />
            <TH scope="col">
              <span className="ob-sr">Open</span>
            </TH>
          </TR>
        </THead>
        <TBody>
          {sortedRows.map((row) => {
            const selected = row.id === selectedId
            return (
              <TR
                key={row.id}
                className={cn(selected && 'ob-table__row--selected')}
              >
                <TD>
                  <div className="ob-tables-matter-cell">
                    <MatterTile name={row.name} />
                    <div className="ob-tables-matter-main">
                      <button
                        type="button"
                        className="ob-tables-link"
                        aria-current={selected ? 'true' : undefined}
                        onClick={() => selectMatter(row)}
                      >
                        {row.name}
                      </button>
                      <span className="ob-tables-meta-row">
                        {row.clientReference ? (
                          <span className="ob-tables-mono">
                            {row.clientReference}
                          </span>
                        ) : null}
                        {row.jurisdiction ? (
                          <span>{row.jurisdiction}</span>
                        ) : null}
                      </span>
                    </div>
                  </div>
                </TD>
                <TD className="is-end ob-tables-tabular">
                  {row.documentCount === null ? (
                    <>
                      <Skeleton className="ob-tables-skeleton-inline" />
                      <span className="ob-sr">Counting documents…</span>
                    </>
                  ) : (
                    row.documentCount
                  )}
                </TD>
                <TD>
                  <OpenWorkCell row={row} unavailable={openWorkUnavailable} />
                </TD>
                <TD className="is-end ob-tables-nowrap ob-tables-subtle">
                  <time dateTime={row.lastActivity}>
                    {formatDateTime(row.lastActivity)}
                  </time>
                </TD>
                <TD className="is-end">
                  {onOpenMatter ? (
                    <button
                      type="button"
                      className="ob-tables-icon-button"
                      aria-label={`Open ${row.name}`}
                      onClick={() => onOpenMatter(row.id)}
                    >
                      <CaretRight size={16} aria-hidden="true" />
                    </button>
                  ) : null}
                </TD>
              </TR>
            )
          })}
        </TBody>
      </Table>
    </div>
  )
}

function OpenWorkCell({
  row,
  unavailable,
}: {
  row: MatterTableRow
  unavailable: boolean
}) {
  if (unavailable) {
    return <span className="ob-tables-subtle">Unavailable</span>
  }
  if (row.openWork === null) {
    return (
      <>
        <Skeleton className="ob-tables-skeleton-status" />
        <span className="ob-sr">Reading open work…</span>
      </>
    )
  }
  if (row.openWork.length === 0) {
    return <span className="ob-tables-subtle">No open work</span>
  }
  return (
    <span className="ob-tables-status-list">
      {row.openWork.map((part) => (
        <StatusDot key={part.label} tone={part.tone}>
          {part.label}
        </StatusDot>
      ))}
    </span>
  )
}
