import { useId, useState } from 'react'
import {
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '../../../primitives/dialog'
import { Button } from '../../../primitives/button'
import { StatusDot } from '../../../primitives/status-dot'
import { cn } from '../../../lib/cn'
import { DownloadSimple, Lock, Warning } from '../../../icons'
import { DetectionModeWarning } from './detection'
import {
  DETECTION_COVERAGE_CAVEAT,
  categoryLabel,
  decisionCounts,
  mixedTextGroups,
} from './span-copy'
import type {
  Decisions,
  DetectionMode,
  FinalizeInput,
  RedactionSpan,
} from './types'

const outputModes = {
  redacted: {
    title: 'Redacted PDF',
    body: 'For disclosure outside the firm. Every page is an image, with the accepted text removed rather than covered by a box over live text.',
  },
  pseudonymised: {
    title: 'Pseudonymised Word',
    body: 'Names are replaced with consistent category tokens so the document stays editable. Internal work only; the token map stays restricted and audited.',
  },
} as const

export interface FinalizeDialogProps {
  filename: string
  spans: readonly RedactionSpan[]
  decisions: Decisions
  detectionMode?: DetectionMode
  outputMode?: 'redacted' | 'pseudonymised'
  onShowSpan?: (spanId: string) => void
  onFinalize: (input: FinalizeInput) => void | Promise<void>
  finalizing?: boolean
  error?: string | null
  disabled?: boolean
  triggerLabel?: string
  className?: string
}

export function FinalizeDialog({
  filename,
  spans,
  decisions,
  detectionMode = 'model+supplement',
  outputMode: initialOutputMode = 'redacted',
  onShowSpan,
  onFinalize,
  finalizing = false,
  error = null,
  disabled = false,
  triggerLabel = 'Finalise',
  className,
}: FinalizeDialogProps) {
  const radioName = useId()
  const [open, setOpen] = useState(false)
  const [outputMode, setOutputMode] = useState<'redacted' | 'pseudonymised'>(
    initialOutputMode,
  )
  const [detectionConfirmed, setDetectionConfirmed] = useState(false)
  const [pagesReviewed, setPagesReviewed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)

  const counts = decisionCounts(spans, decisions)
  const undecided = counts.pending
  const limitedDetectionMode =
    detectionMode === 'model+supplement' ? null : detectionMode
  const mixed = mixedTextGroups(spans, decisions)
  const blocked =
    undecided > 0 ||
    mixed.length > 0 ||
    Boolean(limitedDetectionMode && !detectionConfirmed) ||
    !pagesReviewed
  const firstUndecided = spans.find((span) => !decisions[span.id]?.decision)?.id

  const close = () => {
    setOpen(false)
    setDetectionConfirmed(false)
    setPagesReviewed(false)
    setLocalError(null)
  }

  const submit = async () => {
    if (blocked || submitting) return
    setSubmitting(true)
    setLocalError(null)
    try {
      await onFinalize({
        outputMode,
        ...(limitedDetectionMode === 'heuristics+supplement'
          ? { degradedDetectionAcknowledged: true }
          : limitedDetectionMode === 'unknown'
            ? { unknownDetectionAcknowledged: true }
            : {}),
        pagesReviewed,
      })
      close()
    } catch {
      setLocalError('The review could not be finalised. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const busy = finalizing || submitting

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) setOpen(true)
        else close()
      }}
    >
      <Button
        variant="primary"
        size="sm"
        disabled={disabled}
        onClick={() => setOpen(true)}
        iconStart={<Lock size={14} aria-hidden="true" />}
        className={className}
      >
        {triggerLabel}
      </Button>
      <DialogContent size="lg">
        <DialogTitle>Finalise this redaction?</DialogTitle>
        <DialogDescription>
          {filename} · {spans.length} detected items.
        </DialogDescription>
        <div className="rd-dialog-stack">
          <div className="rd-dialog-counts">
            <StatusDot tone="success">{`${String(counts.accepted)} redacted`}</StatusDot>
            <StatusDot tone="neutral">{`${String(counts.rejected)} kept visible`}</StatusDot>
            {counts.pseudonymised > 0 ? (
              <StatusDot tone="info">
                {`${String(counts.pseudonymised)} pseudonymised`}
              </StatusDot>
            ) : null}
            <StatusDot tone={undecided > 0 ? 'warning' : 'neutral'}>
              {`${String(undecided)} undecided`}
            </StatusDot>
          </div>

          {undecided > 0 ? (
            <div className="rd-warning-note" role="alert">
              <Warning size={16} aria-hidden="true" />
              <p>
                {undecided === 1
                  ? '1 detected item has no decision yet.'
                  : `${String(undecided)} detected items have no decision yet.`}{' '}
                Obiter will not finalise a run with undecided items: an
                undecided item is not the same as an item you chose to keep.
              </p>
              {onShowSpan && firstUndecided ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    close()
                    onShowSpan(firstUndecided)
                  }}
                >
                  Show them
                </Button>
              ) : null}
            </div>
          ) : null}

          {mixed.length > 0 ? (
            <div className="rd-warning-note" role="alert">
              <Warning size={16} aria-hidden="true" />
              <div>
                <p>
                  {mixed.length === 1
                    ? 'One piece of text has different decisions.'
                    : `${String(mixed.length)} pieces of text have different decisions.`}
                </p>
                <p className="rd-warning-note__detail">
                  The same words are redacted in one place and kept visible in
                  another, so the copy would still show what you decided to
                  remove. Decide each group the same way before finalising.
                </p>
                <ul className="rd-mixed-list">
                  {mixed.map((group) => (
                    <li key={group.key} className="rd-mixed-list__item">
                      <span className="rd-mixed-list__text">{group.text}</span>
                      <span className="rd-mixed-list__meta">
                        {categoryLabel[group.category]} · {group.removed.length}{' '}
                        redacted · {group.kept.length} kept visible
                      </span>
                      {onShowSpan ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            close()
                            onShowSpan(group.kept[0] ?? group.removed[0] ?? '')
                          }}
                        >
                          Show them
                        </Button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}

          {limitedDetectionMode ? (
            <DetectionModeWarning
              detectionMode={limitedDetectionMode}
              role="alert"
            />
          ) : null}

          <fieldset className="rd-fieldset">
            <legend className="rd-fieldset__legend">Output</legend>
            {(['redacted', 'pseudonymised'] as const).map((mode) => (
              <label
                key={mode}
                className={cn(
                  'rd-option-card',
                  outputMode === mode && 'is-selected',
                )}
              >
                <input
                  type="radio"
                  name={radioName}
                  checked={outputMode === mode}
                  onChange={() => setOutputMode(mode)}
                />
                <span className="rd-option-card__body">
                  <span className="rd-option-card__title">
                    {outputModes[mode].title}
                  </span>
                  <span className="rd-option-card__copy">
                    {outputModes[mode].body}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>

          <div className="rd-finalize-note">
            <p className="rd-finalize-note__title">
              {outputMode === 'redacted'
                ? 'What the disclosure copy contains'
                : 'What the editable copy contains'}
            </p>
            <p>
              {outputMode === 'redacted'
                ? 'One image-only PDF per page: selectable text, fonts, comments, annotations, form fields and attachments are not in the file. Visible text, page layout and the redaction bars are kept.'
                : 'A Word document with the accepted text replaced by consistent category tokens, keeping its formatting so it stays editable.'}
            </p>
            <p>
              The redaction schedule is a separate, access-controlled file and
              is never part of the copy you download here.
            </p>
          </div>

          <div className="rd-finalize-checks">
            {limitedDetectionMode ? (
              <label className="rd-check-card">
                <input
                  type="checkbox"
                  checked={detectionConfirmed}
                  onChange={(event) =>
                    setDetectionConfirmed(event.target.checked)
                  }
                />
                <span>
                  {limitedDetectionMode === 'heuristics+supplement'
                    ? 'I acknowledge that model detection did not run, and I have checked the document myself for names, addresses and dates of birth.'
                    : 'I acknowledge that the detection mode was not recorded, and I have checked the document myself for names, addresses and dates of birth.'}
                </span>
              </label>
            ) : null}
            <label className="rd-check-card">
              <input
                type="checkbox"
                checked={pagesReviewed}
                onChange={(event) => setPagesReviewed(event.target.checked)}
              />
              <span>
                <strong className="rd-check-card__title">
                  I have reviewed every page
                </strong>
                <span className="rd-check-card__copy">
                  {DETECTION_COVERAGE_CAVEAT} I have read the document myself
                  and I will check every page of the disclosure copy before it
                  leaves the firm.
                </span>
              </span>
            </label>
          </div>

          {error || localError ? (
            <p className="rd-dialog-error" role="alert">
              {localError ?? error}
            </p>
          ) : null}

          <DialogFooter>
            <p className="rd-finalize-footnote">
              {undecided > 0
                ? `${String(undecided)} still undecided.`
                : mixed.length > 0
                  ? 'Make the repeated text consistent to finalise.'
                  : pagesReviewed
                    ? 'Ready to finalise.'
                    : 'Confirm the page review to finalise.'}
            </p>
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button
              variant="primary"
              loading={busy}
              disabled={blocked || busy}
              onClick={() => void submit()}
              iconStart={<DownloadSimple size={16} aria-hidden="true" />}
            >
              {outputMode === 'redacted'
                ? 'Finalise redacted PDF'
                : 'Finalise pseudonymised copy'}
            </Button>
          </DialogFooter>
        </div>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  )
}
