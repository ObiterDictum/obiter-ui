import type { ReactNode } from 'react'
import { Badge } from '../primitives/badge'
import { Card } from '../primitives/card'
import { EmptyState } from '../primitives/empty-state'
import { Skeleton } from '../primitives/skeleton'
import { StatusDot, type StatusTone } from '../primitives/status-dot'
import { Table, TBody, TD, TH, THead, TR } from '../primitives/table'
import { CaretRight, FileText } from '../icons'
import { cn } from '../lib/cn'
import { formatDate } from './format'

export function DocumentIcon() {
  return (
    <span aria-hidden="true" className="ob-tables-file-icon">
      <FileText size={14} />
    </span>
  )
}

export interface DocumentStatusPart {
  label: string
  tone?: StatusTone
}

export interface MatterDocumentRow {
  id: string
  name: string
  versionNumber?: number | null
  fileType?: string | null
  updatedAt?: string | null
  redacted?: boolean
  verify?: readonly DocumentStatusPart[]
  redact?: readonly DocumentStatusPart[]
}

export interface MatterDocumentsTableProps {
  documents: readonly MatterDocumentRow[] | undefined
  loading?: boolean
  error?: string | null
  emptyTitle?: string
  emptyBody?: string
  emptyAction?: ReactNode
  caption?: string
  onOpenDocument?: (document: MatterDocumentRow) => void
  onOpenVerify?: (document: MatterDocumentRow) => void
  className?: string
}

function StatusPartList({
  parts,
  fallback = 'Not run',
}: {
  parts?: readonly DocumentStatusPart[]
  fallback?: string
}) {
  const resolved = parts && parts.length > 0 ? parts : [{ label: fallback }]
  return (
    <span className="ob-tables-status-list">
      {resolved.map((part) => (
        <StatusDot key={part.label} tone={part.tone ?? 'neutral'}>
          {part.label}
        </StatusDot>
      ))}
    </span>
  )
}

export function MatterDocumentsTable({
  documents,
  loading = false,
  error = null,
  emptyTitle = 'Upload documents, or start a blank document',
  emptyBody = 'A matter keeps every version of each document you add, and the Verify and Redact runs on them.',
  emptyAction,
  caption = 'Matter documents',
  onOpenDocument,
  onOpenVerify,
  className,
}: MatterDocumentsTableProps) {
  const files = documents ?? []
  if (!loading && !error && files.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        body={emptyBody}
        action={emptyAction}
        className={cn('ob-tables-empty', className)}
      />
    )
  }

  return (
    <Card
      aria-busy={loading || undefined}
      className={cn('ob-tables-card', className)}
    >
      <Table className="ob-table--wide" scrollLabel={caption}>
        <caption className="ob-sr">{caption}</caption>
        <THead>
          <TR className="ob-table__row--static">
            <TH scope="col">Document</TH>
            <TH scope="col">Verify</TH>
            <TH scope="col">Redact</TH>
            <TH scope="col" align="end">
              Updated
            </TH>
            <TH scope="col">
              <span className="ob-sr">Open</span>
            </TH>
          </TR>
        </THead>
        <TBody>
          {loading ? (
            [0, 1, 2].map((index) => (
              <TR key={index} className="ob-table__row--static">
                <TD>
                  <div className="ob-tables-document-cell">
                    <Skeleton className="ob-tables-skeleton-file" />
                    <Skeleton className="ob-tables-skeleton-name" />
                  </div>
                </TD>
                <TD>
                  <Skeleton className="ob-tables-skeleton-status" />
                </TD>
                <TD>
                  <Skeleton className="ob-tables-skeleton-status" />
                </TD>
                <TD className="is-end">
                  <Skeleton className="ob-tables-skeleton-date" />
                </TD>
                <TD />
              </TR>
            ))
          ) : error ? (
            <TR className="ob-table__row--static">
              <TD colSpan={5}>
                <span role="alert" className="ob-tables-error">
                  {error}
                </span>
              </TD>
            </TR>
          ) : (
            files.map((file) => (
              <TR key={file.id}>
                <TD>
                  <div className="ob-tables-document-cell">
                    <DocumentIcon />
                    <div className="ob-tables-document-main">
                      {onOpenDocument ? (
                        <button
                          type="button"
                          className="ob-tables-link"
                          onClick={() => onOpenDocument(file)}
                        >
                          {file.name}
                        </button>
                      ) : (
                        <span className="ob-tables-document-name">
                          {file.name}
                        </span>
                      )}
                      <span className="ob-tables-meta-row">
                        <span>
                          {file.versionNumber
                            ? `Version ${file.versionNumber}${
                                file.fileType
                                  ? ` · ${file.fileType.toUpperCase()}`
                                  : ''
                              }`
                            : 'No version'}
                        </span>
                        {file.redacted ? (
                          <Badge tone="info">Redacted copy</Badge>
                        ) : null}
                      </span>
                    </div>
                  </div>
                </TD>
                <TD className="ob-tables-nowrap">
                  {onOpenVerify ? (
                    <button
                      type="button"
                      className="ob-tables-link ob-tables-link--plain"
                      onClick={() => onOpenVerify(file)}
                    >
                      <span className="ob-sr">
                        Open Verify for {file.name}:{' '}
                      </span>
                      <StatusPartList parts={file.verify} fallback="Not run" />
                    </button>
                  ) : (
                    <StatusPartList parts={file.verify} fallback="Not run" />
                  )}
                </TD>
                <TD className="ob-tables-nowrap">
                  <StatusPartList parts={file.redact} fallback="Not run" />
                </TD>
                <TD className="is-end ob-tables-nowrap ob-tables-subtle ob-tables-tabular">
                  {file.updatedAt ? (
                    <time dateTime={file.updatedAt}>
                      {formatDate(file.updatedAt)}
                    </time>
                  ) : (
                    '—'
                  )}
                </TD>
                <TD className="is-end ob-tables-nowrap">
                  {onOpenDocument ? (
                    <button
                      type="button"
                      className="ob-tables-icon-button"
                      aria-label={`Open ${file.name}`}
                      onClick={() => onOpenDocument(file)}
                    >
                      <CaretRight size={16} aria-hidden="true" />
                    </button>
                  ) : null}
                </TD>
              </TR>
            ))
          )}
        </TBody>
      </Table>
    </Card>
  )
}
