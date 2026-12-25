import { CheckCircle, Warning, XCircle } from '../../icons'
import { cn } from '../../lib/cn'
import { runClaims } from './agent-claims'
import type { AgentCompletedSessionRun } from './types'

export type AgentVerificationState =
  'verified' | 'partial' | 'unverified' | 'contradicted'

const VERIFICATION_COPY: Record<
  AgentVerificationState,
  { title: string; detail: string }
> = {
  verified: {
    title: 'Verified sources',
    detail:
      'Every claim kept in this answer matched a source check and no source check failed.',
  },
  partial: {
    title: 'Partly verified',
    detail:
      'Some source checks did not complete. Check the citations before relying on this answer.',
  },
  unverified: {
    title: 'Unverified',
    detail: "Couldn't confirm the source supports every claim in this answer.",
  },
  contradicted: {
    title: 'Contradicted by a source',
    detail: 'A source contradicted a claim. It was removed during checking.',
  },
}

export interface AgentVerificationBannerProps {
  state: AgentVerificationState
  title?: string
  detail?: string
  failedSourceChecks?: number
  className?: string
}

export function AgentVerificationBanner({
  state,
  title,
  detail,
  failedSourceChecks = 0,
  className,
}: AgentVerificationBannerProps) {
  const copy = VERIFICATION_COPY[state]
  const icon =
    state === 'verified' ? (
      <CheckCircle size={16} aria-hidden="true" />
    ) : state === 'contradicted' ? (
      <XCircle size={16} aria-hidden="true" />
    ) : (
      <Warning size={16} aria-hidden="true" />
    )
  return (
    <div
      role="status"
      data-state={state}
      className={cn(
        'ob-agent-verification',
        `ob-agent-verification--${state}`,
        className,
      )}
    >
      <span className="ob-agent-verification__icon">{icon}</span>
      <div className="ob-agent-verification__body">
        <p className="ob-agent-verification__title">{title ?? copy.title}</p>
        <p className="ob-agent-verification__detail">{detail ?? copy.detail}</p>
        {failedSourceChecks > 0 ? (
          <p className="ob-agent-verification__failed">
            <Warning size={12} aria-hidden="true" />
            {failedSourceChecks === 1
              ? 'Source check failed'
              : `${failedSourceChecks} source checks failed`}
          </p>
        ) : null}
      </div>
    </div>
  )
}

export function deriveVerificationState(
  run: AgentCompletedSessionRun,
): AgentVerificationState {
  const claims = runClaims(run)
  const removed = run.deliverables.flatMap((block) =>
    block.kind === 'removed_claims' ? block.items : [],
  )
  if (removed.some((item) => item.reason === 'contradicted'))
    return 'contradicted'
  const failedSearch = run.deliverables.some(
    (block) =>
      block.kind === 'search_record' && block.searches.some((s) => s.failed),
  )
  const partialCheck = claims.some((claim) => {
    if (!claim.check) return true
    if (claim.check.modelCheckStatus === 'unconfirmed') return true
    if (claim.check.model && claim.check.model.verdict !== 'supported')
      return true
    return false
  })
  if (failedSearch || partialCheck || removed.length > 0) return 'partial'
  if (claims.length === 0) return 'unverified'
  if (claims.every((claim) => claim.check?.deterministic === 'passed'))
    return 'verified'
  return 'unverified'
}

export function countFailedSourceChecks(run: AgentCompletedSessionRun): number {
  const claims = runClaims(run)
  const unconfirmed = claims.filter(
    (claim) =>
      claim.check?.model === null &&
      claim.check.modelCheckStatus === 'unconfirmed',
  ).length
  const failedSearches = run.deliverables.reduce(
    (total, block) =>
      total +
      (block.kind === 'search_record'
        ? block.searches.filter((search) => search.failed).length
        : 0),
    0,
  )
  return unconfirmed + failedSearches
}
