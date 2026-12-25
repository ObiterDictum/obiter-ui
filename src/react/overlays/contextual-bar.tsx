import { ArrowCounterClockwise, Check, Trash, X } from '../icons'
import { Button } from '../primitives/button'
import { KeyboardHint } from '../primitives/keyboard-hint'
import { CONFIDENCE_LABELS, categoryLabel } from './redaction-labels'

export interface ContextualAreaSelection {
  kind: 'area'
  id: string
  pageIndex: number
  pageCount: number
}

export interface ContextualSpanSelection {
  kind: 'span'
  id: string
  text: string
  category: string
  pageIndex: number
  pageCount: number
  origin: 'model' | 'manual' | 'pattern'
  confidence?: 'high' | 'medium' | 'low'
  reviewState: 'suggested' | 'confirmed' | 'kept'
  suggestion?: 'redact' | 'keep'
  occurrences?: number
  otherUnresolved?: boolean
}

export type ContextualSelection =
  ContextualAreaSelection | ContextualSpanSelection

export interface ContextualBarProps {
  selection: ContextualSelection | null
  canUndo?: boolean
  onConfirm: (spanId: string) => void
  onKeep: (spanId: string) => void
  onRemoveSpan?: (spanId: string) => void
  onRemoveArea?: (areaId: string) => void
  onApplyAll?: (spanId: string, decision: 'confirm' | 'keep') => void
  onUndo?: () => void
  label?: string
  areaLabel?: string
}

function pageLabel(pageIndex: number, pageCount: number) {
  return pageCount > 0
    ? `Page ${pageIndex + 1} of ${pageCount}`
    : `Page ${pageIndex + 1}`
}

function excerpt(text: string, maxLength: number) {
  const clean = text.replace(/\s+/gu, ' ').trim()
  if (clean.length <= maxLength) return clean
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`
}

export function ContextualBar({
  selection,
  canUndo = false,
  onConfirm,
  onKeep,
  onRemoveSpan,
  onRemoveArea,
  onApplyAll,
  onUndo,
  label = 'Selected redaction item',
  areaLabel = 'Selected covered area',
}: ContextualBarProps) {
  if (!selection) return null
  if (selection.kind === 'area') {
    return (
      <section className="ob-contextual-bar" aria-label={areaLabel}>
        <div className="ob-contextual-bar__main">
          <p className="ob-contextual-bar__title">Covered area</p>
          <p className="ob-contextual-bar__meta">
            {pageLabel(selection.pageIndex, selection.pageCount)} · Drag a
            corner to resize, drag inside to move, or use the arrow keys.
          </p>
        </div>
        <div className="ob-contextual-bar__actions">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onRemoveArea?.(selection.id)}
            iconStart={<Trash size={14} aria-hidden="true" />}
            aria-keyshortcuts="Delete"
          >
            Remove area
          </Button>
          {canUndo ? (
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

  const span = selection
  const suggested = span.reviewState === 'suggested'
  const suggestedAction = span.suggestion === 'redact' ? 'confirm' : 'keep'
  const primaryAction = suggested ? suggestedAction : null
  const occurrences = span.occurrences ?? 1
  const canApplyAll =
    occurrences > 1 &&
    Boolean(onApplyAll) &&
    (!suggested || span.otherUnresolved)
  const metaParts = [categoryLabel(span.category)]
  if (span.origin !== 'manual' && span.confidence) {
    metaParts.push(`${CONFIDENCE_LABELS[span.confidence]} confidence`)
  }
  metaParts.push(pageLabel(span.pageIndex, span.pageCount))

  return (
    <section className="ob-contextual-bar" aria-label={label}>
      <div className="ob-contextual-bar__main">
        <div className="ob-contextual-bar__heading">
          <p className="ob-contextual-bar__title">
            {suggested
              ? span.suggestion === 'redact'
                ? 'Suggested redaction'
                : 'Suggested to keep visible'
              : span.reviewState === 'confirmed'
                ? 'Redacted'
                : 'Kept visible'}
          </p>
          <span className="ob-contextual-bar__meta">
            {metaParts.join(' · ')}
          </span>
        </div>
        <p className="ob-contextual-bar__excerpt" title={span.text}>
          {excerpt(span.text, 130)}
        </p>
      </div>
      <div className="ob-contextual-bar__actions">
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
              <KeyboardHint className="ob-hint-gap">R</KeyboardHint>
            </Button>
            <Button
              variant={primaryAction === 'keep' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => onKeep(span.id)}
              iconStart={<X size={14} aria-hidden="true" />}
              aria-keyshortcuts="K"
            >
              Keep visible
              <KeyboardHint className="ob-hint-gap">K</KeyboardHint>
            </Button>
          </>
        ) : span.reviewState === 'confirmed' ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onKeep(span.id)}
            iconStart={<X size={14} aria-hidden="true" />}
            aria-keyshortcuts="K"
          >
            Keep visible
            <KeyboardHint className="ob-hint-gap">K</KeyboardHint>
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
            <KeyboardHint className="ob-hint-gap">R</KeyboardHint>
          </Button>
        )}
        {canApplyAll ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              onApplyAll?.(
                span.id,
                span.reviewState === 'kept' ? 'keep' : 'confirm',
              )
            }
          >
            Apply to all {occurrences} matches
          </Button>
        ) : null}
        {span.origin === 'manual' && onRemoveSpan ? (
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
        {canUndo ? (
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
