import { useRef, type ReactNode } from 'react'
import { Button } from '../../primitives/button'
import { Skeleton } from '../../primitives/skeleton'
import { StatusDot } from '../../primitives/status-dot'
import { Clock, Info, ListChecks, Warning } from '../../icons'
import { cn } from '../../lib/cn'
import { formatRunTime } from './format'
import { VerificationFindingsIndex } from './VerificationFindingsIndex'
import {
  verificationCountsLabel,
  verificationFailureLabel,
  verificationFailureTitle,
  verificationFindingCounts,
  verificationRunTimestamp,
  verificationSummaryCounts,
  verificationTypeLabel,
  verificationStateLabel,
  verificationStoredVersionNote,
  verificationVersionNote,
} from './verification-copy'
import type {
  VerificationFailureCode,
  VerificationFindingView,
  VerificationRun,
} from './types'

export interface VerificationDockProps {
  panel?: boolean
  id?: string
  loading?: boolean
  unavailableMessage?: string | null
  errorMessage?: string | null
  run?: VerificationRun | null
  findings?: readonly VerificationFindingView[]
  findingsPending?: boolean
  findingsError?: string | null
  hasNextPage?: boolean
  loadingMore?: boolean
  startPending?: boolean
  ready?: boolean
  dirty?: boolean
  stale?: boolean
  unreadableText?: VerificationFailureCode | null
  checkedVersionNumber?: number
  currentVersionNumber?: number
  currentUserId?: string
  indexOpen?: boolean
  startError?: string | null
  onStartRun?: () => void
  onOpenFinding?: (findingId: string) => void
  onOpenIndex?: () => void
  onCloseIndex?: () => void
  onDismissFinding?: (
    finding: VerificationFindingView,
    reason: string | null,
  ) => void | Promise<void>
  onUndismissFinding?: (findingId: string) => void
  onRetryFindings?: () => void
  onLoadMoreFindings?: () => void
}

const stateRank: Record<VerificationFindingView['state'], number> = {
  flagged: 0,
  review_required: 1,
  not_checked: 2,
  clear: 3,
}

function nextActionableFinding(findings: readonly VerificationFindingView[]) {
  return [...findings]
    .filter((finding) => !finding.dismissal && finding.state !== 'clear')
    .sort((a, b) => stateRank[a.state] - stateRank[b.state])[0]
}

export function VerificationDock({
  panel = false,
  id = 'verification-dock',
  loading = false,
  unavailableMessage = null,
  errorMessage = null,
  run = null,
  findings = [],
  findingsPending = false,
  findingsError = null,
  hasNextPage = false,
  loadingMore = false,
  startPending = false,
  ready = true,
  dirty = false,
  stale = false,
  unreadableText = null,
  checkedVersionNumber,
  currentVersionNumber,
  currentUserId,
  indexOpen = false,
  startError = null,
  onStartRun,
  onOpenFinding,
  onOpenIndex,
  onCloseIndex,
  onDismissFinding,
  onUndismissFinding,
  onRetryFindings,
  onLoadMoreFindings,
}: VerificationDockProps) {
  const statusRef = useRef<HTMLParagraphElement>(null)

  if (loading) {
    return (
      <VerificationFrame panel={panel} id={id}>
        <Skeleton className="ob-research-dock__skeleton" />
      </VerificationFrame>
    )
  }
  if (unavailableMessage) {
    return (
      <VerificationFrame panel={panel} id={id}>
        <p className="ob-research-dock__muted">{unavailableMessage}</p>
      </VerificationFrame>
    )
  }
  if (errorMessage) {
    return (
      <VerificationFrame panel={panel} id={id}>
        <p className="ob-research-dock__error">
          Verification runs are unavailable: {errorMessage}
        </p>
      </VerificationFrame>
    )
  }

  const counts = run
    ? verificationSummaryCounts(run.summary)
    : verificationFindingCounts(findings)
  const busy =
    startPending || run?.status === 'queued' || run?.status === 'running'
  let stateLabel = 'Not checked'
  let stateTone: 'neutral' | 'info' | 'success' | 'warning' | 'danger' =
    'neutral'
  if (startPending) {
    stateLabel = 'Checking…'
    stateTone = 'info'
  } else if (run) {
    if (run.status === 'queued' || run.status === 'running') {
      stateLabel = 'Checking…'
      stateTone = 'info'
    } else if (run.status === 'failed') {
      stateLabel = 'Run stopped'
      stateTone = 'danger'
    } else if (stale) {
      stateLabel = 'Check out of date'
      stateTone = 'warning'
    } else if (counts.total > 0 && counts.notChecked === counts.total) {
      stateLabel = 'Nothing checked'
      stateTone = 'warning'
    } else {
      stateLabel = 'Checked'
      stateTone =
        counts.flagged > 0
          ? 'danger'
          : counts.needsReview > 0 || counts.notChecked > 0
            ? 'warning'
            : 'success'
    }
  }
  if (stateLabel === 'Checked' && checkedVersionNumber !== undefined) {
    stateLabel = `Checked · version ${String(checkedVersionNumber)}`
  }
  const nextFinding = nextActionableFinding(findings)
  const versionNote = run
    ? checkedVersionNumber !== undefined && currentVersionNumber !== undefined
      ? verificationVersionNote(checkedVersionNumber, currentVersionNumber)
      : verificationStoredVersionNote(checkedVersionNumber, {
          unsaved: dirty,
          stale,
        })
    : null
  const statusMessage = !run
    ? 'Verification has not been started for this stored version.'
    : busy
      ? 'Verification is running against the stored version.'
      : run.status === 'failed'
        ? `Run stopped. ${run.failureCode ? verificationFailureLabel(run.failureCode) : ''}`
        : `${stateLabel}. ${verificationCountsLabel(counts)}.`

  const runButton = (
    <Button
      size="sm"
      variant={panel ? 'primary' : 'secondary'}
      disabled={!ready || startPending || dirty}
      loading={startPending}
      onClick={() => {
        onStartRun?.()
        statusRef.current?.focus()
      }}
    >
      {run?.status === 'failed'
        ? 'Retry Verify'
        : run?.status === 'completed'
          ? 'Run again'
          : 'Run Verify'}
    </Button>
  )

  return (
    <VerificationFrame panel={panel} id={id}>
      <div
        className={cn(
          'ob-research-dock__main',
          panel
            ? 'ob-research-dock__main--panel'
            : 'ob-research-dock__main--bar',
        )}
      >
        <div className="ob-research-dock__status-row">
          <StatusDot tone={stateTone} className="ob-research-dock__status">
            {stateLabel}
          </StatusDot>
          {run?.status === 'completed'
            ? counts.total > 0 && (
                <span className="ob-research-dock__counts">
                  {verificationCountsLabel(counts)}
                </span>
              )
            : null}
          {run ? (
            <span className="ob-research-dock__time">
              {formatRunTime(verificationRunTimestamp(run))}
            </span>
          ) : null}
        </div>

        {versionNote ? (
          <p className="ob-research-dock__caption">{versionNote}</p>
        ) : null}

        {!run ? (
          <p className="ob-research-dock__muted">
            <span className="ob-research-dock__strong">Not checked.</span>{' '}
            {ready
              ? 'Run Verify to compare citations, authorities and quotations with the stored sources.'
              : unreadableText
                ? verificationFailureLabel(unreadableText)
                : 'This document must finish processing before it can be verified.'}
          </p>
        ) : null}

        {busy ? (
          <p className="ob-research-dock__busy" role="status">
            <Clock size={14} aria-hidden="true" />
            <span>
              Checking citations, authorities and quotations against the stored
              sources. You can leave this page; the result stays with the
              version.
            </span>
          </p>
        ) : null}

        {run?.status === 'failed' ? (
          <div className="ob-research-dock__failure">
            <Warning size={14} aria-hidden="true" />
            <span>
              <span className="ob-research-dock__strong">
                {verificationFailureTitle(
                  run.failureCode ?? 'execution_failed',
                )}
              </span>
              <span className="ob-research-dock__muted">
                {verificationFailureLabel(
                  run.failureCode ?? 'execution_failed',
                )}
              </span>
            </span>
          </div>
        ) : null}

        {nextFinding && !busy && run?.status === 'completed' ? (
          <div className="ob-research-dock__next">
            <span className="ob-research-dock__next-copy">
              <span className="ob-research-dock__strong">Next finding</span> ·{' '}
              {verificationTypeLabel(nextFinding.type)} ·{' '}
              {verificationStateLabel(nextFinding)}
              <span className="ob-research-dock__next-authority">
                {nextFinding.authorityLabel}
              </span>
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onOpenFinding?.(nextFinding.id)}
            >
              Go to finding
            </Button>
          </div>
        ) : null}

        {panel ? (
          <p className="ob-research-dock__note">
            <Info size={14} aria-hidden="true" />A match is not legal approval.
            Every finding is a decision for a lawyer, and a check that did not
            run is not a pass.
          </p>
        ) : null}

        {run?.status === 'completed' && counts.dismissed > 0 ? (
          <p className="ob-research-dock__note">
            <Info size={14} aria-hidden="true" />
            Dismissed findings stay in the run with the result the check
            recorded. Dismissing never changes the document.
          </p>
        ) : null}

        <p
          ref={statusRef}
          tabIndex={-1}
          role="status"
          aria-live="polite"
          className="ob-sr"
        >
          {statusMessage}
        </p>

        {dirty ? (
          <p className="ob-research-dock__warning" role="note">
            Save before verification: the check reads the stored version, so
            unsaved edits are not covered by this evidence.
          </p>
        ) : null}

        {findingsError ? (
          <div
            role="alert"
            data-verification-controls
            className="ob-research-dock__findings-error"
          >
            <span>Could not load every finding: {findingsError}</span>
            <Button
              variant="secondary"
              size="sm"
              loading={loadingMore}
              onClick={onRetryFindings}
            >
              Retry
            </Button>
          </div>
        ) : null}

        {startError ? (
          <p className="ob-research-dock__error" role="alert">
            {startError}
          </p>
        ) : null}

        {findingsPending && findings.length === 0 ? (
          <Skeleton className="ob-research-dock__finding-skeleton" />
        ) : null}

        {run?.status === 'completed' &&
        findings.length === 0 &&
        !findingsError &&
        !hasNextPage ? (
          <p className="ob-research-dock__muted">
            This run finished and found nothing to list. That is not a statement
            of legal correctness.
          </p>
        ) : null}
      </div>

      <div data-verification-controls className="ob-research-dock__actions">
        {runButton}
        <Button
          variant="secondary"
          size="sm"
          disabled={!run || findings.length === 0}
          onClick={onOpenIndex}
          iconStart={<ListChecks size={14} aria-hidden />}
        >
          All findings
        </Button>
      </div>

      {indexOpen ? (
        <VerificationFindingsIndex
          open
          onOpenChange={(open) => {
            if (open) onOpenIndex?.()
            else onCloseIndex?.()
          }}
          run={run}
          findings={findings}
          checkedVersionNumber={checkedVersionNumber}
          dirty={dirty}
          stale={stale}
          currentUserId={currentUserId}
          findingsError={findingsError}
          findingsPending={findingsPending}
          hasNextPage={hasNextPage}
          loadingMore={loadingMore}
          onOpenFinding={onOpenFinding}
          onDismissFinding={onDismissFinding}
          onUndismissFinding={onUndismissFinding}
          onLoadMore={onLoadMoreFindings}
          onRetryFindings={onRetryFindings}
        />
      ) : null}
    </VerificationFrame>
  )
}

function VerificationFrame({
  children,
  panel,
  id,
}: {
  children: ReactNode
  panel: boolean
  id: string
}) {
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-label="Verification"
      className={cn(
        'ob-research-dock',
        panel ? 'ob-research-dock--panel' : 'ob-research-dock--bar',
      )}
    >
      {children}
    </section>
  )
}
