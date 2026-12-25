import { useState } from 'react'
import { Check, X } from '../icons'
import { Button } from '../primitives/button'
import { KeyboardHint } from '../primitives/keyboard-hint'

export interface ReviewLead {
  author?: string | null
  text?: string | null
  initials?: string
  reviewerSlot?: 1 | 2 | 3 | 4 | 5 | 6
}

export interface ReviewItem {
  id?: string
  kindLabel?: string
  lead?: ReviewLead
}

export interface ReviewDecisionBarProps {
  item?: ReviewItem
  location?: string
  position: number
  total: number
  reason?: string | null
  pending: boolean
  canPrevious: boolean
  canNext: boolean
  onPrevious: () => void
  onNext: () => void
  onAccept: () => void
  onReject: () => void
}

function initialsFromAuthor(author: string | null | undefined) {
  if (!author) return '?'
  const parts = author.trim().split(/\s+/u).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return `${first}${last}`.toUpperCase() || '?'
}

export function ReviewDecisionBar({
  item,
  location,
  position,
  total,
  reason,
  pending,
  canPrevious,
  canNext,
  onPrevious,
  onNext,
  onAccept,
  onReject,
}: ReviewDecisionBarProps) {
  const lead = item?.lead
  const disabled = pending || !item || Boolean(reason)
  const slot = lead?.reviewerSlot ?? 1
  return (
    <section className="ob-review-bar" aria-label="Decision bar">
      <div className="ob-review-bar__head">
        <p className="ob-review-bar__lead">
          {lead ? (
            <>
              <span
                data-reviewer={slot}
                className={`ob-review-bar__reviewer is-slot-${slot}`}
                aria-hidden="true"
              >
                {lead.initials ?? initialsFromAuthor(lead.author)}
              </span>
              <span className="ob-review-bar__author">
                {lead.author ?? 'Unknown author'}
              </span>
              <span className="ob-review-bar__kind">
                {item?.kindLabel ?? 'Change'}
              </span>
            </>
          ) : (
            'No change selected'
          )}
        </p>
        <p className="ob-review-bar__count">
          {item ? `${position} of ${total}` : `0 of ${total}`}
        </p>
      </div>
      {location ? <p className="ob-review-bar__location">{location}</p> : null}
      <p className="ob-review-bar__text">
        {lead?.text
          ? lead.text
          : lead
            ? 'Formatting change'
            : 'Choose a change in the list, or use Next.'}
      </p>
      <div className="ob-review-bar__actions">
        <div className="ob-review-bar__nav">
          <Button
            variant="ghost"
            size="sm"
            disabled={!canPrevious || pending}
            onClick={onPrevious}
          >
            Previous{' '}
            <span aria-hidden="true">
              <KeyboardHint>K</KeyboardHint>
            </span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!canNext || pending}
            onClick={onNext}
          >
            Next{' '}
            <span aria-hidden="true">
              <KeyboardHint>J</KeyboardHint>
            </span>
          </Button>
        </div>
        {item ? (
          <div className="ob-review-bar__decide">
            <Button
              variant="secondary"
              size="sm"
              disabled={disabled}
              title={reason ?? undefined}
              onClick={onReject}
              iconStart={<X size={12} aria-hidden="true" />}
            >
              Reject{' '}
              <span aria-hidden="true">
                <KeyboardHint>R</KeyboardHint>
              </span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={disabled}
              title={reason ?? undefined}
              onClick={onAccept}
              iconStart={<Check size={12} aria-hidden="true" />}
            >
              Accept{' '}
              <span aria-hidden="true">
                <KeyboardHint>A</KeyboardHint>
              </span>
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export interface ReviewBulkBarProps {
  count: number
  versionNumber?: number
  reason?: string | null
  onAccept: () => void
  onReject: () => void
  onClear: () => void
}

export function ReviewBulkBar({
  count,
  versionNumber,
  reason,
  onAccept,
  onReject,
  onClear,
}: ReviewBulkBarProps) {
  const [confirming, setConfirming] = useState(false)
  const label = count === 1 ? '1 change' : `${count} changes`
  if (confirming) {
    const next = (versionNumber ?? 1) + 1
    return (
      <section className="ob-review-bar" aria-label="Confirm rejection">
        <p className="ob-review-bar__alert" role="alert">
          Reject {label}? This saves version {next}. Version {next - 1} stays
          available.
        </p>
        <div className="ob-review-bar__actions">
          <div className="ob-review-bar__decide">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setConfirming(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={Boolean(reason)}
              onClick={() => {
                setConfirming(false)
                onReject()
              }}
              iconStart={<X size={12} aria-hidden="true" />}
            >
              Reject {label}
            </Button>
          </div>
        </div>
      </section>
    )
  }
  return (
    <section className="ob-review-bar" aria-label="Bulk decision">
      <div className="ob-review-bar__head">
        <p className="ob-review-bar__lead">{label} selected</p>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Clear selection"
          onClick={onClear}
        >
          Clear
        </Button>
      </div>
      {reason ? (
        <p className="ob-review-bar__location" role="note">
          {reason}
        </p>
      ) : null}
      <div className="ob-review-bar__actions">
        <div className="ob-review-bar__decide">
          <Button
            variant="secondary"
            size="sm"
            disabled={Boolean(reason)}
            onClick={() => setConfirming(true)}
            iconStart={<X size={12} aria-hidden="true" />}
          >
            Reject {label}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={Boolean(reason)}
            onClick={onAccept}
            iconStart={<Check size={12} aria-hidden="true" />}
          >
            Accept {label}
          </Button>
        </div>
      </div>
    </section>
  )
}
