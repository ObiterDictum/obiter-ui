import { useState } from 'react'
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from '../../../primitives/menu'
import { Button } from '../../../primitives/button'
import { KeyboardHint } from '../../../primitives/keyboard-hint'
import { StatusDot } from '../../../primitives/status-dot'
import { cn } from '../../../lib/cn'
import {
  CaretLeft,
  CaretRight,
  Check,
  CopySimple,
  DotsThree,
  Warning,
  X,
} from '../../../icons'
import { useDecisionShortcuts } from './decision-shortcuts'
import {
  CONFIDENCE_CAVEAT,
  categoryLabel,
  confidenceExplanation,
  confidenceLabel,
  decisionDescription,
  decisionLabel,
  decisionRecord,
  decisionStateLabel,
  decisionStateTone,
  sourceLabel,
  spanDecisionState,
} from './span-copy'
import type { Decisions, RedactionSpan, SpanDecision } from './types'

export interface DecisionBarProps {
  span: RedactionSpan | undefined
  position: number
  total: number
  decisions: Decisions
  currentUserId?: string
  page?: number | null
  pageCount?: number | null
  occurrences?: number
  pending?: boolean
  error?: string | null
  canPrevious?: boolean
  canNext?: boolean
  onPrevious?: () => void
  onNext?: () => void
  onDecide: (decision: SpanDecision) => void
  onApplyToAll?: (decision: SpanDecision) => void
  enableShortcuts?: boolean
  className?: string
}

export function DecisionBar({
  span,
  position,
  total,
  decisions,
  currentUserId,
  page = null,
  pageCount = null,
  occurrences = 1,
  pending = false,
  error = null,
  canPrevious = false,
  canNext = false,
  onPrevious,
  onNext,
  onDecide,
  onApplyToAll,
  enableShortcuts = true,
  className,
}: DecisionBarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  useDecisionShortcuts(
    enableShortcuts && Boolean(span) && !pending && !menuOpen,
    onDecide,
  )

  if (!span) {
    return (
      <section
        className={cn('rd-decision-bar', className)}
        aria-label="Decide the selected item"
      >
        <p className="rd-decision-bar__empty">
          {total === 0
            ? 'No items to decide.'
            : 'No item selected. Choose one on the page or in the list.'}
        </p>
      </section>
    )
  }

  const record = decisions[span.id]
  const state = spanDecisionState(record?.decision)
  const where =
    page === null
      ? null
      : pageCount === null
        ? `Page ${page}`
        : `Page ${page} of ${pageCount}`

  return (
    <section
      className={cn('rd-decision-bar', className)}
      aria-label="Decide the selected item"
    >
      <div className="rd-decision-bar__main">
        <span className="rd-decision-bar__position">{position}</span>
        <div className="rd-decision-bar__body">
          <div className="rd-decision-bar__heading">
            <p className="rd-decision-bar__text">{span.text}</p>
            <span className="rd-decision-bar__category">
              {categoryLabel[span.category]}
            </span>
            <StatusDot tone={decisionStateTone[state]}>
              {decisionStateLabel[state]}
            </StatusDot>
          </div>
          {record ? (
            <p className="rd-decision-bar__record">
              {decisionRecord(record, currentUserId)}
            </p>
          ) : null}
          <p className="rd-decision-bar__source">
            {sourceLabel[span.source ?? 'model']} ·{' '}
            {confidenceLabel[span.confidence ?? 'high'].toLowerCase()}{' '}
            confidence
            {' — '}
            <span>{confidenceExplanation[span.confidence ?? 'high']}. </span>
            {CONFIDENCE_CAVEAT}
          </p>
          {where ? <p className="rd-decision-bar__page">{where}</p> : null}
        </div>
      </div>
      <div className="rd-decision-bar__actions">
        <div className="rd-decision-bar__nav">
          <Button
            variant="ghost"
            size="sm"
            className="rd-icon-button"
            aria-label="Previous item"
            disabled={!canPrevious || pending}
            onClick={onPrevious}
            iconStart={<CaretLeft size={14} aria-hidden="true" />}
          />
          <span className="rd-decision-bar__count">
            {position} of {total}
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="rd-icon-button"
            aria-label="Next item"
            disabled={!canNext || pending}
            onClick={onNext}
            iconStart={<CaretRight size={14} aria-hidden="true" />}
          />
        </div>
        <div className="rd-decision-bar__buttons">
          {record && occurrences > 1 && onApplyToAll ? (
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
                  className="rd-icon-button"
                  disabled={pending}
                  aria-label="More decisions for this item"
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
                  <span className="rd-menu-copy">
                    <span>{decisionLabel[decision]}</span>
                    <span className="rd-menu-copy__detail">
                      {decisionDescription[decision]}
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
            <KeyboardHint className="rd-hint">R</KeyboardHint>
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
            <KeyboardHint className="rd-hint">Enter</KeyboardHint>
          </Button>
        </div>
      </div>
      {error ? (
        <p className="rd-inline-error rd-decision-bar__error" role="alert">
          <Warning size={14} aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </section>
  )
}
