import { useId, useState, type ReactNode } from 'react'
import { Badge } from '../primitives/badge'
import { Button } from '../primitives/button'
import { EmptyState } from '../primitives/empty-state'
import { Notice } from '../primitives/notice'
import { Skeleton } from '../primitives/skeleton'
import {
  ArrowsClockwise,
  DownloadSimple,
  FileText,
  Plus,
  Table as TableIcon,
  Trash,
  Warning,
} from '../icons'
import { cn } from '../lib/cn'

export type TabularCellStatus = 'answered' | 'uncertain' | 'not_found'

export interface TabularReviewColumn {
  id: string
  key: string
  label: string
  prompt: string
}

export interface TabularReviewMatrix {
  id: string
  name: string
  description?: string | null
  documentCount: number
  columns: readonly TabularReviewColumn[]
}

export interface TabularReviewCell {
  id?: string
  documentId: string
  documentName?: string
  columnKey: string
  value?: string | null
  status?: TabularCellStatus
  sourceReference?: string | null
  sourceExcerpt?: string | null
}

export interface TabularReviewRow {
  documentId: string
  documentName: string
  cellsByColumnKey: Map<string, TabularReviewCell>
}

export function buildTabularRows(
  cells: readonly TabularReviewCell[],
): TabularReviewRow[] {
  const byDocument = new Map<string, TabularReviewRow>()
  for (const cell of cells) {
    let row = byDocument.get(cell.documentId)
    if (!row) {
      row = {
        documentId: cell.documentId,
        documentName: cell.documentName ?? 'Untitled document',
        cellsByColumnKey: new Map(),
      }
      byDocument.set(cell.documentId, row)
    }
    row.cellsByColumnKey.set(cell.columnKey, cell)
  }
  return Array.from(byDocument.values())
}

export interface MatrixGridProps {
  columns: readonly TabularReviewColumn[]
  cells: readonly TabularReviewCell[]
  caption?: string
  onOpenDocument?: (documentId: string) => void
  onOpenSource?: (cell: TabularReviewCell) => void
  className?: string
}

function MatrixCellView({
  cell,
  expanded,
  onToggleExcerpt,
  onOpenSource,
}: {
  cell: TabularReviewCell | undefined
  expanded: boolean
  onToggleExcerpt: () => void
  onOpenSource?: (cell: TabularReviewCell) => void
}) {
  if (!cell || cell.status === 'not_found' || !cell.value) {
    return <span className="ob-tabular-cell__empty">Not stated</span>
  }
  return (
    <div className="ob-tabular-cell">
      <div className="ob-tabular-cell__value-row">
        <span className="ob-tabular-cell__value">{cell.value}</span>
        {cell.status === 'uncertain' ? (
          <Badge tone="warning">
            <Warning size={11} aria-hidden="true" />
            Uncertain
          </Badge>
        ) : null}
      </div>
      {cell.sourceExcerpt ? (
        <div className="ob-tabular-cell__excerpt-group">
          <p
            className={cn(
              'ob-tabular-cell__excerpt',
              !expanded && 'ob-tabular-cell__excerpt--clamped',
            )}
          >
            “{cell.sourceExcerpt}”
          </p>
          {cell.sourceExcerpt.length > 90 ? (
            <button
              type="button"
              className="ob-tables-link ob-tables-link--small"
              aria-expanded={expanded}
              onClick={onToggleExcerpt}
            >
              {expanded ? 'Show less' : 'Expand excerpt'}
            </button>
          ) : null}
        </div>
      ) : null}
      {cell.sourceReference ? (
        onOpenSource ? (
          <button
            type="button"
            className="ob-tables-link ob-tables-link--brand ob-tables-link--small"
            onClick={() => onOpenSource(cell)}
          >
            <FileText size={11} aria-hidden="true" />
            <span>{cell.sourceReference}</span>
          </button>
        ) : (
          <span className="ob-tabular-cell__source">
            <FileText size={11} aria-hidden="true" />
            {cell.sourceReference}
          </span>
        )
      ) : null}
    </div>
  )
}

export function MatrixGrid({
  columns,
  cells,
  caption = 'Review matrix results',
  onOpenDocument,
  onOpenSource,
  className,
}: MatrixGridProps) {
  const captionId = useId()
  const [expandedCells, setExpandedCells] = useState<ReadonlySet<string>>(
    () => new Set(),
  )
  const rows = buildTabularRows(cells)

  function toggleCell(cellId: string) {
    setExpandedCells((current) => {
      const next = new Set(current)
      if (next.has(cellId)) next.delete(cellId)
      else next.add(cellId)
      return next
    })
  }

  if (rows.length === 0) {
    return (
      <EmptyState
        title="No extracted rows yet"
        body="Run extraction to scan the matter documents against these columns and populate cited answers."
      />
    )
  }

  const fitToPanel = columns.length <= 5

  return (
    <div
      className={cn('ob-tabular-grid-wrap', className)}
      role="region"
      aria-label={caption}
      tabIndex={0}
    >
      <table
        aria-labelledby={captionId}
        className={cn(
          'ob-tabular-grid',
          fitToPanel ? 'ob-tabular-grid--fit' : 'ob-tabular-grid--wide',
        )}
      >
        <caption id={captionId} className="ob-sr">
          {caption}
        </caption>
        <thead>
          <tr>
            <th scope="col" className="ob-tabular-grid__corner">
              Document
            </th>
            {columns.map((column) => (
              <th key={column.id} scope="col">
                <span className="ob-tabular-grid__column-label">
                  {column.label}
                </span>
                <span className="ob-tabular-grid__column-prompt">
                  {column.prompt}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.documentId}>
              <th scope="row" className="ob-tabular-grid__row-header">
                {onOpenDocument ? (
                  <button
                    type="button"
                    className="ob-tables-link ob-tables-link--document"
                    onClick={() => onOpenDocument(row.documentId)}
                  >
                    <FileText size={13} aria-hidden="true" />
                    <span>{row.documentName}</span>
                  </button>
                ) : (
                  <span className="ob-tabular-grid__document">
                    <FileText size={13} aria-hidden="true" />
                    <span>{row.documentName}</span>
                  </span>
                )}
              </th>
              {columns.map((column) => {
                const cell = row.cellsByColumnKey.get(column.key)
                const cellId = cell?.id ?? `${row.documentId}:${column.key}`
                return (
                  <td key={column.id}>
                    <MatrixCellView
                      cell={cell}
                      expanded={expandedCells.has(cellId)}
                      onToggleExcerpt={() => toggleCell(cellId)}
                      onOpenSource={onOpenSource}
                    />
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

export interface MatterTabularReviewSectionProps {
  matrices: readonly TabularReviewMatrix[]
  activeMatrixId?: string | null
  cells?: readonly TabularReviewCell[]
  loading?: boolean
  detailLoading?: boolean
  error?: string | null
  detailError?: string | null
  unavailable?: boolean
  running?: boolean
  creating?: boolean
  createForm?: ReactNode
  deletingId?: string | null
  onSelectMatrix?: (matrixId: string) => void
  onNewMatrix?: () => void
  onRunExtraction?: () => void
  onExportCsv?: () => void
  onDeleteMatrix?: (matrixId: string) => void
  onOpenDocument?: (documentId: string) => void
  onOpenSource?: (cell: TabularReviewCell) => void
  title?: string
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

export function MatterTabularReviewSection({
  matrices,
  activeMatrixId,
  cells = [],
  loading = false,
  detailLoading = false,
  error = null,
  detailError = null,
  unavailable = false,
  running = false,
  creating = false,
  createForm,
  deletingId = null,
  onSelectMatrix,
  onNewMatrix,
  onRunExtraction,
  onExportCsv,
  onDeleteMatrix,
  onOpenDocument,
  onOpenSource,
  title = 'Matrix review',
  headingLevel: Heading = 'h2',
  className,
}: MatterTabularReviewSectionProps) {
  const sectionId = useId()
  const activeMatrix =
    matrices.find((matrix) => matrix.id === activeMatrixId) ??
    matrices[0] ??
    null
  const rows = buildTabularRows(cells)
  const exportDisabled = !activeMatrix || rows.length === 0 || !onExportCsv

  return (
    <section
      aria-labelledby={sectionId}
      className={cn('ob-tables-section', className)}
    >
      <div className="ob-tables-section__head">
        <div className="ob-tables-section__title-group">
          <TableIcon
            size={18}
            className="ob-tables-section__icon"
            aria-hidden="true"
          />
          <Heading id={sectionId} className="ob-tables-section__title">
            {title}
          </Heading>
        </div>
        <div className="ob-tables-section__actions">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={running}
            disabled={
              !activeMatrix || !onRunExtraction || loading || unavailable
            }
            onClick={onRunExtraction}
          >
            <ArrowsClockwise size={14} aria-hidden="true" />
            Run extraction
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={exportDisabled}
            onClick={onExportCsv}
          >
            <DownloadSimple size={14} aria-hidden="true" />
            Export CSV
          </Button>
          {onNewMatrix ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={creating}
              aria-controls={creating ? `${sectionId}-form` : undefined}
              disabled={loading || unavailable}
              onClick={onNewMatrix}
            >
              <Plus size={14} aria-hidden="true" />
              New matrix
            </Button>
          ) : null}
        </div>
      </div>

      {creating && createForm ? (
        <div id={`${sectionId}-form`}>{createForm}</div>
      ) : null}

      {loading ? (
        <Skeleton className="ob-tables-skeleton-block" />
      ) : unavailable ? (
        <EmptyState
          title="Matrix review is not enabled on this server yet"
          body="Structured document comparison matrices will appear here once enabled."
        />
      ) : error ? (
        <Notice tone="danger">{error}</Notice>
      ) : matrices.length === 0 ? (
        <EmptyState
          title="No review matrices yet"
          body="Create a matrix to compare key clauses across matter documents with linked source citations."
        />
      ) : (
        <div className="ob-tables-section__body">
          <div className="ob-tables-matrix-bar">
            <div
              className="ob-tables-chip-row"
              role="group"
              aria-label="Review matrices"
            >
              {matrices.map((matrix) => {
                const selected = matrix.id === activeMatrix?.id
                return (
                  <button
                    key={matrix.id}
                    type="button"
                    className="ob-tables-chip"
                    aria-pressed={selected}
                    onClick={() => onSelectMatrix?.(matrix.id)}
                  >
                    <span>{matrix.name}</span>
                    <span className="ob-tables-chip__meta">
                      ({matrix.documentCount}{' '}
                      {matrix.documentCount === 1 ? 'doc' : 'docs'})
                    </span>
                  </button>
                )
              })}
            </div>
            {activeMatrix && onDeleteMatrix ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Delete ${activeMatrix.name}`}
                disabled={deletingId === activeMatrix.id}
                onClick={() => onDeleteMatrix(activeMatrix.id)}
              >
                <Trash size={14} aria-hidden="true" />
                Delete
              </Button>
            ) : null}
          </div>

          {activeMatrix?.description ? (
            <p className="ob-tables-section__description">
              {activeMatrix.description}
            </p>
          ) : null}

          {detailLoading ? (
            <Skeleton className="ob-tables-skeleton-block ob-tables-skeleton-block--matrix" />
          ) : detailError ? (
            <Notice tone="danger">{detailError}</Notice>
          ) : activeMatrix ? (
            <MatrixGrid
              columns={activeMatrix.columns}
              cells={cells}
              caption={`${activeMatrix.name} results`}
              onOpenDocument={onOpenDocument}
              onOpenSource={onOpenSource}
            />
          ) : null}
        </div>
      )}
    </section>
  )
}
