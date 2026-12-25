import { ProgressBar } from '../primitives/progress-bar'
import { StatusDot } from '../primitives/status-dot'
import { cn } from '../lib/cn'
import { reviewCategoryLabel, type ReviewSpanCounts } from './review-copy'

export interface ReviewSummaryRowProps {
  totalSpans: number
  counts: ReviewSpanCounts
  categories?: readonly string[]
  pageCount?: number | null
  replacementRunId?: string | null
  className?: string
}

function CategoryLegend({ categories }: { categories: readonly string[] }) {
  if (categories.length === 0) return null
  return (
    <ul
      className="ob-review-legend"
      aria-label="Category colours in this document"
    >
      {categories.map((category) => (
        <li key={category} className="ob-review-legend__item">
          <span
            aria-hidden="true"
            className={cn(
              'ob-review-legend__swatch',
              `is-${category.replaceAll('_', '-')}`,
            )}
          />
          {reviewCategoryLabel(category)}
        </li>
      ))}
    </ul>
  )
}

export function ReviewSummaryRow({
  totalSpans,
  counts,
  categories = [],
  pageCount = null,
  replacementRunId = null,
  className,
}: ReviewSummaryRowProps) {
  const decidedCount = totalSpans - counts.pending
  const progress = totalSpans === 0 ? 100 : (decidedCount / totalSpans) * 100
  const remaining =
    counts.pending > 0
      ? `${counts.pending} left`
      : replacementRunId
        ? null
        : 'All spans decided. Choose Finalise to continue.'

  return (
    <div className={cn('ob-review-summary', className)}>
      <p className="ob-review-summary__count">
        <span className="ob-tables-strong">
          {decidedCount} of {totalSpans} detected spans decided
        </span>
      </p>
      <div
        className="ob-review-summary__progress"
        role="group"
        aria-label="Review progress"
      >
        <ProgressBar value={progress} />
      </div>
      {remaining ? (
        <p className="ob-review-summary__remaining" role="status">
          {remaining}
        </p>
      ) : null}
      {categories.length > 0 ? (
        <CategoryLegend categories={categories} />
      ) : null}
      <div className="ob-review-summary__states">
        <StatusDot tone="success">{`Redacted ${counts.accepted}`}</StatusDot>
        <StatusDot tone="neutral">
          {`Kept visible ${counts.rejected}`}
        </StatusDot>
        <StatusDot tone="warning">{`Needs review ${counts.pending}`}</StatusDot>
      </div>
      {pageCount === null ? null : (
        <span className="ob-tables-caption">
          {pageCount} {pageCount === 1 ? 'page' : 'pages'}
        </span>
      )}
    </div>
  )
}
