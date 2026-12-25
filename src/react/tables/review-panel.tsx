import { useId } from 'react'
import { Lock } from '../icons'
import { Select } from '../primitives/select'
import { ReviewList, ReviewListRow } from '../primitives/review-list-row'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../primitives/tabs'
import { cn } from '../lib/cn'
import {
  REVIEW_DECISION_STATE_LABELS,
  REVIEW_DECISION_STATE_TONES,
  REVIEW_SOURCE_LABELS,
  reviewCategoryLabel,
  reviewConfidenceLabel,
  reviewDetectionSummary,
  reviewSourceLabel,
  type ReviewSpanCounts,
  type ReviewSpanDecisionState,
} from './review-copy'

export type SpanFilter = 'all' | 'pending' | 'rejected' | 'accepted'

const SPAN_FILTERS: readonly SpanFilter[] = [
  'all',
  'pending',
  'rejected',
  'accepted',
]

function isSpanFilter(value: string | null): value is SpanFilter {
  return value !== null && SPAN_FILTERS.includes(value as SpanFilter)
}

export interface ReviewSpanItem {
  id: string
  category: string
  text: string
  source: string
  confidence: string
  state?: ReviewSpanDecisionState
  page?: number | null
  decisionLabel?: string | null
  missingFromPage?: boolean
}

export interface ReviewPanelProps {
  spans: readonly ReviewSpanItem[]
  counts: ReviewSpanCounts
  filter: SpanFilter
  onFilterChange: (filter: SpanFilter) => void
  category: string
  onCategoryChange: (category: string) => void
  source: string
  onSourceChange: (source: string) => void
  categories?: readonly string[]
  selectedId: string | null
  onSelect: (spanId: string) => void
  pageCount?: number | null
  bySource?: {
    rampartModel: number
    rampartDeterministic: number
    ukSupplement: number
  } | null
  title?: string
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

export function ReviewPanel({
  spans,
  counts,
  filter,
  onFilterChange,
  category,
  onCategoryChange,
  source,
  onSourceChange,
  categories,
  selectedId,
  onSelect,
  pageCount = null,
  bySource,
  title = 'Detected spans',
  headingLevel: Heading = 'h2',
  className,
}: ReviewPanelProps) {
  const headingId = useId()
  const decided =
    counts.accepted + counts.rejected + counts.pseudonymised + counts.pending
  const availableCategories =
    categories ?? Array.from(new Set(spans.map((span) => span.category)))
  const summary = bySource ? reviewDetectionSummary(bySource) : null

  return (
    <aside
      className={cn('ob-review-panel', className)}
      aria-labelledby={headingId}
    >
      <div className="ob-review-panel__head">
        <Heading id={headingId} className="ob-review-panel__title">
          {title}
        </Heading>
        <span className="ob-review-panel__count">{decided}</span>
      </div>
      <p className="ob-review-panel__notice">
        <Lock size={12} aria-hidden="true" />
        <span>
          <span className="ob-tables-strong">
            Original text is visible to reviewers only.
          </span>{' '}
          Do not share this screen or export the schedule outside the matter.
        </span>
      </p>
      <Tabs
        value={filter}
        onValueChange={(value) => {
          if (isSpanFilter(value)) onFilterChange(value)
        }}
        className="ob-review-panel__tabs"
      >
        <div className="ob-review-panel__filters">
          <TabsList aria-label="Filter spans">
            <TabsTrigger value="all">All {decided}</TabsTrigger>
            <TabsTrigger value="pending">
              Unreviewed {counts.pending}
            </TabsTrigger>
            <TabsTrigger value="rejected">Kept {counts.rejected}</TabsTrigger>
            <TabsTrigger value="accepted">
              Redacted {counts.accepted}
            </TabsTrigger>
          </TabsList>
        </div>
        <div className="ob-review-panel__selects">
          <Select
            ariaLabel="Filter by category"
            value={category}
            onValueChange={(value) => onCategoryChange(value ?? 'all')}
            options={[
              { value: 'all', label: 'All categories' },
              ...availableCategories.map((value) => ({
                value,
                label: reviewCategoryLabel(value),
              })),
            ]}
          />
          <Select
            ariaLabel="Filter by how it was detected"
            value={source}
            onValueChange={(value) => onSourceChange(value ?? 'all')}
            options={[
              { value: 'all', label: 'All detectors' },
              ...Object.entries(REVIEW_SOURCE_LABELS).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
        </div>
        <TabsContent value={filter} className="ob-review-panel__body">
          {spans.length === 0 ? (
            <p className="ob-review-panel__empty" role="status">
              No spans match this filter.
            </p>
          ) : (
            <ReviewList label="Detected spans">
              {spans.map((span) => {
                const state = span.state ?? 'pending'
                const page = span.page ?? null
                const metaParts = []
                if (page !== null) {
                  metaParts.push(
                    `Page ${page}${
                      pageCount === null ? '' : ` of ${pageCount}`
                    }`,
                  )
                }
                metaParts.push(
                  reviewSourceLabel(span.source).toLowerCase(),
                  `${reviewConfidenceLabel(span.confidence).toLowerCase()} confidence`,
                )
                return (
                  <ReviewListRow
                    key={span.id}
                    role="option"
                    selected={selectedId === span.id}
                    category={reviewCategoryLabel(span.category)}
                    state={REVIEW_DECISION_STATE_LABELS[state]}
                    tone={REVIEW_DECISION_STATE_TONES[state]}
                    text={span.text}
                    meta={
                      <>
                        {metaParts.join(' · ')}
                        {span.missingFromPage ? (
                          <span className="ob-tables-warning-text">
                            {' '}
                            Not shown on the page
                          </span>
                        ) : null}
                      </>
                    }
                    detail={span.decisionLabel}
                    wrapText
                    onClick={() => onSelect(span.id)}
                  />
                )
              })}
            </ReviewList>
          )}
        </TabsContent>
      </Tabs>
      <div className="ob-review-panel__foot">
        {summary ? <p className="ob-tables-caption">{summary}</p> : null}
        <p className="ob-tables-caption">
          The redaction schedule is a separate file. It lists each decision
          without the removed words.
        </p>
      </div>
    </aside>
  )
}
