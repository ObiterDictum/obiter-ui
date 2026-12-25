import { ArrowRight, FileText } from '../../icons'
import { Badge } from '../../primitives/badge'
import { Card, CardBody, CardHead } from '../../primitives/card'
import { Skeleton } from '../../primitives/skeleton'
import { formatDate } from './format'
import type { MatterSummary, RecentDocument } from './types'

export function RecentDocumentsCard({
  documents,
  loading = false,
  onOpen,
}: {
  documents: readonly RecentDocument[]
  loading?: boolean
  onOpen?: (document: RecentDocument) => void
}) {
  if (!loading && documents.length === 0) return null
  return (
    <Card aria-labelledby="recent-documents" className="ob-settings-card">
      <CardHead title="Recent documents" titleId="recent-documents">
        <span className="ob-home-card-link">
          All documents <ArrowRight size={12} aria-hidden />
        </span>
      </CardHead>
      {loading ? (
        <RowsSkeleton />
      ) : (
        <ul className="ob-home-list">
          {documents.map((document) => (
            <li key={document.documentId}>
              <button
                type="button"
                className="ob-home-row"
                onClick={() => onOpen?.(document)}
              >
                <span aria-hidden className="ob-home-row__icon">
                  <FileText size={16} />
                </span>
                <span className="ob-home-row__copy">
                  <span
                    className="ob-home-row__title"
                    title={document.filename}
                  >
                    {document.filename}
                  </span>
                  <span
                    className="ob-home-row__meta"
                    title={document.matterName}
                  >
                    {document.matterName}
                  </span>
                  <span className="ob-home-row__meta">
                    {formatDate(document.updatedAt)}
                  </span>
                </span>
                {document.redaction ? (
                  <Badge tone="success">Redacted</Badge>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export function YourMattersCard({
  matters,
  loading = false,
  error = null,
  totalMatters,
  onOpen,
}: {
  matters: readonly MatterSummary[]
  loading?: boolean
  error?: string | null
  totalMatters: number
  onOpen?: (matter: MatterSummary) => void
}) {
  return (
    <Card aria-labelledby="your-matters" className="ob-settings-card">
      <CardHead title="Your matters" titleId="your-matters">
        <span className="ob-home-card-link">
          {totalMatters > 0 ? `All ${totalMatters}` : 'All matters'}
          <ArrowRight size={12} aria-hidden />
        </span>
      </CardHead>
      {loading ? (
        <RowsSkeleton />
      ) : error ? (
        <CardBody>
          <p className="ob-settings-muted">
            Your matters could not be loaded. Open Matters to retry.
          </p>
        </CardBody>
      ) : matters.length === 0 ? (
        <CardBody>
          <p className="ob-settings-muted">No active matters yet.</p>
        </CardBody>
      ) : (
        <ul className="ob-home-list">
          {matters.map((matter) => (
            <li key={matter.id}>
              <button
                type="button"
                className="ob-home-row"
                onClick={() => onOpen?.(matter)}
              >
                <span aria-hidden className="ob-home-row__icon">
                  {matterInitials(matter)}
                </span>
                <span className="ob-home-row__copy">
                  <span className="ob-home-row__title" title={matter.name}>
                    {matter.name}
                  </span>
                  <span className="ob-home-row__meta">
                    {matterLines(matter)}
                  </span>
                  <span className="ob-home-row__meta">
                    {formatDate(matter.updatedAt)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function matterInitials(matter: MatterSummary) {
  const words = matter.name
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return 'M'
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase()
  return `${words[0]![0]}${words[1]![0]}`.toUpperCase()
}

function matterLines(matter: MatterSummary) {
  const documents =
    matter.documentCount === null
      ? null
      : `${matter.documentCount} ${
          matter.documentCount === 1 ? 'document' : 'documents'
        }`
  return [documents, matter.clientReference || null].filter(Boolean).join(' · ')
}

function RowsSkeleton() {
  return (
    <div className="ob-settings-stack ob-home-skeleton" aria-busy="true">
      <Skeleton className="ob-settings-skeleton" />
      <Skeleton className="ob-settings-skeleton" />
      <span className="ob-sr">Loading…</span>
    </div>
  )
}
