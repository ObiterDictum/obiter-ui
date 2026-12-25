import { useEffect, useId, useRef, useState } from 'react'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import {
  Popover,
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
} from '../../primitives/popover'
import { CaretLeft, CaretRight, X } from '../../icons'
import { VerificationSourceEvidence } from './VerificationSourceEvidence'
import {
  verificationLocationLabel,
  verificationStateLabel,
  verificationStateTone,
  verificationTypeLabel,
  verificationUncertainty,
  verificationUnmappedLabel,
  type VerificationUnmappedReason,
} from './verification-copy'
import type {
  VerificationEvidencePassage,
  VerificationFindingView,
} from './types'

export interface VerificationEvidencePanelProps {
  open: boolean
  finding: VerificationFindingView | null
  position?: string
  canGoPrevious?: boolean
  canGoNext?: boolean
  onPrevious?: () => void
  onNext?: () => void
  onClose: () => void
  onShowInDocument?: () => void
  placement?: 'floating' | 'drawer'
  anchor?: Element | null
  storedVersionNote?: string
  unmappedReason?: VerificationUnmappedReason | null
  runId?: string | null
  evidencePassages?: readonly VerificationEvidencePassage[]
  evidenceState?: 'loading' | 'error' | 'ready'
  evidenceError?: string | null
  onRetryEvidence?: () => void
}

export function VerificationEvidencePanel({
  open,
  finding,
  position = '',
  canGoPrevious = false,
  canGoNext = false,
  onPrevious,
  onNext,
  onClose,
  onShowInDocument,
  placement = 'floating',
  anchor = null,
  storedVersionNote = '',
  unmappedReason = null,
  runId = null,
  evidencePassages,
  evidenceState = 'ready',
  evidenceError,
  onRetryEvidence,
}: VerificationEvidencePanelProps) {
  const titleId = useId()
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const anchorRef = useRef<Element | null>(anchor)
  anchorRef.current = anchor

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: PointerEvent) {
      const target = event.target
      if (!(target instanceof Element)) return
      if (
        target.closest(
          '[data-verification-panel],[data-verification-marker],[data-verification-controls]',
        )
      ) {
        return
      }
      closeRef.current()
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.isComposing) return
      closeRef.current()
      if (
        anchorRef.current &&
        'focus' in anchorRef.current &&
        typeof anchorRef.current.focus === 'function'
      ) {
        ;(anchorRef.current as HTMLElement).focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (!open || !finding) return null
  const close = (restoreFocus: boolean) => {
    onClose()
    if (
      restoreFocus &&
      anchor &&
      'focus' in anchor &&
      typeof anchor.focus === 'function'
    ) {
      ;(anchor as HTMLElement).focus()
    }
  }
  const body = (
    <PanelBody
      key={finding.id}
      finding={finding}
      titleId={titleId}
      position={position}
      storedVersionNote={storedVersionNote}
      unmappedReason={unmappedReason}
      onShowInDocument={onShowInDocument}
      canGoPrevious={canGoPrevious}
      canGoNext={canGoNext}
      onPrevious={onPrevious}
      onNext={onNext}
      onClose={() => close(true)}
      onEscape={() => close(true)}
      runId={runId}
      evidencePassages={evidencePassages}
      evidenceState={evidenceState}
      evidenceError={evidenceError}
      onRetryEvidence={onRetryEvidence}
    />
  )

  if (placement === 'drawer') {
    return (
      <div
        data-verification-panel
        data-placement="drawer"
        role="dialog"
        aria-modal={false}
        aria-labelledby={titleId}
        className="ob-research-evidence-panel ob-research-evidence-panel--drawer"
      >
        {body}
      </div>
    )
  }

  return (
    <Popover
      open
      onOpenChange={(next, details) => {
        if (next) return
        details.cancel()
      }}
    >
      <PopoverPortal>
        <PopoverPositioner
          anchor={anchor ?? undefined}
          side="top"
          align="start"
          sideOffset={10}
        >
          <PopoverPopup
            data-verification-panel
            data-placement="floating"
            role="dialog"
            aria-modal={false}
            aria-labelledby={titleId}
            className="ob-research-evidence-panel ob-research-evidence-panel--floating"
          >
            {body}
          </PopoverPopup>
        </PopoverPositioner>
      </PopoverPortal>
    </Popover>
  )
}

function PanelBody({
  finding,
  titleId,
  position,
  storedVersionNote,
  unmappedReason,
  onShowInDocument,
  canGoPrevious,
  canGoNext,
  onPrevious,
  onNext,
  onClose,
  onEscape,
  runId,
  evidencePassages,
  evidenceState,
  evidenceError,
  onRetryEvidence,
}: {
  finding: VerificationFindingView
  titleId: string
  position: string
  storedVersionNote: string
  unmappedReason: VerificationUnmappedReason | null
  onShowInDocument?: () => void
  canGoPrevious: boolean
  canGoNext: boolean
  onPrevious?: () => void
  onNext?: () => void
  onClose: () => void
  onEscape: () => void
  runId: string | null
  evidencePassages?: readonly VerificationEvidencePassage[]
  evidenceState: 'loading' | 'error' | 'ready'
  evidenceError?: string | null
  onRetryEvidence?: () => void
}) {
  const [evidenceOpen, setEvidenceOpen] = useState(false)
  const hasEvidenceSource = Boolean(runId) || evidencePassages !== undefined
  return (
    <div
      className="ob-research-evidence-panel__body"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.nativeEvent.isComposing) return
        event.stopPropagation()
        onEscape()
      }}
    >
      <div className="ob-research-evidence-panel__head">
        <div className="ob-research-evidence-panel__title-wrap">
          <h2 id={titleId} className="ob-research-evidence-panel__title">
            {finding.authorityLabel}
          </h2>
          <div className="ob-research-evidence-panel__badges">
            <Badge tone="neutral">{verificationTypeLabel(finding.type)}</Badge>
            <Badge tone={verificationStateTone(finding.state)}>
              {verificationStateLabel(finding)}
            </Badge>
            {verificationLocationLabel(finding.location) ? (
              <Badge tone="neutral">
                {verificationLocationLabel(finding.location)}
              </Badge>
            ) : null}
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Close evidence"
          onClick={onClose}
        >
          <X size={16} aria-hidden />
        </Button>
      </div>

      <p className="ob-research-evidence-panel__explanation">
        {finding.explanation}
      </p>

      <p className="ob-research-evidence-panel__excerpt">{finding.excerpt}</p>

      {onShowInDocument ? (
        <Button variant="secondary" size="sm" onClick={onShowInDocument}>
          Show in document
        </Button>
      ) : null}
      {unmappedReason ? (
        <p className="ob-research-evidence-panel__note is-warning" role="note">
          {verificationUnmappedLabel(unmappedReason)}
        </p>
      ) : null}
      {verificationUncertainty(finding) ? (
        <p className="ob-research-evidence-panel__note">
          {verificationUncertainty(finding)}
        </p>
      ) : null}

      <div className="ob-research-evidence-panel__footer">
        <span className="ob-research-evidence-panel__position">{position}</span>
        <div className="ob-research-evidence-panel__nav">
          <Button
            variant="ghost"
            size="sm"
            aria-label="Previous finding"
            disabled={!canGoPrevious}
            onClick={onPrevious}
          >
            <CaretLeft size={14} aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Next finding"
            disabled={!canGoNext}
            onClick={onNext}
          >
            <CaretRight size={14} aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setEvidenceOpen((value) => !value)}
          >
            {evidenceOpen ? 'Hide evidence' : 'View evidence'}
          </Button>
        </div>
      </div>

      {evidenceOpen ? (
        <div className="ob-research-evidence-panel__evidence">
          {hasEvidenceSource ? (
            <VerificationSourceEvidence
              finding={finding}
              passages={evidencePassages}
              state={evidenceState}
              errorMessage={evidenceError}
              onRetry={onRetryEvidence}
            />
          ) : (
            <p className="ob-research-evidence-panel__note">
              The checked source passage could not be loaded.
            </p>
          )}
          <p className="ob-research-evidence-panel__version">
            {storedVersionNote}
          </p>
        </div>
      ) : (
        <p className="ob-research-evidence-panel__version">
          {storedVersionNote}
        </p>
      )}
    </div>
  )
}
