import { useRef, type ReactNode } from 'react'
import { Button } from '../../../primitives/button'
import { EmptyState } from '../../../primitives/empty-state'
import { Notice } from '../../../primitives/notice'
import { cn } from '../../../lib/cn'
import { ArrowClockwise, ArrowLeft, CheckCircle, Warning } from '../../../icons'
import {
  DETECTION_COVERAGE_CAVEAT,
  detectionFailureMessage,
  zeroSpanBody,
} from './span-copy'
import type { DetectionInfo, DetectionMode } from './types'

const modeCopy = {
  'heuristics+supplement': {
    title: 'Model detection did not run',
    description:
      'Names, addresses and dates of birth were not automatically detected. Check the document yourself for these categories before finalising.',
  },
  unknown: {
    title: 'Detection mode was not recorded',
    description:
      'Obiter cannot confirm whether model detection ran. Check the document yourself for names, addresses and dates of birth before relying on this output.',
  },
} as const

export type LimitedDetectionMode = Exclude<DetectionMode, 'model+supplement'>

export function DetectionModeWarning({
  detectionMode,
  role = 'note',
  action,
  className,
}: {
  detectionMode: LimitedDetectionMode
  role?: 'alert' | 'note'
  action?: ReactNode
  className?: string
}) {
  const copy = modeCopy[detectionMode]
  return (
    <Notice
      tone="warning"
      role={role}
      title={copy.title}
      icon={<Warning size={16} aria-hidden="true" />}
      action={action}
      className={cn('rd-detection-mode-warning', className)}
    >
      <p>{copy.description}</p>
    </Notice>
  )
}

export function DetectionFailure({
  filename,
  mimeType,
  reason,
  onRetry,
  retrying = false,
  retryError = null,
  onTryAnotherFile,
  uploading = false,
  uploadError = null,
  onBack,
  className,
}: {
  filename: string
  mimeType?: string | null
  reason?: string | null
  onRetry?: () => void
  retrying?: boolean
  retryError?: string | null
  onTryAnotherFile?: (file: File) => void
  uploading?: boolean
  uploadError?: string | null
  onBack?: () => void
  className?: string
}) {
  const fileRef = useRef<HTMLInputElement | null>(null)
  const message = detectionFailureMessage({ filename, mimeType, reason })
  const hasActions = Boolean(onTryAnotherFile || onBack || onRetry)
  return (
    <div className={cn('rd-detection-failure', className)}>
      <EmptyState
        title="Detection failed"
        body={`${message} This run found nothing, so nothing can be finalised from it.`}
        icon={<Warning size={28} aria-hidden="true" />}
        action={
          hasActions ? (
            <span className="rd-inline-actions">
              {onRetry ? (
                <Button
                  variant="primary"
                  loading={retrying}
                  disabled={retrying}
                  onClick={onRetry}
                >
                  Retry
                </Button>
              ) : null}
              {onTryAnotherFile ? (
                <Button
                  variant="primary"
                  loading={uploading}
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  iconStart={<ArrowClockwise size={16} aria-hidden="true" />}
                >
                  Try another file
                </Button>
              ) : null}
              {onBack ? (
                <Button
                  variant="secondary"
                  onClick={onBack}
                  iconStart={<ArrowLeft size={16} aria-hidden="true" />}
                >
                  Back
                </Button>
              ) : null}
            </span>
          ) : undefined
        }
      />
      {onTryAnotherFile ? (
        <input
          ref={fileRef}
          type="file"
          aria-label="Upload a document to redact"
          accept=".docx,.pdf,.txt"
          className="ob-sr"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) onTryAnotherFile(file)
            event.target.value = ''
          }}
        />
      ) : null}
      {retryError ? (
        <p role="alert" className="rd-inline-error">
          {retryError}
        </p>
      ) : null}
      {uploadError ? (
        <p role="alert" className="rd-inline-error">
          The document was not uploaded, so no run was started. {uploadError}
        </p>
      ) : null}
    </div>
  )
}

export function DetectionRetryWarning({
  detectionMode,
  replacementAvailable = false,
  finalized = false,
  onOpenReplacement,
  onRedetect,
  redetecting = false,
  error = null,
  className,
}: {
  detectionMode: LimitedDetectionMode
  replacementAvailable?: boolean
  finalized?: boolean
  onOpenReplacement?: () => void
  onRedetect?: () => void
  redetecting?: boolean
  error?: string | null
  className?: string
}) {
  return (
    <div className={cn('rd-retry-warning', className)}>
      <DetectionModeWarning
        detectionMode={detectionMode}
        action={
          replacementAvailable ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={onOpenReplacement}
              disabled={!onOpenReplacement}
            >
              Open replacement run
            </Button>
          ) : onRedetect ? (
            <Button
              size="sm"
              variant="secondary"
              loading={redetecting}
              iconStart={<ArrowClockwise size={16} aria-hidden="true" />}
              onClick={onRedetect}
            >
              {redetecting
                ? 'Running model detection'
                : 'Run model detection again'}
            </Button>
          ) : undefined
        }
      />
      <p className="rd-retry-warning__note">
        {replacementAvailable
          ? finalized
            ? 'A newer model-detected run is available. This finalised run stays unchanged as part of the audit history.'
            : 'A newer model-detected run is available. This run stays unchanged and can no longer be finalised.'
          : 'This creates a new run from the stored source text. This run and its review history stay unchanged.'}
      </p>
      {!replacementAvailable && error ? (
        <p className="rd-inline-error" role="alert">
          The re-detection did not start. {error}
        </p>
      ) : null}
    </div>
  )
}

export interface DetectionBannerProps {
  detection: DetectionInfo
  zeroMarks?: boolean
  stale?: boolean
  finalised?: boolean
  limitedAcknowledged?: boolean
  onLimitedAcknowledgedChange?: (checked: boolean) => void
  onRetry?: () => void
  onCancel?: () => void
  className?: string
}

export function DetectionBanner({
  detection,
  zeroMarks = false,
  stale = false,
  finalised = false,
  limitedAcknowledged = false,
  onLimitedAcknowledgedChange,
  onRetry,
  onCancel,
  className,
}: DetectionBannerProps) {
  if (detection.status === 'idle') return null

  if (detection.status === 'running') {
    return (
      <div className={cn('rd-strip rd-strip--info', className)} role="status">
        <div className="rd-strip__body">
          <p>
            {detection.total && detection.total > 0
              ? `Checking this document… ${String(detection.completed ?? 0)} of ${String(detection.total)} sections`
              : 'Checking this document…'}
          </p>
        </div>
        {onCancel ? (
          <Button variant="secondary" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    )
  }

  const failed = detection.status === 'failed'
  const cancelled = detection.status === 'cancelled'
  const unavailable = detection.status === 'unavailable'
  const partial = detection.status === 'partial'
  const limitedMode =
    detection.mode === 'model+supplement' ? null : detection.mode
  const limited =
    failed || cancelled || unavailable || partial || limitedMode !== null
  const warnings = (detection.warnings ?? []).filter(
    (warning) => warning.trim().length > 0,
  )

  if (finalised && !limited) return null

  let title = 'Automatic checking is limited'
  let body =
    warnings.length > 0
      ? warnings.join(' ')
      : 'Automatic checking can miss sensitive text. Check the pages yourself.'
  if (unavailable) {
    title = 'No text layer found'
  } else if (failed) {
    title = 'Automatic checking failed'
    body =
      detection.error ??
      'Automatic checking could not finish. Check the pages yourself and mark anything sensitive.'
  } else if (cancelled) {
    title = 'Checking was cancelled'
    body =
      'No automatic marks were added. Check the pages yourself and mark anything sensitive, or run the check again.'
  } else if (partial) {
    title = 'Some pages could not be checked automatically'
    body =
      warnings.length > 0
        ? warnings.join(' ')
        : 'Some pages had no text layer or were not fully checked. Check them yourself.'
  } else if (limitedMode && detection.mode === 'heuristics+supplement') {
    title = modeCopy['heuristics+supplement'].title
    body = modeCopy['heuristics+supplement'].description
  } else if (limitedMode && detection.mode === 'unknown') {
    title = modeCopy.unknown.title
    body = modeCopy.unknown.description
  } else if (!limited) {
    title = 'Automatic check complete'
    body =
      warnings.length > 0
        ? warnings.join(' ')
        : 'Automatic checking can still miss sensitive text. Check the pages yourself before finalising.'
  }
  if (zeroMarks && (detection.status === 'complete' || partial)) {
    body = `${body} No automatic matches were found. This does not prove the document is free of sensitive information.`
  }
  if (stale) {
    body = `${body} The review changed after finalising. Finalise again before exporting.`
  }
  const showRetry =
    onRetry && (failed || cancelled) && !(zeroMarks && (failed || cancelled))
  const showAck = limited && !finalised && onLimitedAcknowledgedChange

  return (
    <div
      className={cn(
        'rd-strip',
        limited ? 'rd-strip--warning' : 'rd-strip--info',
        className,
      )}
      role={limited ? 'note' : 'status'}
    >
      {limited ? (
        <Warning size={16} aria-hidden="true" className="rd-strip__icon" />
      ) : (
        <CheckCircle size={16} aria-hidden="true" className="rd-strip__icon" />
      )}
      <div className="rd-strip__body">
        <p className="rd-strip__title">{title}</p>
        <p>{body}</p>
        {zeroMarks && (detection.status === 'complete' || partial)
          ? null
          : null}
        {showAck ? (
          <label className="rd-ack">
            <input
              type="checkbox"
              checked={limitedAcknowledged}
              onChange={(event) =>
                onLimitedAcknowledgedChange(event.target.checked)
              }
            />
            <span>
              I understand automatic checking is limited and I have checked the
              pages myself.
            </span>
          </label>
        ) : null}
        {finalised && limited && limitedAcknowledged ? (
          <p className="rd-strip__extra">
            Automatic checking was limited. Check every page of this exported
            copy yourself before sharing it.
          </p>
        ) : null}
      </div>
      {showRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}

export { DETECTION_COVERAGE_CAVEAT, zeroSpanBody }
