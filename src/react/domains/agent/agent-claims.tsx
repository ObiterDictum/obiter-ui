import { Fragment, useState } from 'react'
import { Warning } from '../../icons/shell'
import { cn } from '../../lib/cn'
import { evidenceLabel } from './agent-evidence'
import { EvidencePanel } from './agent-evidence-panel'
import { WithheldQuote } from './agent-claim-withheld'
import type {
  AgentCompletedSessionRun,
  AgentEvidence,
  AgentSessionClaim,
  AgentWithheldQuoteReference,
} from './types'
import type { CaseLawEvidenceItem } from './agent-evidence-panel'

function claimEvidenceIds(claim: AgentSessionClaim): string[] {
  if (claim.kind === 'quoted') return [claim.evidenceId]
  if (claim.kind === 'paraphrase') return claim.evidenceIds
  if (claim.kind === 'negative') return claim.searchIds
  return []
}

function citationText(evidence: AgentEvidence, number: number) {
  if (
    evidence.kind === 'corpus_paragraph' ||
    evidence.kind === 'case_law_paragraph'
  ) {
    const citation = evidence.neutralCitation ?? evidence.title
    return `${citation}, para ${evidence.paragraphNumber}`
  }
  return `[${number}]`
}

export function runClaims(run: AgentCompletedSessionRun): AgentSessionClaim[] {
  const claims: AgentSessionClaim[] = []
  for (const block of run.deliverables) {
    if (block.kind === 'prose') claims.push(...block.claims)
    if (block.kind === 'table')
      for (const row of block.rows) claims.push(...row)
  }
  return claims
}

export function claimNumbers(
  claims: ReadonlyArray<AgentSessionClaim>,
): ReadonlyMap<string, number> {
  return new Map(claims.map((claim, index) => [claim.claimId, index + 1]))
}

interface ClaimBodyProps {
  claim: AgentSessionClaim
  withheld?: AgentWithheldQuoteReference
}

function ClaimBody({ claim, withheld }: ClaimBodyProps) {
  if (claim.kind !== 'quoted') return claim.text
  const start = claim.text.indexOf(claim.quote)
  if (withheld) {
    const quote = (
      <WithheldQuote reference={withheld} citation={withheld.citation} />
    )
    if (start === -1) return quote
    return (
      <>
        {claim.text.slice(0, start)}
        {quote}
        {claim.text.slice(start + claim.quote.length)}
      </>
    )
  }
  if (start === -1) return claim.text
  return (
    <>
      {claim.text.slice(0, start)}
      <q>{claim.quote}</q>
      {claim.text.slice(start + claim.quote.length)}
    </>
  )
}

function deterministicCheckLabel(
  kind: AgentSessionClaim['kind'],
): string | null {
  if (kind === 'quoted') return 'Quote found word for word in source'
  if (kind === 'paraphrase') return 'Citation matched to a served source'
  if (kind === 'negative') return 'Search completed without error'
  return null
}

function WarningNote({ children }: { children: string }) {
  return (
    <span role="note" className="ob-agent-claim-check__warning">
      <Warning size={14} aria-hidden="true" />
      <span className="ob-sr">Warning: </span>
      <span>{children}</span>
    </span>
  )
}

interface ClaimCheckProps {
  kind: AgentSessionClaim['kind']
  check: AgentSessionClaim['check']
  expanded: boolean
}

function ClaimCheck({ kind, check, expanded }: ClaimCheckProps) {
  if (!check) return null
  const verdict = check.model?.verdict.replaceAll('_', ' ')
  const modelWarning =
    check.model !== null && check.model.verdict !== 'supported'
  const unconfirmed =
    check.model === null && check.modelCheckStatus === 'unconfirmed'
  const deterministicLabel = expanded ? deterministicCheckLabel(kind) : null
  const supportedModel =
    expanded && check.model !== null && check.model.verdict === 'supported'
  if (!deterministicLabel && !supportedModel && !modelWarning && !unconfirmed)
    return null
  return (
    <span className="ob-agent-claim-check">
      {deterministicLabel ? <span>{deterministicLabel}</span> : null}
      {supportedModel && check.model ? (
        <span>{`Model check by ${check.model.checkerModel}: ${verdict}`}</span>
      ) : null}
      {modelWarning && check.model ? (
        <WarningNote>{`Model check by ${check.model.checkerModel}: ${verdict}`}</WarningNote>
      ) : null}
      {unconfirmed ? (
        <WarningNote>{"Couldn't confirm the source supports this"}</WarningNote>
      ) : null}
    </span>
  )
}

interface ClaimProps {
  run: AgentCompletedSessionRun
  claim: AgentSessionClaim
  claimsById: ReadonlyMap<string, AgentSessionClaim>
  numbers: ReadonlyMap<string, number>
  evidenceHref?: (evidence: AgentEvidence) => string | undefined
  claimHref?: (runId: string, claimId: string) => string
  withheld?: AgentWithheldQuoteReference
  onOpenJudgment?: (evidence: CaseLawEvidenceItem) => void
}

function Claim({
  run,
  claim,
  claimsById,
  numbers,
  evidenceHref,
  claimHref,
  withheld,
  onOpenJudgment,
}: ClaimProps) {
  const [openEvidenceId, setOpenEvidenceId] = useState<string | null>(null)
  const reported = 'use' in claim && claim.use === 'reported'
  const standaloneQuote = claim.kind === 'quoted' && claim.text === claim.quote
  const citationIds = claimEvidenceIds(claim)
  const openIndex = run.evidence.findIndex(
    (item) => item.evidenceId === openEvidenceId,
  )
  const openEvidence = run.evidence[openIndex]
  const claimHrefFor =
    claimHref ??
    ((runId: string, claimId: string) => `#claim-${runId}-${claimId}`)

  return (
    <div id={`claim-${run.id}-${claim.claimId}`} className="ob-agent-claim">
      <p
        className={cn(
          'ob-agent-claim__text',
          standaloneQuote && 'ob-agent-claim__text--quote',
        )}
      >
        {claim.kind === 'inference' ? (
          <span className="ob-agent-claim__label">Analysis: </span>
        ) : null}
        {reported ? (
          <span className="ob-agent-claim__label">Reported: </span>
        ) : null}
        <ClaimBody claim={claim} withheld={withheld} />
        {citationIds.map((evidenceId) => {
          const index = run.evidence.findIndex(
            (item) => item.evidenceId === evidenceId,
          )
          const evidence = run.evidence[index]
          if (!evidence) return null
          const panelId = `evidence-${run.id}-${claim.claimId}-${index}`
          const open = openEvidenceId === evidenceId
          return (
            <button
              key={evidenceId}
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              aria-label={`Show evidence ${index + 1}: ${evidenceLabel(evidence)}`}
              className="ob-agent-claim__citation"
              onClick={() => setOpenEvidenceId(open ? null : evidenceId)}
            >
              {citationText(evidence, index + 1)}
            </button>
          )
        })}
        {claim.kind === 'inference' ? (
          <span className="ob-agent-claim__rests">
            {'Rests on '}
            {claim.restsOn.map((claimId, index) => {
              const target = claimsById.get(claimId)
              return (
                <Fragment key={claimId}>
                  {index > 0 ? ', ' : null}
                  {target ? (
                    <a
                      href={claimHrefFor(run.id, claimId)}
                      className="ob-agent-claim__link"
                    >
                      {`claim ${numbers.get(claimId) ?? claimId}`}
                    </a>
                  ) : null}
                </Fragment>
              )
            })}
          </span>
        ) : null}
      </p>
      {openEvidence ? (
        <EvidencePanel
          id={`evidence-${run.id}-${claim.claimId}-${openIndex}`}
          evidence={openEvidence}
          evidenceHref={evidenceHref}
          onOpenJudgment={onOpenJudgment}
        />
      ) : null}
      <ClaimCheck
        kind={claim.kind}
        check={claim.check}
        expanded={openEvidence !== undefined}
      />
    </div>
  )
}

export interface ClaimListProps {
  run: AgentCompletedSessionRun
  claims: ReadonlyArray<AgentSessionClaim>
  claimsById: ReadonlyMap<string, AgentSessionClaim>
  numbers: ReadonlyMap<string, number>
  evidenceHref?: (evidence: AgentEvidence) => string | undefined
  claimHref?: (runId: string, claimId: string) => string
  withheldQuotes?: ReadonlyMap<string, AgentWithheldQuoteReference>
  onOpenJudgment?: (evidence: CaseLawEvidenceItem) => void
  className?: string
}

export function ClaimList({
  run,
  claims,
  claimsById,
  numbers,
  evidenceHref,
  claimHref,
  withheldQuotes,
  onOpenJudgment,
  className,
}: ClaimListProps) {
  return (
    <div className={cn('ob-agent-claims', className)}>
      {claims.map((claim) => (
        <Claim
          key={claim.claimId}
          run={run}
          claim={claim}
          claimsById={claimsById}
          numbers={numbers}
          evidenceHref={evidenceHref}
          claimHref={claimHref}
          withheld={withheldQuotes?.get(claim.claimId)}
          onOpenJudgment={onOpenJudgment}
        />
      ))}
    </div>
  )
}
