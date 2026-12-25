import type { Key, ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface ResponsiveTableColumn<Row> {
  id: string
  header: string
  cell: (row: Row) => ReactNode
  widthClassName?: string
  align?: 'start' | 'end'
  stacked?: 'block' | 'inline' | 'labelled'
}

export interface ResponsiveTableProps<Row> {
  label: string
  columns: readonly ResponsiveTableColumn<Row>[]
  rows: readonly Row[]
  rowKey: (row: Row) => Key
  hideHeader?: boolean
  className?: string
}

export function ResponsiveTable<Row>({
  label,
  columns,
  rows,
  rowKey,
  hideHeader = false,
  className,
}: ResponsiveTableProps<Row>) {
  return (
    <div
      className={cn(
        'ob-responsive-table',
        hideHeader && 'ob-responsive-table--hide-header',
        className,
      )}
    >
      <table
        role="table"
        aria-label={label}
        className="ob-responsive-table__table"
      >
        <colgroup>
          {columns.map((column) => (
            <col key={column.id} className={column.widthClassName} />
          ))}
        </colgroup>
        <thead role="rowgroup" className="ob-responsive-table__head">
          <tr role="row" className="ob-responsive-table__row">
            {columns.map((column) => (
              <th
                key={column.id}
                role="columnheader"
                scope="col"
                className={cn(
                  'ob-responsive-table__th',
                  column.align === 'end' && 'is-end',
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="ob-responsive-table__body">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              role="row"
              className="ob-responsive-table__row"
            >
              {columns.map((column, index) => {
                const stacked =
                  column.stacked ?? (index === 0 ? 'block' : 'inline')
                return (
                  <td
                    key={column.id}
                    role="cell"
                    className={cn(
                      'ob-responsive-table__cell',
                      `ob-responsive-table__cell--${stacked}`,
                      column.align === 'end' && 'is-end',
                    )}
                  >
                    {stacked === 'labelled' ? (
                      <span
                        aria-hidden="true"
                        className="ob-responsive-table__label"
                      >
                        {column.header}:
                      </span>
                    ) : null}
                    {column.cell(row)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
