import { Warning } from '../../icons/shell'
import type {
  AgentCompletedSessionRun,
  AgentDeliverableBlock,
  AgentPendingApproval,
  AgentSessionRun,
} from './types'

const REMOVAL_REASONS = {
  unsupported: 'No source supported it.',
  contradicted: 'A source contradicted it.',
  depends_on_removed: 'It depended on a claim that was removed.',
} as const

export function SearchRecord({
  block,
}: {
  block: Extract<AgentDeliverableBlock, { kind: 'search_record' }>
}) {
  return (
    <div role="group" aria-label="Searches" className="ob-agent-search">
      <h3 className="ob-agent-search__heading">Searched</h3>
      <p className="ob-agent-search__scope">{`Scope: ${block.corpusScope}`}</p>
      <ul className="ob-agent-search__list">
        {block.searches.map((search) => (
          <li key={search.searchId} className="ob-agent-search__row">
            <span className="ob-agent-search__query">{search.query}</span>
            <span className="ob-agent-search__meta">{search.scope}</span>
            <span className="ob-agent-search__meta">
              {search.hitCount === 1 ? '1 hit' : `${search.hitCount} hits`}
            </span>
            {search.failed ? (
              <span className="ob-agent-search__failed">
                <Warning size={12} aria-hidden="true" />
                Search failed
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function RemovedClaims({
  block,
}: {
  block: Extract<AgentDeliverableBlock, { kind: 'removed_claims' }>
}) {
  return (
    <details className="ob-agent-removed">
      <summary className="ob-agent-removed__summary">
        {`Removed during checking (${block.items.length})`}
      </summary>
      <ul className="ob-agent-removed__list">
        {block.items.map((item, index) => (
          <li key={index} className="ob-agent-removed__item">
            <p className="ob-agent-removed__text">{item.text}</p>
            <p className="ob-agent-removed__reason">
              {REMOVAL_REASONS[item.reason]}
            </p>
          </li>
        ))}
      </ul>
    </details>
  )
}

export function InsufficientEvidenceNotice() {
  return (
    <div className="ob-agent-outcome ob-agent-outcome--insufficient">
      <p className="ob-agent-outcome__title">
        Not enough evidence for an answer
      </p>
      <p className="ob-agent-outcome__text">
        The searches below did not find enough support to state the law. Try a
        narrower question or add a source to the matter.
      </p>
    </div>
  )
}

export function failureMessage(
  run: Extract<AgentSessionRun, { status: 'failed' }>,
): string {
  if (run.stopReason === 'limit_exceeded')
    return 'This turn reached its limit before it finished. Ask a narrower question, or start a new turn.'
  if (run.stopReason === 'provider_quota_exhausted')
    return "The model provider's quota is exhausted. Check the provider account or key in Settings, then try again."
  return run.message
}

export function FailureNotice({
  run,
}: {
  run: Extract<AgentSessionRun, { status: 'failed' }>
}) {
  return (
    <div role="alert" className="ob-agent-outcome ob-agent-outcome--danger">
      <p className="ob-agent-outcome__text">{failureMessage(run)}</p>
    </div>
  )
}

export function DocumentChangeSet({
  block,
}: {
  block: Extract<AgentDeliverableBlock, { kind: 'document_change_set' }>
}) {
  return (
    <p className="ob-agent-outcome__text ob-agent-outcome__text--muted">
      {`${block.trackedCount} tracked changes staged for the document.`}
      {block.untrackedStructuralCount > 0
        ? ` ${block.untrackedStructuralCount} structural changes are not tracked.`
        : ''}
    </p>
  )
}

export function PendingApprovalNotice({
  approval,
}: {
  approval: AgentPendingApproval
}) {
  const preview = approval.documentPreview
  const label =
    approval.kind === 'document_creation'
      ? 'Document draft staged for approval'
      : approval.kind === 'document_changes'
        ? 'Document changes staged for approval'
        : 'External request waiting for approval'
  return (
    <div role="group" aria-label={label} className="ob-agent-pending">
      <p className="ob-agent-pending__title">{label}</p>
      {preview ? (
        <p className="ob-agent-pending__meta">
          {`${preview.title} (${preview.filename}) · ${preview.sectionCount} ${preview.sectionCount === 1 ? 'section' : 'sections'}`}
          {preview.wordCount !== undefined
            ? ` · ${preview.wordCount} words`
            : ''}
        </p>
      ) : null}
      <p className="ob-agent-pending__meta">
        Nothing has been written yet. Review and approve to apply.
      </p>
    </div>
  )
}

export function CompletedRunOutcome({
  run,
}: {
  run: AgentCompletedSessionRun
}) {
  if (run.stopReason !== 'insufficient_evidence') return null
  return <InsufficientEvidenceNotice />
}
