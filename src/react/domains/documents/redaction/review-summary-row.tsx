import { ProgressBar } from '../../../primitives/progress-bar'
import { StatusDot } from '../../../primitives/status-dot'
import { cn } from '../../../lib/cn'
import { categoryLabel, decisionStateTone } from './span-copy'
import type { SpanCategory, SpanDecisionState } from './types'

export interface CategoryLegendProps {
  categories: readonly SpanCategory[]
  className?: string
}

export function CategoryLegend({ categories, className }: CategoryLegendProps) {
  if (categories.length === 0) return null
  return (
    <ul
      className={cn('rd-category-legend', className)}
      aria-label="Category colours in this document"
    >
      {categories.map((category) => (
        <li key={category} className="rd-category-legend__item">
          <span
            aria-hidden="true"
            className="rd-category-legend__swatch"
            data-category={category}
          />
          {categoryLabel[category]}
        </li>
      ))}
    </ul>
  )
}

export interface ReviewSummaryRowProps {
  total: number
  counts: Record<SpanDecisionState, number>
  categories: readonly SpanCategory[]
  pageCount?: number | null
  replacementAvailable?: boolean
  className?: string
}

export function ReviewSummaryRow({
  total,
  counts,
  categories,
  pageCount = null,
  replacementAvailable = false,
  className,
}: ReviewSummaryRowProps) {
  const decided = total - counts.pending
  const progress = total === 0 ? 100 : (decided / total) * 100
  return (
    <div className={cn('rd-summary', className)}>
      <p className="rd-summary__progress-label">
        <span>
          {decided} of {total} detected items decided
        </span>
      </p>
      <ProgressBar
        value={progress}
        label="Review progress"
        className="rd-summary__progress"
      />
      <p className="rd-summary__status" role="status">
        {counts.pending > 0
          ? `${counts.pending} left`
          : replacementAvailable
            ? null
            : 'All items decided. Choose Finalise to continue.'}
      </p>
      <CategoryLegend categories={categories} className="rd-summary__legend" />
      <div className="rd-summary__counts">
        <StatusDot tone={decisionStateTone.accepted}>
          {`Redacted ${counts.accepted}`}
        </StatusDot>
        {counts.pseudonymised > 0 ? (
          <StatusDot tone={decisionStateTone.pseudonymised}>
            {`Pseudonymised ${counts.pseudonymised}`}
          </StatusDot>
        ) : null}
        <StatusDot tone={decisionStateTone.rejected}>
          {`Kept visible ${counts.rejected}`}
        </StatusDot>
        <StatusDot tone={decisionStateTone.pending}>
          {`Needs review ${counts.pending}`}
        </StatusDot>
        {pageCount !== null ? (
          <span className="rd-summary__pages">
            {pageCount} {pageCount === 1 ? 'page' : 'pages'}
          </span>
        ) : null}
      </div>
    </div>
  )
}
