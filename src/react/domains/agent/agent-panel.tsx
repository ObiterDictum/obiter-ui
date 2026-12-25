import type { ReactNode } from 'react'
import {
  AgentPresence,
  type AgentPresenceState,
} from '../../primitives/agent-presence'
import { cn } from '../../lib/cn'
import { AgentConversation, type AgentConversationProps } from './agent-window'
import {
  DocumentChip,
  MatterChip,
  MatterTextNote,
  RunsList,
  type MatterTextNoteProps,
} from './agent-panel-support'
import { AgentRunView } from './agent-run-view'
import type {
  AgentRun,
  AgentSessionRun,
  AgentTraceEvent,
  AgentEvidence,
} from './types'

export interface AgentPanelProps {
  matterId?: string
  matterName: string
  documentName?: string
  includeDocument?: boolean
  onRemoveDocument?: () => void
  presence?: AgentPresenceState
  sessionId?: string
  onNewConversation?: () => void
  fullViewHref?: string
  onOpenFullView?: () => void
  runs?: readonly AgentSessionRun[]
  activeRunId?: string | null
  loading?: boolean
  error?: string | null
  conversation?: ReactNode
  composer?: ReactNode
  turnProps?: AgentConversationProps['turnProps']
  renderTurn?: AgentConversationProps['renderTurn']
  privacyNote?: ReactNode
  matterTextNoteProps?: Omit<MatterTextNoteProps, 'documentAttached'>
  earlierRuns?: readonly AgentRun[]
  earlierRunsLoading?: boolean
  earlierRunsError?: string | null
  earlierRun?: AgentRun | null
  earlierRunEvents?: AgentConversationProps extends infer _T
    ? Parameters<typeof AgentRunView>[0]['events']
    : never
  earlierRunCancelling?: boolean
  earlierRunCancelError?: string | null
  onSelectEarlierRun?: (runId: string) => void
  onCancelEarlierRun?: (runId: string) => void
  onOpenSettings?: () => void
  evidenceHref?: (evidence: AgentEvidence) => string | undefined
  className?: string
}

export function AgentPanel({
  matterId,
  matterName,
  documentName,
  includeDocument = true,
  onRemoveDocument,
  presence = 'idle',
  sessionId,
  onNewConversation,
  fullViewHref,
  onOpenFullView,
  runs = [],
  activeRunId,
  loading = false,
  error,
  conversation,
  composer,
  turnProps,
  renderTurn,
  privacyNote,
  matterTextNoteProps,
  earlierRuns,
  earlierRunsLoading = false,
  earlierRunsError,
  earlierRun,
  earlierRunEvents,
  earlierRunCancelling = false,
  earlierRunCancelError,
  onSelectEarlierRun,
  onCancelEarlierRun,
  onOpenSettings,
  evidenceHref,
  className,
}: AgentPanelProps) {
  const attached = Boolean(documentName && includeDocument)
  return (
    <div className={cn('ob-agent-panel', className)}>
      <div className="ob-agent-panel__head">
        <div className="ob-agent-panel__identity">
          <AgentPresence state={presence} size={10} />
          <button
            type="button"
            className="ob-agent-panel__link"
            onClick={onNewConversation}
          >
            New conversation
          </button>
        </div>
        {sessionId ? (
          fullViewHref ? (
            <a href={fullViewHref} className="ob-agent-panel__link">
              Open in full view
            </a>
          ) : onOpenFullView ? (
            <button
              type="button"
              className="ob-agent-panel__link"
              onClick={onOpenFullView}
            >
              Open in full view
            </button>
          ) : null
        ) : null}
      </div>
      <div className="ob-agent-panel__chips">
        <MatterChip matterName={matterName} />
        {attached && documentName ? (
          <DocumentChip
            documentName={documentName}
            onRemove={onRemoveDocument}
          />
        ) : null}
      </div>
      {!sessionId && !loading ? (
        <div className="ob-agent-panel__empty">
          <AgentPresence state="idle" size={14} />
          <h2>Ask Heilbron about this matter</h2>
        </div>
      ) : null}
      {privacyNote ?? (
        <MatterTextNote documentAttached={attached} {...matterTextNoteProps} />
      )}
      {loading ? (
        <p role="status" className="ob-agent-panel__loading">
          Loading conversations…
        </p>
      ) : error ? (
        <p role="alert" className="ob-agent-panel__error">
          {error}
        </p>
      ) : conversation ? (
        conversation
      ) : (
        <AgentConversation
          sessionId={sessionId}
          runs={runs}
          activeRunId={activeRunId}
          composer={composer}
          turnProps={turnProps}
          renderTurn={renderTurn}
        />
      )}
      {earlierRuns ? (
        <RunsList
          runs={earlierRuns}
          loading={earlierRunsLoading}
          error={earlierRunsError}
          onSelect={(runId) => onSelectEarlierRun?.(runId)}
        />
      ) : null}
      {earlierRun ? (
        <AgentRunView
          run={earlierRun}
          events={earlierRunEvents}
          cancelling={earlierRunCancelling}
          cancelError={earlierRunCancelError}
          onCancel={onCancelEarlierRun}
          onOpenSettings={onOpenSettings}
          evidenceHref={evidenceHref}
          className="ob-agent-panel__run"
        />
      ) : null}
      {matterId ? <span hidden data-matter-id={matterId} /> : null}
    </div>
  )
}
