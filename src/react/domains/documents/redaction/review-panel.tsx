import type { KeyboardEvent, RefObject } from 'react'
import { SegmentedControl } from '../../../primitives/segmented-control'
import { Select } from '../../../primitives/select'
import { StatusDot } from '../../../primitives/status-dot'
import { cn } from '../../../lib/cn'
import { Lock } from '../../../icons'
import {
  categoryLabel,
  confidenceLabel,
  decisionRecord,
  decisionStateLabel,
  decisionStateTone,
  sourceLabel,
  spanDecisionState,
} from './span-copy'
import type {
  Decisions,
  RedactionSpan,
  SpanCategory,
  SpanDecisionState,
} from './types'

export type SpanFilter = 'all' | 'pending' | 'rejected' | 'accepted'

const filters: readonly SpanFilter[] = [
  'all',
  'pending',
  'rejected',
  'accepted',
]

export interface ReviewPanelProps {
  spans: readonly RedactionSpan[]
  decisions: Decisions
  counts: Record<SpanDecisionState, number>
  currentUserId?: string
  filter: SpanFilter
  onFilterChange: (filter: SpanFilter) => void
  category: string
  onCategoryChange: (category: string) => void
  source: string
  onSourceChange: (source: string) => void
  categories: readonly SpanCategory[]
  selectedId: string | null
  onSelect: (spanId: string) => void
  missingFromPage?: (spanId: string) => boolean
  pageFor?: (span: RedactionSpan) => number | null
  pageCount?: number | null
  listRef?: RefObject<HTMLDivElement | null>
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void
  className?: string
}

export function ReviewPanel({
  spans,
  decisions,
  counts,
  currentUserId,
  filter,
  onFilterChange,
  category,
  onCategoryChange,
  source,
  onSourceChange,
  categories,
  selectedId,
  onSelect,
  missingFromPage,
  pageFor,
  pageCount = null,
  listRef,
  onKeyDown,
  className,
}: ReviewPanelProps) {
  const total =
    counts.accepted + counts.rejected + counts.pseudonymised + counts.pending
  const sources = Object.entries(sourceLabel)

  const handleListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
    const node = event.currentTarget
    const options = Array.from(
      node.querySelectorAll<HTMLElement>(
        '[role="option"]:not([disabled]):not([aria-disabled="true"])',
      ),
    )
    if (options.length === 0) return
    event.preventDefault()
    const active = document.activeElement
    const index = options.findIndex(
      (option) => option === active || option.contains(active),
    )
    let next = index
    if (event.key === 'ArrowDown')
      next = index < 0 ? 0 : (index + 1) % options.length
    else if (event.key === 'ArrowUp')
      next =
        index < 0
          ? options.length - 1
          : (index - 1 + options.length) % options.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = options.length - 1
    const target = options[next]
    if (!target) return
    target.focus()
    target.click()
  }

  return (
    <aside
      className={cn('rd-review-panel', className)}
      aria-label="Detected items"
    >
      <div className="rd-review-panel__head">
        <h3 className="rd-review-panel__title">Detected items</h3>
        <span className="rd-review-panel__count">{total}</span>
      </div>
      <p className="rd-sensitive-note">
        <Lock size={12} aria-hidden="true" />
        <span>
          <strong>Original text is visible to reviewers only.</strong> Do not
          share this screen or export the schedule outside the matter.
        </span>
      </p>
      <div className="rd-review-panel__filters">
        <SegmentedControl
          label="Filter detected items"
          size="sm"
          value={filter}
          onValueChange={(next) => {
            if (filters.includes(next)) onFilterChange(next)
          }}
          options={[
            { value: 'all', label: 'All', count: total },
            { value: 'pending', label: 'Review', count: counts.pending },
            { value: 'rejected', label: 'Kept', count: counts.rejected },
            {
              value: 'accepted',
              label: 'Redacted',
              count: counts.accepted + counts.pseudonymised,
            },
          ]}
          className="rd-review-panel__segments"
        />
        <div className="rd-review-panel__selects">
          <Select
            ariaLabel="Filter by category"
            size="compact"
            value={category}
            onValueChange={(value) => onCategoryChange(value ?? 'all')}
            options={[
              { value: 'all', label: 'All categories' },
              ...categories.map((value) => ({
                value,
                label: categoryLabel[value],
              })),
            ]}
          />
          <Select
            ariaLabel="Filter by how it was detected"
            size="compact"
            value={source}
            onValueChange={(value) => onSourceChange(value ?? 'all')}
            options={[
              { value: 'all', label: 'All detectors' },
              ...sources.map(([value, label]) => ({ value, label })),
            ]}
          />
        </div>
      </div>
      <div
        ref={listRef}
        role="listbox"
        aria-label="Detected items"
        tabIndex={0}
        className="rd-review-panel__list"
        onKeyDown={handleListKeyDown}
      >
        {spans.length === 0 ? (
          <p className="rd-review-panel__empty">No items match this filter.</p>
        ) : (
          spans.map((span) => {
            const record = decisions[span.id]
            const state = spanDecisionState(record?.decision)
            const page = pageFor?.(span) ?? null
            const selected = selectedId === span.id
            const metaParts = [
              page === null
                ? null
                : `Page ${String(page)}${pageCount === null ? '' : ` of ${String(pageCount)}`}`,
              sourceLabel[span.source ?? 'model'].toLowerCase(),
              `${confidenceLabel[span.confidence ?? 'high'].toLowerCase()} confidence`,
            ].filter(Boolean)
            return (
              <button
                key={span.id}
                type="button"
                role="option"
                aria-selected={selected}
                data-span-id={span.id}
                tabIndex={selected ? 0 : -1}
                className={cn('rd-review-item', selected && 'is-selected')}
                onClick={() => onSelect(span.id)}
              >
                <span className="rd-review-item__top">
                  <span className="rd-review-item__category">
                    {categoryLabel[span.category]}
                  </span>
                  <StatusDot tone={decisionStateTone[state]}>
                    {decisionStateLabel[state]}
                  </StatusDot>
                </span>
                <span className="rd-review-item__text">{span.text}</span>
                <span className="rd-review-item__meta">
                  {metaParts.join(' · ')}
                </span>
                {missingFromPage?.(span.id) ? (
                  <span className="rd-review-item__warning">
                    Not shown on the page
                  </span>
                ) : null}
                {record ? (
                  <span className="rd-review-item__record">
                    {decisionRecord(record, currentUserId)}
                  </span>
                ) : null}
              </button>
            )
          })
        )}
      </div>
    </aside>
  )
}
