import { useState } from 'react'
import { SegmentedControl } from '@obiter/ui'
import {
  AgentComposer,
  AgentContents,
  AgentPanel,
  AgentPanelContext,
  AgentPanelToggle,
  AgentRunView,
  AgentTurn,
  AgentVerificationBanner,
  AgentWindowView,
  RunsList,
  WordAddinAgentTab,
  countFailedSourceChecks,
  deriveVerificationState,
  type AgentRun,
  type AgentSessionRun,
  type AgentWordAddinMessage,
} from '@obiter/ui/agent'
import {
  CATALOGUE_AGENT_NOW,
  agentClaimHref,
  agentEvidenceHref,
  agentModels,
  agentSessions,
  cancelledTurn,
  completedLegacyRun,
  failedCheckTurn,
  failedCheckTurnSteps,
  failedLegacyRun,
  failedTurn,
  legacyCompletedEvents,
  legacyEarlierRuns,
  legacyFailedEvents,
  legacyLiveEvents,
  liveLegacyRun,
  refusedTurn,
  streamingDraft,
  streamingTurn,
  streamingTurnSteps,
  verifiedTurn,
  verifiedTurnSteps,
  withheldQuotes,
} from './data'

type AgentScenario = 'conversation' | 'streaming' | 'empty' | 'error' | 'steps'

const scenarioOptions = [
  { value: 'conversation' as const, label: 'Conversation' },
  { value: 'streaming' as const, label: 'Streaming' },
  { value: 'empty' as const, label: 'Empty' },
  { value: 'error' as const, label: 'Error' },
  { value: 'steps' as const, label: 'Steps and runs' },
]

function conversationTurn(run: AgentSessionRun, live: boolean) {
  if (run.status !== 'completed')
    return (
      <AgentTurn
        key={run.id}
        run={run}
        live={live}
        evidenceHref={agentEvidenceHref}
        claimHref={agentClaimHref}
      />
    )
  const verification = {
    state: deriveVerificationState(run),
    failedSourceChecks: countFailedSourceChecks(run),
  }
  if (run.id === verifiedTurn.id) {
    return (
      <AgentTurn
        key={run.id}
        run={run}
        live={live}
        steps={verifiedTurnSteps}
        stepsOpen
        verification={verification}
        evidenceHref={agentEvidenceHref}
        claimHref={agentClaimHref}
      />
    )
  }
  return (
    <AgentTurn
      key={run.id}
      run={run}
      live={live}
      steps={failedCheckTurnSteps}
      verification={verification}
      withheldQuotes={withheldQuotes}
      evidenceHref={agentEvidenceHref}
      claimHref={agentClaimHref}
    />
  )
}

function RunStepsScenario() {
  const [selectedId, setSelectedId] = useState(completedLegacyRun.id)
  const [liveRun, setLiveRun] = useState<AgentRun>(liveLegacyRun)
  const runs: readonly AgentRun[] = [
    completedLegacyRun,
    liveRun,
    failedLegacyRun,
  ]
  const selected =
    selectedId === liveLegacyRun.id
      ? liveRun
      : (runs.find((run) => run.id === selectedId) ?? completedLegacyRun)
  const events =
    selected.id === completedLegacyRun.id
      ? legacyCompletedEvents
      : selected.id === liveLegacyRun.id
        ? legacyLiveEvents
        : legacyFailedEvents
  return (
    <div className="catalogue-agent-steps">
      <div className="catalogue-agent-steps__list">
        <RunsList runs={runs} onSelect={setSelectedId} />
      </div>
      <div className="catalogue-agent-steps__view">
        <AgentRunView
          run={selected}
          events={events}
          cancelling={false}
          onCancel={(runId) => {
            if (runId === liveLegacyRun.id && liveRun.status === 'running') {
              setLiveRun({
                ...liveRun,
                status: 'cancelled',
                stopReason: 'user_cancelled',
                finishedAt: '2026-12-24T10:21:00Z',
              })
            }
          }}
          onOpenSettings={() => {}}
          evidenceHref={agentEvidenceHref}
        />
      </div>
    </div>
  )
}

function PanelDemo() {
  const [includeDocument, setIncludeDocument] = useState(true)
  const [selectedEarlierId, setSelectedEarlierId] = useState<string | null>(
    null,
  )
  const [panelOpen, setPanelOpen] = useState(true)
  const earlierRun =
    legacyEarlierRuns.find((run) => run.id === selectedEarlierId) ?? null
  return (
    <div className="catalogue-agent-panel-demo">
      <div className="catalogue-agent-panel-demo__bar">
        <AgentPanelContext.Provider
          value={{
            open: panelOpen,
            toggle: () => setPanelOpen((current) => !current),
          }}
        >
          <AgentPanelToggle controlsId="agent-panel-demo" />
        </AgentPanelContext.Provider>
        <span className="catalogue-small">
          Agent panel toggle and matter context
        </span>
      </div>
      <div id="agent-panel-demo" className="catalogue-agent-panel-demo__body">
        <AgentPanel
          matterId="m-foxglove"
          matterName="Foxglove Logistics Ltd"
          documentName="Witness statement — Fenwick (synthetic).docx"
          includeDocument={includeDocument}
          onRemoveDocument={() => setIncludeDocument(false)}
          presence="done"
          sessionId="s1"
          fullViewHref="#agent"
          runs={[verifiedTurn]}
          renderTurn={(run, _index, live) => conversationTurn(run, live)}
          composer={
            <AgentComposer
              models={agentModels}
              defaultModelId="claude-sonnet-5-5"
              matterId="m-foxglove"
            />
          }
          matterTextNoteProps={{
            providerLabel: 'Anthropic',
            matterTextToModel: false,
          }}
          earlierRuns={legacyEarlierRuns}
          onSelectEarlierRun={setSelectedEarlierId}
          earlierRun={earlierRun}
          earlierRunEvents={
            earlierRun?.id === completedLegacyRun.id
              ? legacyCompletedEvents
              : earlierRun?.id === failedLegacyRun.id
                ? legacyFailedEvents
                : legacyLiveEvents
          }
          onOpenSettings={() => {}}
          evidenceHref={agentEvidenceHref}
        />
      </div>
    </div>
  )
}

const initialWordMessages: AgentWordAddinMessage[] = [
  {
    id: 'word-u-1',
    role: 'user',
    text: 'Tighten the indemnity cap and add a fraud carve-out.',
    edits: [],
  },
  {
    id: 'word-a-1',
    role: 'assistant',
    text: 'Drafted a synthetic redline for clause 11.2. Both changes are tracked proposals only until applied.',
    edits: [
      {
        searchText: 'liability shall be unlimited',
        replacementText:
          'liability shall be capped at 12 months’ fees, excluding fraud',
        rationale: 'Caps the indemnity while preserving liability for fraud.',
      },
      {
        searchText: 'including direct losses',
        replacementText:
          'including direct losses but excluding indirect losses',
        rationale: 'Narrows the synthetic indemnity scope.',
      },
    ],
  },
]

function WordAddinDemo() {
  const [prompt, setPrompt] = useState('')
  const [messages, setMessages] =
    useState<AgentWordAddinMessage[]>(initialWordMessages)
  const [appliedKeys, setAppliedKeys] = useState<Record<string, boolean>>({
    'word-a-1:0': true,
  })

  function ask() {
    const text = prompt.trim()
    if (!text) return
    setMessages((current) => [
      ...current,
      {
        id: `word-u-${current.length + 1}`,
        role: 'user',
        text,
        edits: [],
      },
      {
        id: `word-a-${current.length + 2}`,
        role: 'assistant',
        text: 'Drafted a synthetic tracked change for the selected clause.',
        edits: [
          {
            searchText: 'notice period of 5 business days',
            replacementText: 'notice period of 10 business days',
            rationale: 'Extends the synthetic notice period.',
          },
        ],
      },
    ])
    setPrompt('')
  }

  return (
    <WordAddinAgentTab
      matterId="m-foxglove"
      prompt={prompt}
      onPromptChange={setPrompt}
      messages={messages}
      appliedKeys={appliedKeys}
      wordAvailable
      onAsk={ask}
      onApplyEdit={(messageId, index) =>
        setAppliedKeys((current) => ({
          ...current,
          [`${messageId}:${index}`]: true,
        }))
      }
      onApplyAll={(messageId, edits) =>
        setAppliedKeys((current) => {
          const next = { ...current }
          edits.forEach((_, index) => {
            next[`${messageId}:${index}`] = true
          })
          return next
        })
      }
      onJumpToClause={() => {}}
    />
  )
}

export function AgentCatalogue() {
  const [scenario, setScenario] = useState<AgentScenario>('conversation')
  const activeSessionId =
    scenario === 'conversation' || scenario === 'steps'
      ? 's1'
      : scenario === 'streaming'
        ? 'streaming'
        : scenario === 'error'
          ? 'errors'
          : null

  return (
    <section className="catalogue-section" id="agent">
      <div className="catalogue-section__head">
        <h2>Agent and Heilbron</h2>
        <p>
          Research conversation turns, citations, claim checks, failed source
          checks, streaming drafts, composer scope controls and conversation
          history. Synthetic UK legal queries and answers only. Local Accept,
          Edit and Reject answer buttons are retired and not included.
        </p>
      </div>
      <div className="catalogue-scenario-bar catalogue-agent-bar">
        <SegmentedControl
          label="Agent scenarios"
          value={scenario}
          onValueChange={setScenario}
          options={scenarioOptions}
          className="catalogue-scenario-tabs"
          controls={() => 'agent-scenario-panel'}
        />
        <span className="catalogue-small">
          Foxglove Logistics Ltd v Harrowgate HA [2026] EWHC 114 (Synthetic)
        </span>
      </div>

      <div className="catalogue-agent-shell">
        <aside className="catalogue-agent-sidebar">
          <AgentContents
            sessions={agentSessions}
            activeSessionId={activeSessionId}
            now={CATALOGUE_AGENT_NOW}
            hrefForSession={(id) => `#agent-session-${id}`}
            onNewConversation={() => {}}
          />
        </aside>
        <div
          className="catalogue-agent-main"
          id="agent-scenario-panel"
          role="tabpanel"
          aria-label={`${scenario} scenario`}
        >
          {scenario === 'conversation' ? (
            <AgentWindowView
              sessionId="s1"
              title="Can a haulier exclude liability for negligence?"
              titleAs="h2"
              runs={[verifiedTurn, failedCheckTurn]}
              composer={
                <AgentComposer
                  models={agentModels}
                  defaultModelId="claude-sonnet-5-5"
                  matterId={null}
                />
              }
              renderTurn={(run, _index, live) => conversationTurn(run, live)}
            />
          ) : null}
          {scenario === 'streaming' ? (
            <AgentWindowView
              sessionId="streaming"
              title="Drafting the exclusion clause analysis"
              titleAs="h2"
              runs={[streamingTurn]}
              activeRunId={streamingTurn.id}
              composer={
                <AgentComposer
                  models={agentModels}
                  defaultModelId="claude-sonnet-5-5"
                  matterId={null}
                  live
                />
              }
              renderTurn={(run, _index, live) => (
                <AgentTurn
                  key={run.id}
                  run={run}
                  live={live}
                  presence="thinking"
                  progress={{ stage: 'tool_batch', detail: 'get_paragraph' }}
                  draftText={streamingDraft}
                  steps={streamingTurnSteps}
                  stepsOpen
                  evidenceHref={agentEvidenceHref}
                  claimHref={agentClaimHref}
                />
              )}
            />
          ) : null}
          {scenario === 'empty' ? (
            <AgentWindowView
              headingAs="h2"
              composer={
                <AgentComposer
                  models={agentModels}
                  defaultModelId="claude-sonnet-5-5"
                  matterId={null}
                  showStarters
                />
              }
            />
          ) : null}
          {scenario === 'error' ? (
            <AgentWindowView
              sessionId="errors"
              title="Exclusion clause and provider limits"
              titleAs="h2"
              runs={[failedTurn, refusedTurn, cancelledTurn]}
              composer={
                <AgentComposer
                  models={agentModels}
                  defaultModelId="claude-sonnet-5-5"
                  matterId={null}
                  conflict
                  defaultValue="Check the limitation schedule again"
                />
              }
              renderTurn={(run, _index, live) => (
                <AgentTurn
                  key={run.id}
                  run={run}
                  live={live}
                  evidenceHref={agentEvidenceHref}
                  claimHref={agentClaimHref}
                />
              )}
            />
          ) : null}
          {scenario === 'steps' ? <RunStepsScenario /> : null}
        </div>
      </div>

      <div className="catalogue-agent-states-head">
        <h3>Verification and source-check states</h3>
        <p className="catalogue-help">
          Verified, partial, unverified and contradicted outcomes, including the
          failed source-check label from the #674 source check.
        </p>
      </div>
      <div className="catalogue-agent-states">
        <div className="catalogue-agent-state-card">
          <h4>Verified</h4>
          <AgentVerificationBanner state="verified" failedSourceChecks={0} />
        </div>
        <div className="catalogue-agent-state-card">
          <h4>Partial</h4>
          <AgentVerificationBanner state="partial" failedSourceChecks={1} />
        </div>
        <div className="catalogue-agent-state-card">
          <h4>Unverified</h4>
          <AgentVerificationBanner state="unverified" failedSourceChecks={1} />
        </div>
        <div className="catalogue-agent-state-card">
          <h4>Contradicted</h4>
          <AgentVerificationBanner state="contradicted" />
        </div>
      </div>

      <div className="catalogue-agent-states-head">
        <h3>Matter panel and Word add-in</h3>
        <p className="catalogue-help">
          Matter-scoped agent panel with attachment chips, privacy note and
          earlier runs, plus the Word add-in tracked-change tab.
        </p>
      </div>
      <div className="catalogue-agent-extras">
        <div className="catalogue-agent-extra">
          <h4>Matter agent panel</h4>
          <PanelDemo />
        </div>
        <div className="catalogue-agent-extra">
          <h4>Word add-in Agent tab</h4>
          <WordAddinDemo />
        </div>
      </div>
    </section>
  )
}
