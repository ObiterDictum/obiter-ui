import { Button } from '@obiter/ui'
import { ArrowSquareOut, FileText, Warning } from '@obiter/ui/icons'
import {
  VerifyFinding,
  dedupeFindings,
  formatRunTime,
  verificationCountsLabel,
  verificationFailureLabel,
  verificationFailureTitle,
  verificationRunTime,
  verificationSummaryCounts,
  type VerificationFindingView,
  type VerificationRun,
} from '@obiter/ui/research'

export type VerifyFilter = 'all' | 'flagged' | 'review' | 'unchecked' | 'match'

export function findingMatchesFilter(
  finding: VerificationFindingView,
  filter: VerifyFilter,
) {
  if (filter === 'all') return true
  if (filter === 'flagged') return finding.state === 'flagged'
  if (filter === 'review') return finding.state === 'review_required'
  if (filter === 'unchecked') return finding.state === 'not_checked'
  return finding.state === 'clear'
}

const stateOrder: Record<VerificationFindingView['state'], number> = {
  flagged: 0,
  review_required: 1,
  not_checked: 2,
  clear: 3,
}

function sortFindings(findings: readonly VerificationFindingView[]) {
  return [...findings].sort(
    (a, b) =>
      stateOrder[a.state] - stateOrder[b.state] ||
      (a.dismissal ? 1 : 0) - (b.dismissal ? 1 : 0),
  )
}

export interface VerifyDocumentCompositionProps {
  filename: string
  versionNumber: number
  run: VerificationRun
  findings: readonly VerificationFindingView[]
  filter: VerifyFilter
  currentUserId?: string
  matchesShown: boolean
  onToggleMatches: () => void
  onDismiss: (finding: VerificationFindingView) => void
  onUndismiss: (findingId: string) => void
  onOpenFinding: (finding: VerificationFindingView) => void
  onRetry?: () => void
  documentHref?: string
}

export function VerifyDocumentComposition({
  filename,
  versionNumber,
  run,
  findings,
  filter,
  currentUserId = 'user-alex',
  matchesShown,
  onToggleMatches,
  onDismiss,
  onUndismiss,
  onOpenFinding,
  onRetry,
  documentHref = '#search',
}: VerifyDocumentCompositionProps) {
  const summary = verificationSummaryCounts(run.summary)
  const shown = dedupeFindings(
    sortFindings(
      findings.filter((finding) => findingMatchesFilter(finding, filter)),
    ),
  )
  const matches =
    filter === 'all' || filter === 'match'
      ? shown.filter((finding) => finding.state === 'clear')
      : []
  const openFindings = shown.filter((finding) => finding.state !== 'clear')
  const checkedLabel = `Checked ${formatRunTime(run.completedAt ?? run.createdAt)}`
  return (
    <section className="ob-research-verify__section">
      <div className="ob-research-verify__section-head">
        <span aria-hidden="true" className="ob-research-verify__section-icon">
          <FileText size={14} />
        </span>
        <div className="ob-research-verify__section-main">
          <div className="ob-research-verify__section-title-row">
            <a
              href={documentHref}
              className="ob-research-verify__section-title"
            >
              {filename}
            </a>
            <span className="ob-research-verify__section-time">
              {verificationRunTime(run)}
            </span>
          </div>
          <p className="ob-research-verify__section-sentence">
            {runStateSentence(run, summary)}
          </p>
          <p className="ob-research-verify__section-version">
            Checked version {versionNumber}. Version {versionNumber} is stored
            now, so this result covers the current text.
          </p>
        </div>
        <div className="ob-research-verify__section-actions">
          <a href={documentHref} className="ob-research-verify__section-open">
            Open document
            <ArrowSquareOut size={12} aria-hidden="true" />
          </a>
          {run.status === 'failed' || run.stale ? (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              {run.status === 'failed' ? 'Retry Verify' : 'Run again'}
            </Button>
          ) : null}
        </div>
      </div>

      {run.status === 'failed' || run.status === 'queued' ? (
        <div className="ob-research-verify__section-note">
          <div className="ob-research-dock__failure">
            {run.status === 'failed' ? (
              <Warning size={14} aria-hidden="true" />
            ) : null}
            <span>
              <span className="ob-research-dock__strong">
                {run.status === 'failed'
                  ? verificationFailureTitle(
                      run.failureCode ?? 'execution_failed',
                    )
                  : 'Waiting to start'}
              </span>
              <span className="ob-research-dock__muted">
                {run.status === 'failed'
                  ? verificationFailureLabel(
                      run.failureCode ?? 'execution_failed',
                    )
                  : 'The run is queued and has not begun checking yet.'}
              </span>
            </span>
          </div>
        </div>
      ) : null}

      {shown.length > 0 ? (
        <div className="ob-research-verify__findings">
          {openFindings.map((finding) => (
            <VerifyFinding
              key={finding.id}
              finding={finding}
              currentUserId={currentUserId}
              checkedLabel={checkedLabel}
              onDismiss={() => onDismiss(finding)}
              onUndismiss={
                finding.dismissal ? () => onUndismiss(finding.id) : undefined
              }
              onOpen={() => onOpenFinding(finding)}
            />
          ))}
          {matches.length > 0 && openFindings.length > 0 ? (
            <div className="ob-research-verify__matches-toggle">
              <Button
                variant="ghost"
                size="sm"
                aria-expanded={matchesShown}
                onClick={onToggleMatches}
              >
                {`${String(summary.matched)} ${summary.matched === 1 ? 'matches' : 'match'} the checked source`}{' '}
                <span aria-hidden="true">·</span>{' '}
                {matchesShown ? 'Hide' : 'Show'}
              </Button>
            </div>
          ) : null}
          {matchesShown
            ? matches.map((finding) => (
                <VerifyFinding
                  key={finding.id}
                  finding={finding}
                  currentUserId={currentUserId}
                  checkedLabel={checkedLabel}
                  onDismiss={() => onDismiss(finding)}
                  onUndismiss={
                    finding.dismissal
                      ? () => onUndismiss(finding.id)
                      : undefined
                  }
                  onOpen={() => onOpenFinding(finding)}
                />
              ))
            : null}
          {!openFindings.length && !matchesShown && matches.length > 0 ? (
            <div className="ob-research-verify__section-note">
              <p className="ob-research-legislation-note">
                {matches.length} matches the checked source were collapsed to
                keep the review quiet. Show them with the control above, or
                switch to the Matches filter.
              </p>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="ob-research-verify__section-note">
          Nothing in this filter for this document.
        </p>
      )}

      {run.status === 'completed' && findings.length === 0 ? (
        <p className="ob-research-verify__section-note">
          This run finished and found nothing to list. That is not a statement
          of legal correctness.
        </p>
      ) : null}
    </section>
  )
}

function runStateSentence(
  run: VerificationRun,
  summary: ReturnType<typeof verificationSummaryCounts>,
) {
  switch (run.status) {
    case 'queued':
      return 'Queued. Nothing has been checked yet.'
    case 'running':
      return 'Checking citations, authorities and quotations against stored sources. You can leave this page.'
    case 'failed':
      return 'Run stopped. The run recorded no result.'
    case 'completed':
      return verificationCountsLabel(summary)
  }
}
