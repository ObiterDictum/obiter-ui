import { Button } from '../../../primitives/button'
import { KeyboardHint } from '../../../primitives/keyboard-hint'
import { cn } from '../../../lib/cn'
import { ArrowCounterClockwise, Check, Trash, X } from '../../../icons'
import {
  categoryLabel,
  confidenceLabel,
  confirmationDecision,
  decisionStateLabel,
  excerpt,
  keepDecision,
  pageLabel,
  sameTextOccurrences,
  spanDecisionState,
} from './span-copy'
import type {
  CoveredArea,
  Decisions,
  RedactionDocumentModel,
  RedactionSpan,
  SpanDecision,
} from './types'

export interface ContextualBarProps {
  document: RedactionDocumentModel
  spans: readonly RedactionSpan[]
  areas?: readonly CoveredArea[]
  decisions: Decisions
  selectedId: string | null
  selectedKind: 'span' | 'area' | null
  canUndo?: boolean
  onConfirm: (spanId: string) => void
  onKeep: (spanId: string) => void
  onRemoveSpan?: (spanId: string) => void
  onRemoveArea?: (areaId: string) => void
  onApplyAll?: (spanId: string, decision: SpanDecision) => void
  onUndo?: () => void
  className?: string
}

export function ContextualBar({
  document,
  spans,
  areas = [],
  decisions,
  selectedId,
  selectedKind,
  canUndo = false,
  onConfirm,
  onKeep,
  onRemoveSpan,
  onRemoveArea,
  onApplyAll,
  onUndo,
  className,
}: ContextualBarProps) {
  if (!selectedId) return null
  const total = Math.max(1, document.pageCount)

  if (selectedKind === 'area') {
    const area = areas.find((item) => item.id === selectedId)
    if (!area) return null
    return (
      <section
        className={cn('rd-context', className)}
        aria-label="Selected covered area"
      >
        <div className="rd-context__main">
          <p className="rd-context__title">Covered area</p>
          <p className="rd-context__meta">
            {pageLabel(area.pageIndex, total)} · Drag a corner to resize, drag
            inside to move, or use the arrow keys.
          </p>
        </div>
        <div className="rd-context__actions">
          {onRemoveArea ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onRemoveArea(area.id)}
              iconStart={<Trash size={14} aria-hidden="true" />}
              aria-keyshortcuts="Delete"
            >
              Remove area
            </Button>
          ) : null}
          {canUndo && onUndo ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onUndo}
              iconStart={<ArrowCounterClockwise size={14} aria-hidden="true" />}
            >
              Undo
            </Button>
          ) : null}
        </div>
      </section>
    )
  }

  const span = spans.find((item) => item.id === selectedId)
  if (!span) return null
  const decision = decisions[span.id]?.decision
  const state = spanDecisionState(decision)
  const pageIndex = span.rects?.[0]?.pageIndex ?? 0
  const occurrences = sameTextOccurrences(spans, span.text).length
  const suggested = state === 'pending'
  const suggestedAction = span.suggestion === 'keep' ? 'keep' : 'confirm'
  const primaryAction = suggested ? suggestedAction : null
  const otherUnresolved = spans.some(
    (item) =>
      item.id !== span.id &&
      spanDecisionState(decisions[item.id]?.decision) === 'pending' &&
      item.text.trim().replace(/\s+/gu, ' ').toLowerCase() ===
        span.text.trim().replace(/\s+/gu, ' ').toLowerCase(),
  )
  const canApplyAll = occurrences > 1 && (!suggested || otherUnresolved)
  const title = suggested
    ? span.suggestion === 'keep'
      ? 'Suggested to keep visible'
      : 'Suggested redaction'
    : decisionStateLabel[state]

  return (
    <section
      className={cn('rd-context', className)}
      aria-label="Selected redaction item"
    >
      <div className="rd-context__main">
        <div className="rd-context__heading">
          <p className="rd-context__title">{title}</p>
          <span className="rd-context__meta">
            {span.source === 'manual'
              ? `${categoryLabel[span.category]} · ${pageLabel(pageIndex, total)}`
              : `${categoryLabel[span.category]} · ${confidenceLabel[span.confidence ?? 'high']} confidence · ${pageLabel(pageIndex, total)}`}
          </span>
        </div>
        <p className="rd-context__excerpt" title={span.text}>
          {excerpt(span.text, 130)}
        </p>
      </div>
      <div className="rd-context__actions">
        {suggested ? (
          <>
            <Button
              variant={primaryAction === 'confirm' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => onConfirm(span.id)}
              iconStart={<Check size={14} aria-hidden="true" />}
              aria-keyshortcuts="R"
            >
              Redact
              <KeyboardHint className="rd-hint">R</KeyboardHint>
            </Button>
            <Button
              variant={primaryAction === 'keep' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => onKeep(span.id)}
              iconStart={<X size={14} aria-hidden="true" />}
              aria-keyshortcuts="K"
            >
              Keep visible
              <KeyboardHint className="rd-hint">K</KeyboardHint>
            </Button>
          </>
        ) : state === 'accepted' || state === 'pseudonymised' ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onKeep(span.id)}
            iconStart={<X size={14} aria-hidden="true" />}
            aria-keyshortcuts="K"
          >
            Keep visible
            <KeyboardHint className="rd-hint">K</KeyboardHint>
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onConfirm(span.id)}
            iconStart={<Check size={14} aria-hidden="true" />}
            aria-keyshortcuts="R"
          >
            Redact
            <KeyboardHint className="rd-hint">R</KeyboardHint>
          </Button>
        )}
        {canApplyAll && onApplyAll ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              onApplyAll(
                span.id,
                state === 'rejected'
                  ? keepDecision(span)
                  : confirmationDecision(span),
              )
            }
          >
            Apply to all {occurrences} matches
          </Button>
        ) : null}
        {span.source === 'manual' && onRemoveSpan ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onRemoveSpan(span.id)}
            iconStart={<Trash size={14} aria-hidden="true" />}
            aria-keyshortcuts="Delete"
          >
            Remove mark
          </Button>
        ) : null}
        {canUndo && onUndo ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onUndo}
            iconStart={<ArrowCounterClockwise size={14} aria-hidden="true" />}
          >
            Undo
          </Button>
        ) : null}
      </div>
    </section>
  )
}
