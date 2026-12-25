import { useMemo, type KeyboardEvent } from 'react'
import { cn } from '../../../lib/cn'
import {
  categoryLabel,
  decisionStateLabel,
  isProposedForRedaction,
  spanDecisionState,
} from './span-copy'
import type {
  Decisions,
  RedactionSpan,
  SpanDecisionState,
  TextPageRange,
} from './types'

export interface TextMarkSegment {
  start: number
  end: number
  span: RedactionSpan | null
}

const statePriority: Record<SpanDecisionState, number> = {
  accepted: 3,
  pseudonymised: 3,
  rejected: 1,
  pending: 2,
}

function priority(span: RedactionSpan, decisions: Decisions) {
  const state = spanDecisionState(decisions[span.id]?.decision)
  return (
    (span.source === 'manual' ? 4 : statePriority[state]) * 1_000_000 +
    (span.end - span.start)
  )
}

export function textMarkSegments(
  spans: readonly RedactionSpan[],
  pageStart: number,
  pageEnd: number,
  decisions: Decisions = {},
): TextMarkSegment[] {
  const clipped = spans
    .filter((span) => span.start < pageEnd && span.end > pageStart)
    .map((span) => ({
      span,
      start: Math.max(pageStart, span.start),
      end: Math.min(pageEnd, span.end),
    }))
    .filter((item) => item.end > item.start)
  if (clipped.length === 0)
    return [{ start: pageStart, end: pageEnd, span: null }]
  const boundaries = new Set<number>([pageStart, pageEnd])
  for (const item of clipped) {
    boundaries.add(item.start)
    boundaries.add(item.end)
  }
  const ordered = [...boundaries].sort((left, right) => left - right)
  const segments: TextMarkSegment[] = []
  for (let index = 0; index < ordered.length - 1; index += 1) {
    const start = ordered[index]
    const end = ordered[index + 1]
    if (start === undefined || end === undefined || end <= start) continue
    let best: RedactionSpan | null = null
    for (const item of clipped) {
      if (item.start <= start && item.end >= end) {
        if (!best || priority(item.span, decisions) > priority(best, decisions))
          best = item.span
      }
    }
    segments.push({ start, end, span: best })
  }
  return segments
}

function nearestBoundary(text: string, target: number) {
  if (target <= 0) return 0
  if (target >= text.length) return text.length
  const before = text.lastIndexOf('\n', target)
  if (before > target * 0.6) return before + 1
  const after = text.indexOf('\n', target)
  if (after !== -1 && after < target * 1.35) return after + 1
  const space = text.lastIndexOf(' ', target)
  return space > target * 0.75 ? space + 1 : target
}

export function textPageRanges(
  text: string,
  pageCount?: number,
): TextPageRange[] {
  if (pageCount && pageCount > 0) {
    if (pageCount === 1) return [{ index: 0, start: 0, end: text.length }]
    const ranges: TextPageRange[] = []
    let start = 0
    for (let index = 0; index < pageCount - 1; index += 1) {
      const target = Math.round((text.length * (index + 1)) / pageCount)
      let end = nearestBoundary(text, target)
      if (end <= start) end = Math.min(text.length, start + 1)
      ranges.push({ index, start, end })
      start = end
    }
    ranges.push({ index: pageCount - 1, start, end: text.length })
    return ranges
  }
  if (text.includes('\f')) {
    const parts = text.split('\f')
    let cursor = 0
    return parts.map((part, index) => {
      const start = cursor
      const end = start + part.length
      cursor = end + 1
      return { index, start, end }
    })
  }
  return [{ index: 0, start: 0, end: text.length }]
}

export interface TextDocumentPagesProps {
  text: string
  spans: readonly RedactionSpan[]
  decisions?: Decisions
  mode: 'original' | 'preview' | 'exported'
  pageCount?: number
  pageRanges?: readonly TextPageRange[]
  selectedId?: string | null
  onSelect?: (spanId: string) => void
  labelPrefix?: string
  className?: string
}

function stateLabel(span: RedactionSpan, decisions: Decisions) {
  const state = spanDecisionState(decisions[span.id]?.decision)
  return state === 'pending' && span.suggestion === 'keep'
    ? 'Suggested to keep visible'
    : decisionStateLabel[state]
}

export function TextDocumentPages({
  text,
  spans,
  decisions = {},
  mode,
  pageCount,
  pageRanges,
  selectedId = null,
  onSelect,
  labelPrefix,
  className,
}: TextDocumentPagesProps) {
  const ranges = useMemo(
    () => pageRanges ?? textPageRanges(text, pageCount),
    [pageRanges, pageCount, text],
  )
  const total = ranges.length

  const handleKey = (event: KeyboardEvent<HTMLSpanElement>, spanId: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect?.(spanId)
    }
  }

  return (
    <div className={cn('rd-text-pages', className)}>
      {ranges.map((range) => {
        const sliceRange = text.slice(range.start, range.end)
        const segments =
          mode === 'exported'
            ? [{ start: range.start, end: range.end, span: null }]
            : textMarkSegments(spans, range.start, range.end, decisions)
        return (
          <section
            key={range.index}
            className="rd-page rd-text-page"
            data-page-index={range.index}
            aria-label={`${labelPrefix ? `${labelPrefix} — ` : ''}Page ${String(range.index + 1)} of ${String(total)}`}
          >
            <div className="rd-page-paper rd-text-paper" data-theme="light">
              <div className="rd-text-page-body">
                {segments.map((segment) => {
                  const slice = text.slice(segment.start, segment.end)
                  if (!slice) return null
                  const span = segment.span
                  if (mode === 'exported' || !span) {
                    return (
                      <span key={`${segment.start}-${segment.end}`}>
                        {slice}
                      </span>
                    )
                  }
                  const decision = decisions[span.id]?.decision
                  const state = spanDecisionState(decision)
                  const proposed = isProposedForRedaction(span, decision)
                  const selected = selectedId === span.id
                  if (mode === 'preview') {
                    if (proposed) {
                      const token =
                        state === 'pseudonymised'
                          ? `[${categoryLabel[span.category]}]`
                          : '[REDACTED]'
                      return (
                        <span
                          key={`${segment.start}-${segment.end}`}
                          className={cn(
                            'rd-text-redacted',
                            state === 'pseudonymised' &&
                              'rd-text-redacted--token',
                          )}
                          data-state={state}
                          data-mark-id={span.id}
                          role="button"
                          tabIndex={0}
                          aria-pressed={selected}
                          aria-label={`${state === 'pseudonymised' ? 'Pseudonymised' : state === 'pending' ? 'Suggested redaction' : 'Marked for redaction'}: ${span.text}`}
                          onClick={() => onSelect?.(span.id)}
                          onKeyDown={(event) => handleKey(event, span.id)}
                        >
                          {token}
                        </span>
                      )
                    }
                    return (
                      <span
                        key={`${segment.start}-${segment.end}`}
                        className="rd-text-kept-preview"
                        data-mark-id={span.id}
                        data-state={state}
                        role="button"
                        tabIndex={0}
                        aria-pressed={selected}
                        aria-label={`Kept visible: ${span.text}`}
                        onClick={() => onSelect?.(span.id)}
                        onKeyDown={(event) => handleKey(event, span.id)}
                      >
                        {slice}
                      </span>
                    )
                  }
                  return (
                    <span
                      key={`${segment.start}-${segment.end}`}
                      className="rd-text-mark"
                      data-mark-id={span.id}
                      data-span-id={span.id}
                      data-state={state}
                      data-category={span.category}
                      data-selected={selected ? 'true' : 'false'}
                      role="button"
                      tabIndex={0}
                      aria-pressed={selected}
                      aria-label={`${stateLabel(span, decisions)}: ${span.text}. ${categoryLabel[span.category]}`}
                      onClick={() => onSelect?.(span.id)}
                      onKeyDown={(event) => handleKey(event, span.id)}
                    >
                      {slice}
                    </span>
                  )
                })}
              </div>
              {sliceRange.length === 0 ? (
                <p className="rd-text-empty">This page is empty.</p>
              ) : null}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export function textOffsetInDocument(
  container: HTMLElement,
  node: Node,
  offset: number,
): number | null {
  const element = node instanceof Element ? node : node.parentElement
  const pageBody = element?.closest<HTMLElement>('[data-text-page]')
  if (!pageBody || !container.contains(pageBody)) return null
  const pageStart = Number(pageBody.dataset.textStart ?? '0')
  const range = document.createRange()
  range.selectNodeContents(pageBody)
  try {
    range.setEnd(node, offset)
  } catch {
    return null
  }
  return pageStart + range.toString().length
}
