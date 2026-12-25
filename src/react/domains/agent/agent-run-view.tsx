import type { ReactNode } from 'react'
import { Button } from '../../primitives/button'
import { Notice } from '../../primitives/notice'
import { Skeleton } from '../../primitives/skeleton'
import { cn } from '../../lib/cn'
import { EvidenceLink, evidenceLabel } from './agent-evidence'
import { AgentStepList } from './agent-steps'
import { agentRunStatusLabel, agentRunSummary } from './agent-timeline'
import type { AgentEvidence, AgentRun, AgentTraceEvent } from './types'

export interface AgentRunViewProps {
  run: AgentRun
  events?: readonly AgentTraceEvent[]
  loading?: boolean
  error?: string | null
  cancelling?: boolean
  cancelError?: string | null
  onCancel?: (runId: string) => void
  onOpenSettings?: () => void
  evidenceHref?: (evidence: AgentEvidence) => string | undefined
  className?: string
}

function isLiveRun(run: AgentRun): boolean {
  return (
    run.status === 'queued' ||
    run.status === 'running' ||
    run.status === 'waiting_for_approval'
  )
}

export function AgentRunView({
  run,
  events = [],
  loading = false,
  error,
  cancelling = false,
  cancelError,
  onCancel,
  onOpenSettings,
  evidenceHref,
  className,
}: AgentRunViewProps) {
  if (loading) {
    return (
      <div className={cn('ob-agent-run', className)}>
        <Skeleton className="ob-agent-run__skeleton" />
      </div>
    )
  }
  if (error) {
    return (
      <div className={cn('ob-agent-run', className)}>
        <p role="alert" className="ob-agent-run__error">
          {error || 'Could not load this run.'}
        </p>
      </div>
    )
  }
  const live = isLiveRun(run)
  return (
    <article aria-label="Agent run" className={cn('ob-agent-run', className)}>
      <header className="ob-agent-run__header">
        <p className="ob-agent-run__goal">{run.goal}</p>
        <p className="ob-agent-run__summary" aria-live="polite">
          {agentRunSummary(run)}
        </p>
      </header>

      <AgentStepList events={events} live={live} />

      {live ? (
        <div className="ob-agent-run__actions">
          <Button
            variant="secondary"
            size="sm"
            loading={cancelling}
            onClick={() => onCancel?.(run.id)}
          >
            Cancel run
          </Button>
          {cancelError ? (
            <p role="alert" className="ob-agent-run__error">
              {cancelError}
            </p>
          ) : null}
        </div>
      ) : (
        <RunOutcome
          run={run}
          onOpenSettings={onOpenSettings}
          evidenceHref={evidenceHref}
        />
      )}
    </article>
  )
}

function RunNotice({
  tone,
  title,
  children,
  role,
}: {
  tone: 'muted' | 'danger' | 'warning'
  title?: string
  children: ReactNode
  role?: 'alert' | 'status'
}) {
  const noticeTone =
    tone === 'muted' ? 'neutral' : tone === 'danger' ? 'danger' : 'warning'
  return (
    <Notice
      tone={noticeTone}
      title={title}
      role={role ?? (tone === 'muted' ? 'status' : 'alert')}
    >
      {children}
    </Notice>
  )
}

function RunOutcome({
  run,
  onOpenSettings,
  evidenceHref,
}: {
  run: AgentRun
  onOpenSettings?: () => void
  evidenceHref?: (evidence: AgentEvidence) => string | undefined
}) {
  switch (run.status) {
    case 'completed':
      return run.answer ? (
        <AgentAnswerView run={run} evidenceHref={evidenceHref} />
      ) : null
    case 'cancelled':
      return <RunNotice tone="muted">You cancelled this run.</RunNotice>
    case 'failed':
      return (
        <RunNotice tone="danger" title={agentRunStatusLabel(run)}>
          {run.message}
        </RunNotice>
      )
    case 'refused':
      return run.refusal ? (
        <RunNotice tone="warning" title={agentRunStatusLabel(run)}>
          <p>{run.refusal.message}</p>
          {run.refusal.missing ? (
            <p className="ob-agent-run__missing">
              Missing: <strong>{run.refusal.missing.label}</strong>
              {run.refusal.missing.kind === 'setting' && onOpenSettings ? (
                <>
                  {' '}
                  in{' '}
                  <button
                    type="button"
                    className="ob-agent-link"
                    onClick={onOpenSettings}
                  >
                    Settings
                  </button>
                </>
              ) : null}
            </p>
          ) : null}
        </RunNotice>
      ) : null
    case 'queued':
    case 'running':
    case 'waiting_for_approval':
      return null
  }
}

function AgentAnswerView({
  run,
  evidenceHref,
}: {
  run: AgentRun
  evidenceHref?: (evidence: AgentEvidence) => string | undefined
}) {
  const answer = run.answer
  if (!answer) return null
  const numbers = new Map(
    answer.evidence.map((item, index) => [item.evidenceId, index + 1]),
  )
  return (
    <section aria-label="Answer" className="ob-agent-answer">
      <div className="ob-agent-answer__sentences">
        {answer.sentences.map((sentence, index) => (
          <p key={index}>
            {sentence.text}
            {sentence.evidenceIds.map((evidenceId) => {
              const item = answer.evidence.find(
                (candidate) => candidate.evidenceId === evidenceId,
              )
              const number = numbers.get(evidenceId)
              return item && number ? (
                <EvidenceLink
                  key={evidenceId}
                  evidence={item}
                  href={evidenceHref?.(item)}
                  ariaLabel={`[${number}] Open ${evidenceLabel(item)}`}
                  className="ob-agent-answer__citation"
                >
                  [{number}]
                </EvidenceLink>
              ) : null
            })}
          </p>
        ))}
      </div>
      {answer.droppedSentenceCount > 0 ? (
        <p className="ob-agent-answer__dropped">
          {answer.droppedSentenceCount === 1
            ? 'One sentence was left out because it had no source.'
            : `${answer.droppedSentenceCount} sentences were left out because they had no source.`}
        </p>
      ) : null}
      <div>
        <h3 className="ob-agent-answer__heading">Sources</h3>
        <ol className="ob-agent-answer__sources">
          {answer.evidence.map((item, index) => (
            <li key={item.evidenceId} className="ob-agent-answer__source">
              <span className="ob-agent-answer__number">{index + 1}.</span>
              <EvidenceLink
                evidence={item}
                href={evidenceHref?.(item)}
                className="ob-agent-link"
              >
                {evidenceLabel(item)}
              </EvidenceLink>
              {item.kind === 'document_span' ? (
                <blockquote className="ob-agent-answer__excerpt">
                  {item.excerpt}
                </blockquote>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
