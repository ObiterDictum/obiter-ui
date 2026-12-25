import { useEffect, useState } from 'react'
import {
  CaretLeft,
  CaretRight,
  Check,
  CopySimple,
  DotsThree,
  Warning,
  X,
} from '../icons'
import { cn } from '../lib/cn'
import { Button } from '../primitives/button'
import { KeyboardHint } from '../primitives/keyboard-hint'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '../primitives/menu'
import { StatusDot } from '../primitives/status-dot'
import { isTypingTarget } from '../shell/shell-shortcuts'
import {
  CONFIDENCE_CAVEAT,
  CONFIDENCE_EXPLANATIONS,
  CONFIDENCE_LABELS,
  DECISION_DESCRIPTIONS,
  DECISION_LABELS,
  DECISION_STATE_LABELS,
  DECISION_STATE_TONES,
  categoryLabel,
  sourceLabel,
  spanDecisionState,
  type RedactionDecision,
} from './redaction-labels'
import { formatDateTime } from './utils'

export type { RedactionDecision }

export interface DecisionBarSpan {
  id: string
  text: string
  category: string
  source: string
  confidence: 'high' | 'medium' | 'low'
  page: number | null
  pageCount: number | null
}

export interface DecisionBarRecord {
  decision: RedactionDecision
  decidedByName?: string
  decidedAt?: string
}

export interface DecisionBarProps {
  span: DecisionBarSpan | undefined
  position: number
  total: number
  decisions: Record<string, DecisionBarRecord>
  occurrences: number
  pending: boolean
  error: string | null
  canPrevious: boolean
  canNext: boolean
  onPrevious: () => void
  onNext: () => void
  onDecide: (decision: RedactionDecision) => void
  onApplyToAll: (decision: RedactionDecision) => void
  shortcuts?: boolean
}

function decisionVerb(decision: RedactionDecision) {
  if (decision === 'accept' || decision === 'override_redact') return 'Redacted'
  if (decision === 'pseudonymise') return 'Pseudonymised'
  return 'Kept visible'
}

function recordLabel(record: DecisionBarRecord) {
  const parts = [decisionVerb(record.decision)]
  if (record.decidedByName) parts.push(`by ${record.decidedByName}`)
  const detail = parts.join(' ')
  return record.decidedAt
    ? `${detail} · ${formatDateTime(record.decidedAt)}`
    : detail
}

function openOverlayPresent() {
  return Boolean(
    document.querySelector(
      'dialog[open], [role="dialog"]:not([data-closed]), [role="alertdialog"]:not([data-closed]), [role="menu"]:not([data-closed])',
    ),
  )
}

export function DecisionBar({
  span,
  position,
  total,
  decisions,
  occurrences,
  pending,
  error,
  canPrevious,
  canNext,
  onPrevious,
  onNext,
  onDecide,
  onApplyToAll,
  shortcuts = true,
}: DecisionBarProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!shortcuts || !span || pending || menuOpen) return
    function handleKey(event: KeyboardEvent) {
      const target = event.target instanceof Element ? event.target : null
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        isTypingTarget(event.target) ||
        openOverlayPresent()
      )
        return
      if (target?.closest('[contenteditable]:not([contenteditable="false" i])'))
        return
      const key = event.key.toLowerCase()
      if (
        key === 'enter' &&
        target?.closest(
          'button, a[href], [role="button"], [role="tab"], [role="combobox"]',
        )
      )
        return
      const decision: RedactionDecision | null =
        key === 'enter'
          ? 'accept'
          : key === 'r'
            ? 'reject'
            : key === 'p'
              ? 'pseudonymise'
              : null
      if (!decision) return
      event.preventDefault()
      if (decision === 'pseudonymise') {
        onDecide(decision)
      } else {
        onDecide(decision)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [shortcuts, span, pending, menuOpen, onDecide])

  if (!span) {
    return (
      <section
        className="ob-decision-bar"
        aria-label="Decide the selected span"
      >
        <p className="ob-overlay-hint">
          {total === 0
            ? 'No spans to decide.'
            : 'No span selected. Choose one in the document or in the list.'}
        </p>
      </section>
    )
  }

  const record = decisions[span.id]
  const state = spanDecisionState(record?.decision)
  const where =
    span.page === null
      ? null
      : span.pageCount === null
        ? `Page ${span.page}`
        : `Page ${span.page} of ${span.pageCount}`

  return (
    <section className="ob-decision-bar" aria-label="Decide the selected span">
      <div className="ob-decision-bar__main">
        <span className="ob-decision-bar__position" aria-hidden="true">
          {position}
        </span>
        <div className="ob-decision-bar__body">
          <div className="ob-decision-bar__heading">
            <p className="ob-decision-bar__text">{span.text}</p>
            <span className="ob-decision-bar__meta">
              {categoryLabel(span.category)}
            </span>
            <StatusDot tone={DECISION_STATE_TONES[state]}>
              {DECISION_STATE_LABELS[state]}
            </StatusDot>
          </div>
          {record ? (
            <p className="ob-decision-bar__record">{recordLabel(record)}</p>
          ) : null}
          <p className="ob-decision-bar__meta">
            {sourceLabel(span.source)} ·{' '}
            {CONFIDENCE_LABELS[span.confidence].toLowerCase()} confidence —{' '}
            <span className="ob-decision-bar__explanation">
              {CONFIDENCE_EXPLANATIONS[span.confidence]}.{' '}
            </span>
            {CONFIDENCE_CAVEAT}
          </p>
          {where ? <p className="ob-decision-bar__meta">{where}</p> : null}
        </div>
      </div>
      <div className="ob-decision-bar__actions">
        <div className="ob-decision-bar__nav">
          <Button
            variant="ghost"
            size="sm"
            className="ob-decision-bar__nav-button"
            aria-label="Previous span"
            disabled={!canPrevious || pending}
            onClick={onPrevious}
            iconStart={<CaretLeft size={14} aria-hidden="true" />}
          />
          <span className="ob-decision-bar__count">
            {position} of {total}
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="ob-decision-bar__nav-button"
            aria-label="Next span"
            disabled={!canNext || pending}
            onClick={onNext}
            iconStart={<CaretRight size={14} aria-hidden="true" />}
          />
        </div>
        <div className="ob-decision-bar__primary-actions">
          {record && occurrences > 1 ? (
            <Button
              variant="secondary"
              size="sm"
              disabled={pending}
              onClick={() => onApplyToAll(record.decision)}
              iconStart={<CopySimple size={12} aria-hidden="true" />}
            >
              Apply to all {occurrences} occurrences
            </Button>
          ) : null}
          <Menu open={menuOpen} onOpenChange={setMenuOpen}>
            <MenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={pending}
                  aria-label="More decisions for this span"
                >
                  <DotsThree size={16} aria-hidden="true" />
                </Button>
              }
            />
            <MenuContent>
              {(
                [
                  ['pseudonymise', 'P'],
                  ['override_redact', null],
                  ['override_keep', null],
                ] as const
              ).map(([decision, shortcut]) => (
                <MenuItem
                  key={decision}
                  onClick={() => {
                    setMenuOpen(false)
                    onDecide(decision)
                  }}
                >
                  <span className="ob-decision-bar__menu-copy">
                    {DECISION_LABELS[decision]}
                    <span className="ob-decision-bar__menu-detail">
                      {DECISION_DESCRIPTIONS[decision]}
                    </span>
                  </span>
                  {shortcut ? <KeyboardHint>{shortcut}</KeyboardHint> : null}
                </MenuItem>
              ))}
            </MenuContent>
          </Menu>
          <Button
            variant="secondary"
            size="sm"
            disabled={pending}
            onClick={() => onDecide('reject')}
            aria-keyshortcuts="R"
            iconStart={<X size={12} aria-hidden="true" />}
          >
            Keep visible
            <KeyboardHint className="ob-hint-gap">R</KeyboardHint>
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={pending}
            onClick={() => onDecide('accept')}
            aria-keyshortcuts="Enter"
            iconStart={<Check size={12} aria-hidden="true" />}
          >
            Redact
            <KeyboardHint className="ob-hint-gap">Enter</KeyboardHint>
          </Button>
        </div>
      </div>
      {error ? (
        <p className="ob-decision-bar__error" role="alert">
          <Warning size={14} aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </section>
  )
}

export function decisionStateClass(decision: RedactionDecision | undefined) {
  return cn(`is-${spanDecisionState(decision)}`)
}
