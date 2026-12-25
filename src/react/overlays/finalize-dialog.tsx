import { useId, useState } from 'react'
import { DownloadSimple, Lock, Warning } from '../icons'
import { cn } from '../lib/cn'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../primitives/dialog'
import { StatusDot } from '../primitives/status-dot'
import { errorMessage } from './utils'

export type RedactionOutputMode = 'redacted' | 'pseudonymised'
export type RedactionDetectionMode =
  'model+supplement' | 'heuristics+supplement' | 'unknown'

export interface MixedTextGroup {
  key: string
  text: string
  category: string
  removed: readonly string[]
  kept: readonly string[]
}

export interface FinalizeRequest {
  outputMode: RedactionOutputMode
  degradedDetectionAcknowledged?: boolean
  unknownDetectionAcknowledged?: boolean
}

export interface FinalizeDialogProps {
  sourceFilename: string
  totalSpans: number
  counts: {
    accepted: number
    rejected: number
    pseudonymised: number
    undecided: number
  }
  firstUndecidedSpanId?: string | null
  mixedTextGroups?: readonly MixedTextGroup[]
  detectionMode?: RedactionDetectionMode
  triggerLabel?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onShowSpan?: (spanId: string) => void
  onFinalize: (input: FinalizeRequest) => Promise<void> | void
  pending?: boolean
  error?: string | null
  defaultOutputMode?: RedactionOutputMode
}

export const DETECTION_COVERAGE_CAVEAT =
  'Detection finds candidates, not everything sensitive in a document.'

const outputModeOrder: RedactionOutputMode[] = ['redacted', 'pseudonymised']

const outputModes = {
  redacted: {
    title: 'Redacted PDF',
    body: 'For disclosure outside the firm. Every page is an image, with the accepted text removed rather than covered by a box over live text.',
  },
  pseudonymised: {
    title: 'Pseudonymised Word',
    body: 'Names are replaced with consistent category tokens so the document stays editable. Internal work only; the token map stays restricted and audited.',
  },
} satisfies Record<RedactionOutputMode, { title: string; body: string }>

export function FinalizeDialog({
  sourceFilename,
  totalSpans,
  counts,
  firstUndecidedSpanId,
  mixedTextGroups = [],
  detectionMode = 'model+supplement',
  triggerLabel = 'Finalise',
  open: controlledOpen,
  onOpenChange,
  onShowSpan,
  onFinalize,
  pending = false,
  error,
  defaultOutputMode = 'redacted',
}: FinalizeDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false)
  const [outputMode, setOutputMode] =
    useState<RedactionOutputMode>(defaultOutputMode)
  const [detectionConfirmed, setDetectionConfirmed] = useState(false)
  const [pagesReviewed, setPagesReviewed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const detectionTitleId = useId()
  const open = controlledOpen ?? uncontrolledOpen
  const setOpen = onOpenChange ?? setUncontrolledOpen
  const undecided = counts.undecided
  const limitedDetectionMode =
    detectionMode === 'model+supplement' ? null : detectionMode
  const mixed = mixedTextGroups
  const blocked =
    undecided > 0 ||
    mixed.length > 0 ||
    Boolean(limitedDetectionMode && !detectionConfirmed) ||
    !pagesReviewed
  const busy = pending || submitting

  function close() {
    setOpen(false)
    setDetectionConfirmed(false)
    setPagesReviewed(false)
    setLocalError(null)
  }

  async function submit() {
    if (blocked || busy) return
    setLocalError(null)
    setSubmitting(true)
    try {
      await onFinalize({
        outputMode,
        ...(limitedDetectionMode === 'heuristics+supplement'
          ? { degradedDetectionAcknowledged: true }
          : limitedDetectionMode === 'unknown'
            ? { unknownDetectionAcknowledged: true }
            : {}),
      })
      close()
    } catch (cause) {
      setLocalError(
        errorMessage(cause, 'The redaction run could not be finalised.'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Button
        variant="primary"
        onClick={() => setOpen(true)}
        iconStart={<Lock size={16} aria-hidden="true" />}
      >
        {triggerLabel}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => (nextOpen ? setOpen(true) : close())}
      >
        <DialogContent size="lg">
          <DialogTitle>Finalise this redaction?</DialogTitle>
          <DialogDescription>
            {sourceFilename} · {totalSpans} detected spans.
          </DialogDescription>
          <div className="ob-overlay-stack">
            <div className="ob-finalize-counts">
              <StatusDot tone="success">{`${counts.accepted} redacted`}</StatusDot>
              <StatusDot tone="neutral">{`${counts.rejected} kept visible`}</StatusDot>
              {counts.pseudonymised > 0 ? (
                <StatusDot tone="info">
                  {`${counts.pseudonymised} pseudonymised`}
                </StatusDot>
              ) : null}
              <StatusDot tone={undecided > 0 ? 'warning' : 'neutral'}>
                {`${undecided} undecided`}
              </StatusDot>
            </div>

            {undecided > 0 ? (
              <div className="ob-finalize-warning" role="alert">
                <Warning size={16} aria-hidden="true" />
                <p>
                  {undecided === 1
                    ? '1 detected span has no decision yet.'
                    : `${undecided} detected spans have no decision yet.`}{' '}
                  Obiter will not finalise a run with undecided spans: an
                  undecided span is not the same as a span you chose to keep.
                </p>
                {onShowSpan && firstUndecidedSpanId ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      close()
                      onShowSpan(firstUndecidedSpanId)
                    }}
                  >
                    Show them
                  </Button>
                ) : null}
              </div>
            ) : null}

            {mixed.length > 0 ? (
              <MixedTextBlock
                groups={mixed}
                onShow={(spanId) => {
                  close()
                  onShowSpan?.(spanId)
                }}
              />
            ) : null}

            {limitedDetectionMode ? (
              <div
                className="ob-finalize-warning"
                role="alert"
                aria-labelledby={detectionTitleId}
              >
                <Warning size={16} aria-hidden="true" />
                <div className="ob-finalize-warning__body">
                  <p
                    id={detectionTitleId}
                    className="ob-finalize-warning__title"
                  >
                    {limitedDetectionMode === 'heuristics+supplement'
                      ? 'Model detection did not run'
                      : 'Detection mode was not recorded'}
                  </p>
                  <p>
                    {limitedDetectionMode === 'heuristics+supplement'
                      ? 'Names, addresses and dates of birth were not automatically detected. Check the document yourself for these categories before finalising.'
                      : 'Obiter cannot confirm whether model detection ran. Check the document yourself for names, addresses and dates of birth before relying on this output.'}
                  </p>
                </div>
              </div>
            ) : null}

            <fieldset className="ob-finalize-fieldset">
              <legend className="ob-finalize-legend">Output</legend>
              {outputModeOrder.map((mode) => (
                <label
                  key={mode}
                  className={cn(
                    'ob-finalize-option',
                    outputMode === mode && 'is-checked',
                  )}
                >
                  <input
                    type="radio"
                    name="redaction-output-mode"
                    checked={outputMode === mode}
                    onChange={() => setOutputMode(mode)}
                  />
                  <span className="ob-finalize-option__body">
                    <span className="ob-finalize-option__title">
                      {outputModes[mode].title}
                    </span>
                    <span className="ob-finalize-option__text">
                      {outputModes[mode].body}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className="ob-finalize-info">
              <p className="ob-finalize-info__title">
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

            <div className="ob-finalize-checks">
              {limitedDetectionMode ? (
                <label className="ob-finalize-check is-warning">
                  <input
                    type="checkbox"
                    checked={detectionConfirmed}
                    onChange={(event) =>
                      setDetectionConfirmed(event.target.checked)
                    }
                  />
                  {limitedDetectionMode === 'heuristics+supplement'
                    ? 'I acknowledge that model detection did not run, and I have checked the document myself for names, addresses and dates of birth.'
                    : 'I acknowledge that the detection mode was not recorded, and I have checked the document myself for names, addresses and dates of birth.'}
                </label>
              ) : null}
              <label className="ob-finalize-check">
                <input
                  type="checkbox"
                  checked={pagesReviewed}
                  onChange={(event) => setPagesReviewed(event.target.checked)}
                />
                <span>
                  <span className="ob-finalize-option__title">
                    I have reviewed every page
                  </span>
                  {DETECTION_COVERAGE_CAVEAT} I have read the document myself
                  and I will check every page of the disclosure copy before it
                  leaves the firm.
                </span>
              </label>
            </div>

            {error || localError ? (
              <p role="alert" className="ob-overlay-error">
                {error ?? localError}
              </p>
            ) : null}

            <div className="ob-overlay-actions">
              <p className="ob-finalize-status">
                {undecided > 0
                  ? `${undecided} still undecided.`
                  : mixed.length > 0
                    ? 'Make the repeated text consistent to finalise.'
                    : pagesReviewed
                      ? 'Ready to finalise.'
                      : 'Confirm the page review to finalise.'}
              </p>
              <DialogClose
                render={<Button variant="secondary">Cancel</Button>}
              />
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
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

function MixedTextBlock({
  groups,
  onShow,
}: {
  groups: readonly MixedTextGroup[]
  onShow: (spanId: string) => void
}) {
  return (
    <div className="ob-finalize-warning" role="alert">
      <Warning size={16} aria-hidden="true" />
      <div className="ob-finalize-warning__body">
        <p className="ob-finalize-warning__title">
          {groups.length === 1
            ? 'One piece of text has different decisions.'
            : `${groups.length} pieces of text have different decisions.`}
        </p>
        <p>
          The same words are redacted in one place and kept visible in another,
          so the copy would still show what you decided to remove. Decide each
          group the same way before finalising.
        </p>
        <ul className="ob-finalize-mixed">
          {groups.map((group) => (
            <li key={group.key} className="ob-finalize-mixed__row">
              <span className="ob-finalize-mixed__text">{group.text}</span>
              <span className="ob-overlay-hint">{group.category}</span>
              <span className="ob-overlay-hint">
                {group.removed.length} redacted · {group.kept.length} kept
                visible
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="ob-finalize-mixed__action"
                onClick={() => onShow(group.kept[0] ?? group.removed[0] ?? '')}
              >
                Show them
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
