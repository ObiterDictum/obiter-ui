import {
  AgentPresence,
  type AgentPresenceState,
} from '../../primitives/agent-presence'
import { cn } from '../../lib/cn'
import { claimNumbers, ClaimList, runClaims } from './agent-claims'
import { AgentDiagram } from './agent-diagram'
import { formatRunProgressLabel } from './agent-timeline'
import { AgentStepList } from './agent-steps'
import {
  DocumentChangeSet,
  FailureNotice,
  InsufficientEvidenceNotice,
  PendingApprovalNotice,
  RemovedClaims,
  SearchRecord,
} from './agent-outcome'
import {
  AgentVerificationBanner,
  type AgentVerificationBannerProps,
} from './agent-verification'
import type { CaseLawEvidenceItem } from './agent-evidence-panel'
import type {
  AgentCompletedSessionRun,
  AgentEvidence,
  AgentSessionRun,
  AgentTraceEvent,
  AgentWithheldQuoteReference,
  RunLiveProgress,
} from './types'

export function presenceForRun(
  run: AgentSessionRun | undefined,
  latestEvent?: AgentTraceEvent | null,
): AgentPresenceState {
  if (!run || run.status === 'cancelled') return 'idle'
  switch (run.status) {
    case 'queued':
    case 'running':
      return latestEvent?.event === 'step_started' &&
        latestEvent.kind === 'tool'
        ? 'working'
        : 'thinking'
    case 'waiting_for_approval':
      return 'needs_approval'
    case 'completed':
      return 'done'
    case 'failed':
    case 'refused':
      return 'stuck'
  }
}

function Deliverables({
  run,
  evidenceHref,
  claimHref,
  withheldQuotes,
  onOpenJudgment,
}: {
  run: AgentCompletedSessionRun
  evidenceHref?: (evidence: AgentEvidence) => string | undefined
  claimHref?: (runId: string, claimId: string) => string
  withheldQuotes?: ReadonlyMap<string, AgentWithheldQuoteReference>
  onOpenJudgment?: (evidence: CaseLawEvidenceItem) => void
}) {
  const claims = runClaims(run)
  const claimsById = new Map(claims.map((claim) => [claim.claimId, claim]))
  const numbers = claimNumbers(claims)
  const shared = {
    run,
    claimsById,
    numbers,
    evidenceHref,
    claimHref,
    withheldQuotes,
  }
  return (
    <div className="ob-agent-turn__deliverables">
      {run.deliverables.map((block, index) => {
        if (block.kind === 'prose')
          return <ClaimList key={index} {...shared} claims={block.claims} />
        if (block.kind === 'table')
          return (
            <div key={index} className="ob-agent-turn__table-wrap">
              <table className="ob-agent-turn__table">
                <thead>
                  <tr>
                    {block.headers.map((header) => (
                      <th key={header} scope="col">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((claim) => (
                        <td key={claim.claimId}>
                          <ClaimList {...shared} claims={[claim]} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        if (block.kind === 'scope_caveats')
          return (
            <p key={index} className="ob-agent-turn__caveats">
              {block.caveats.join(' ')}
            </p>
          )
        if (block.kind === 'search_record')
          return <SearchRecord key={index} block={block} />
        if (block.kind === 'removed_claims')
          return <RemovedClaims key={index} block={block} />
        if (block.kind === 'diagram')
          return (
            <AgentDiagram
              key={index}
              block={block}
              run={run}
              evidenceHref={evidenceHref}
              onOpenJudgment={onOpenJudgment}
            />
          )
        return <DocumentChangeSet key={index} block={block} />
      })}
    </div>
  )
}

export interface AgentTurnProps {
  run: AgentSessionRun
  live?: boolean
  presence?: AgentPresenceState
  latestEvent?: AgentTraceEvent | null
  progress?: RunLiveProgress | null
  draftText?: string
  steps?: readonly AgentTraceEvent[]
  stepsOpen?: boolean
  verification?: AgentVerificationBannerProps | null
  evidenceHref?: (evidence: AgentEvidence) => string | undefined
  claimHref?: (runId: string, claimId: string) => string
  withheldQuotes?: ReadonlyMap<string, AgentWithheldQuoteReference>
  onOpenJudgment?: (evidence: CaseLawEvidenceItem) => void
  className?: string
}

export function AgentTurn({
  run,
  live = false,
  presence,
  latestEvent,
  progress = null,
  draftText = '',
  steps,
  stepsOpen = false,
  verification,
  evidenceHref,
  claimHref,
  withheldQuotes,
  onOpenJudgment,
  className,
}: AgentTurnProps) {
  const presenceState = presence ?? presenceForRun(run, latestEvent)
  const progressLabel = formatRunProgressLabel(progress, run.status)
  return (
    <article className={cn('ob-agent-turn', className)}>
      <p className="ob-agent-turn__goal">{run.goal}</p>
      <div className="ob-agent-turn__response">
        <AgentPresence
          state={presenceState}
          size={10}
          live={live}
          className="ob-agent-turn__presence"
        />
        <div className="ob-agent-turn__body">
          <div className="ob-agent-turn__speaker">Heilbron</div>
          {steps && steps.length > 0 ? (
            <details
              className="ob-agent-turn__steps"
              open={stepsOpen ? true : undefined}
            >
              <summary>Research steps</summary>
              <AgentStepList
                events={steps}
                live={run.status === 'queued' || run.status === 'running'}
              />
            </details>
          ) : null}
          {verification ? <AgentVerificationBanner {...verification} /> : null}
          {run.status === 'completed' ? (
            <>
              {run.stopReason === 'insufficient_evidence' ? (
                <InsufficientEvidenceNotice />
              ) : null}
              <Deliverables
                run={run}
                evidenceHref={evidenceHref}
                claimHref={claimHref}
                withheldQuotes={withheldQuotes}
                onOpenJudgment={onOpenJudgment}
              />
            </>
          ) : run.status === 'failed' ? (
            <FailureNotice run={run} />
          ) : run.status === 'refused' ? (
            <p className="ob-agent-turn__refusal">{run.refusal.message}</p>
          ) : run.status === 'cancelled' ? (
            <p className="ob-agent-turn__cancelled">This turn was cancelled.</p>
          ) : run.status === 'waiting_for_approval' ? (
            <PendingApprovalNotice approval={run.pendingApproval} />
          ) : (
            <div className="ob-agent-turn__stream">
              <p aria-live="polite" className="ob-agent-turn__stream-status">
                <span aria-hidden="true" className="ob-agent-turn__dots">
                  •••
                </span>
                {progressLabel}
              </p>
              {draftText.length > 0 ? (
                <div className="ob-agent-turn__draft">
                  <p className="ob-agent-turn__draft-label">Unverified draft</p>
                  <div className="ob-agent-turn__draft-text">{draftText}</div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
