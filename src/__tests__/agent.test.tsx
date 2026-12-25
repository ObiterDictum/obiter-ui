import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import {
  AGENT_CONVERSATION_GROUPS,
  AgentContents,
  AgentComposer,
  AgentDiagram,
  AgentPanel,
  AgentPanelContext,
  AgentPanelToggle,
  AgentRunView,
  AgentStepList,
  AgentTurn,
  AgentVerificationBanner,
  AgentWindowView,
  EvidencePanel,
  RemovedClaims,
  SearchRecord,
  ThinkingChoice,
  WordAddinAgentTab,
  claimNumbers,
  countFailedSourceChecks,
  courtLabel,
  deriveVerificationState,
  evidenceLabel,
  formatDecisionDate,
  formatRunProgressLabel,
  groupConversationSummaries,
  presenceForRun,
  relativeTime,
  runClaims,
  type AgentAvailableModel,
  type AgentCaseLawParagraphEvidence,
  type AgentEvidence,
  type AgentRun,
  type AgentSessionClaim,
  type AgentSessionClaimCheck,
  type AgentSessionRun,
  type AgentTraceEvent,
  type AgentWordAddinMessage,
} from '../react/domains/agent'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const caseLawEvidence: AgentCaseLawParagraphEvidence = {
  kind: 'case_law_paragraph',
  evidenceId: 'case-law-1:p:7',
  authorityId: 'case-law-1',
  title: 'Foxglove Logistics Ltd v Harrowgate HA',
  neutralCitation: '[2026] EWHC 114 (Synthetic)',
  paragraphNumber: 7,
  court: 'ewhc-kb',
  decisionDate: '2026-02-14',
  speaker: 'Mr Justice Example',
  passageType: 'reasoning',
  treatmentStatus: 'not_checked',
  treatmentNote: null,
  excerpt: 'A carrier must use clear words to exclude liability.',
}

const corpusEvidence: AgentEvidence = {
  kind: 'corpus_paragraph',
  evidenceId: 'case-1:p:2',
  authorityId: 'case-1',
  title: 'A v B',
  neutralCitation: '[2024] UKSC 1 (Synthetic)',
  paragraphNumber: 2,
}

const searchEvidence: AgentEvidence = {
  kind: 'search',
  evidenceId: 'search_1',
  query: 'negligence exclusion',
  scope: 'case_law',
  hitCount: 0,
  failed: false,
}

const checked: AgentSessionClaimCheck = {
  deterministic: 'passed',
  model: null,
}

const modelCheck = (
  verdict: 'supported' | 'overstated' | 'not_addressed',
  checkerModel = 'checker-small',
): AgentSessionClaimCheck => ({
  deterministic: 'passed',
  model: { verdict, checkerModel },
})

const quotedClaim = (
  overrides: Partial<Extract<AgentSessionClaim, { kind: 'quoted' }>> = {},
): AgentSessionClaim => ({
  kind: 'quoted',
  claimId: 'claim_1',
  text: 'A supported finding.',
  quote: 'supported finding',
  evidenceId: caseLawEvidence.evidenceId,
  check: checked,
  ...overrides,
})

const paraphraseClaim = (
  overrides: Partial<Extract<AgentSessionClaim, { kind: 'paraphrase' }>> = {},
): AgentSessionClaim => ({
  kind: 'paraphrase',
  claimId: 'claim_2',
  text: 'A paraphrased finding.',
  evidenceIds: [corpusEvidence.evidenceId],
  check: checked,
  ...overrides,
})

const inferenceClaim = (
  overrides: Partial<Extract<AgentSessionClaim, { kind: 'inference' }>> = {},
): AgentSessionClaim => ({
  kind: 'inference',
  claimId: 'inference_1',
  text: 'The rule applies here.',
  restsOn: ['claim_1'],
  check: checked,
  ...overrides,
})

const negativeClaim = (
  overrides: Partial<Extract<AgentSessionClaim, { kind: 'negative' }>> = {},
): AgentSessionClaim => ({
  kind: 'negative',
  claimId: 'negative_1',
  text: 'No contrary authority was found.',
  searchIds: [searchEvidence.evidenceId],
  check: checked,
  ...overrides,
})

const framingClaim = (
  overrides: Partial<Extract<AgentSessionClaim, { kind: 'framing' }>> = {},
): AgentSessionClaim => ({
  kind: 'framing',
  claimId: 'framing_1',
  text: 'The question concerns exclusion clauses.',
  check: checked,
  ...overrides,
})

function completedRun(
  overrides: Partial<Extract<AgentSessionRun, { status: 'completed' }>> = {},
): Extract<AgentSessionRun, { status: 'completed' }> {
  return {
    id: 'run_1',
    matterId: null,
    goal: 'Summarise the relevant rule.',
    status: 'completed',
    stopReason: 'completed',
    deliverables: [{ kind: 'prose', claims: [quotedClaim()] }],
    evidence: [caseLawEvidence, corpusEvidence, searchEvidence],
    ...overrides,
  }
}

describe('claim rendering and source checks', () => {
  it('links quotations, paraphrases, inferences and negative claims to evidence', () => {
    render(
      <AgentTurn
        run={completedRun({
          deliverables: [
            {
              kind: 'prose',
              claims: [
                quotedClaim(),
                paraphraseClaim(),
                inferenceClaim(),
                negativeClaim(),
                framingClaim(),
              ],
            },
          ],
          evidence: [caseLawEvidence, corpusEvidence, searchEvidence],
        })}
      />,
    )

    const quote = screen.getByText('supported finding')
    expect(quote.tagName).toBe('Q')
    expect(
      screen.getByRole('button', {
        name: 'Show evidence 1: Foxglove Logistics Ltd v Harrowgate HA [2026] EWHC 114 (Synthetic), para 7',
      }).textContent,
    ).toBe('[2026] EWHC 114 (Synthetic), para 7')
    expect(screen.getByRole('link', { name: 'claim 1' })).toBeDefined()
    expect(
      screen.getByText('The question concerns exclusion clauses.'),
    ).toBeDefined()
  })

  it('shows the deterministic check only when evidence is expanded', () => {
    render(<AgentTurn run={completedRun()} />)
    expect(screen.queryByText('Quote found word for word in source')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Show evidence 1/ }))
    expect(
      screen.getByText('Quote found word for word in source'),
    ).toBeDefined()
  })

  it('shows a supported model check only once evidence is open', () => {
    render(
      <AgentTurn
        run={completedRun({
          deliverables: [
            {
              kind: 'prose',
              claims: [quotedClaim({ check: modelCheck('supported') })],
            },
          ],
        })}
      />,
    )
    expect(screen.queryByText(/Model check/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Show evidence 1/ }))
    expect(
      screen.getByText('Model check by checker-small: supported'),
    ).toBeDefined()
    expect(screen.queryByRole('note')).toBeNull()
  })

  it('shows overstated and not addressed verdicts as accessible warnings without expanding', () => {
    for (const [verdict, label] of [
      ['overstated', 'Model check by checker-small: overstated'],
      ['not_addressed', 'Model check by checker-small: not addressed'],
    ] as const) {
      render(
        <AgentTurn
          run={completedRun({
            deliverables: [
              {
                kind: 'prose',
                claims: [quotedClaim({ check: modelCheck(verdict) })],
              },
            ],
          })}
        />,
      )
      const note = screen.getByRole('note')
      expect(note.textContent).toBe(`Warning: ${label}`)
      expect(note.querySelector('svg[aria-hidden="true"]')).toBeTruthy()
      expect(screen.getByText(label)).toBeDefined()
      cleanup()
    }
  })

  it('shows the failed source-check warning for unconfirmed checks and keeps it after expanding', () => {
    render(
      <AgentTurn
        run={completedRun({
          deliverables: [
            {
              kind: 'prose',
              claims: [
                paraphraseClaim({
                  check: {
                    deterministic: 'passed',
                    model: null,
                    modelCheckStatus: 'unconfirmed',
                  },
                }),
              ],
            },
          ],
        })}
      />,
    )
    const note = screen.getByRole('note')
    expect(note.textContent).toBe(
      "Warning: Couldn't confirm the source supports this",
    )
    expect(note.querySelector('svg[aria-hidden="true"]')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Show evidence 2/ }))
    expect(
      screen.getByText('Citation matched to a served source'),
    ).toBeDefined()
    expect(
      screen.getByText("Couldn't confirm the source supports this"),
    ).toBeDefined()
  })

  it('does not invent a failure for skipped or older checks and never claims verified', () => {
    for (const check of [
      checked,
      { deterministic: 'passed', model: null, modelCheckStatus: 'unconfirmed' },
      { deterministic: 'passed', model: null, modelCheckStatus: 'skipped' },
      { deterministic: 'passed', model: null, modelCheckStatus: 'not_needed' },
      modelCheck('supported'),
      modelCheck('overstated'),
      modelCheck('not_addressed'),
    ] as AgentSessionClaimCheck[]) {
      render(
        <AgentTurn
          run={completedRun({
            deliverables: [{ kind: 'prose', claims: [quotedClaim({ check })] }],
          })}
        />,
      )
      if (
        check.model === null &&
        (check.modelCheckStatus === 'skipped' ||
          check.modelCheckStatus === 'not_needed')
      ) {
        expect(screen.queryByRole('note')).toBeNull()
      }
      fireEvent.click(screen.getByRole('button', { name: /Show evidence 1/ }))
      expect(
        screen.getByText('Quote found word for word in source'),
      ).toBeDefined()
      expect(screen.queryByText(/verified/i)).toBeNull()
      cleanup()
    }
  })

  it('renders removed claims with reasons in words and a withheld quote reference', () => {
    render(
      <AgentTurn
        run={completedRun({
          deliverables: [
            {
              kind: 'prose',
              claims: [
                quotedClaim({
                  claimId: 'withheld',
                  text: 'The notice said the clause applied.',
                  quote: 'the clause applied',
                  evidenceId: caseLawEvidence.evidenceId,
                }),
              ],
            },
            {
              kind: 'removed_claims',
              items: [
                { text: 'An unsupported sentence.', reason: 'unsupported' },
                { text: 'A contradicted sentence.', reason: 'contradicted' },
                {
                  text: 'A dependent sentence.',
                  reason: 'depends_on_removed',
                },
              ],
            },
          ],
        })}
        withheldQuotes={
          new Map([
            [
              'withheld',
              {
                authorityId: 'case-law-1',
                paragraphNumber: 51,
                citation: '[2026] EWHC 114 (Synthetic)',
                href: '#agent-case',
              },
            ],
          ])
        }
      />,
    )
    expect(screen.getByText('Removed during checking (3)')).toBeDefined()
    expect(screen.getByText('No source supported it.')).toBeDefined()
    expect(screen.getByText('A source contradicted it.')).toBeDefined()
    expect(
      screen.getByText('It depended on a claim that was removed.'),
    ).toBeDefined()
    expect(
      screen
        .getByRole('link', {
          name: 'Open [2026] EWHC 114 (Synthetic), paragraph 51',
        })
        .getAttribute('href'),
    ).toBe('#agent-case')
    expect(screen.getByText('(quotation unavailable)')).toBeDefined()
  })
})

describe('outcomes and evidence panels', () => {
  it('treats insufficient evidence as a successful outcome with failed search labels', () => {
    render(
      <AgentTurn
        run={completedRun({
          stopReason: 'insufficient_evidence',
          deliverables: [
            {
              kind: 'search_record',
              corpusScope: 'case_law',
              searches: [
                {
                  searchId: 'search_1',
                  query: 'negligence exclusion',
                  scope: 'case_law',
                  hitCount: 0,
                  failed: true,
                },
              ],
            },
          ],
          evidence: [],
        })}
      />,
    )
    expect(screen.getByText('Not enough evidence for an answer')).toBeDefined()
    expect(screen.getByText('Search failed')).toBeDefined()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('gives actionable failure messages and pending approval details', () => {
    render(
      <AgentTurn
        run={{
          id: 'run_failed',
          matterId: null,
          goal: 'Summarise.',
          status: 'failed',
          stopReason: 'provider_quota_exhausted',
          message: 'Quota exhausted.',
        }}
      />,
    )
    expect(screen.getByRole('alert').textContent).toContain(
      "The model provider's quota is exhausted",
    )
    cleanup()
    render(
      <AgentTurn
        run={{
          id: 'run_waiting',
          matterId: null,
          goal: 'Draft a note.',
          status: 'waiting_for_approval',
          stopReason: null,
          pendingApproval: {
            id: 'approval_1',
            kind: 'document_creation',
            payloadSha256: 'a'.repeat(64),
            baseVersionId: null,
            documentPreview: {
              title: 'Client advice note',
              filename: 'client-advice.docx',
              sectionCount: 4,
              wordCount: 650,
            },
            expiresAt: '2026-12-24T12:00:00Z',
          },
        }}
      />,
    )
    expect(screen.getByText('Document draft staged for approval')).toBeDefined()
    expect(
      screen.getByText(
        'Client advice note (client-advice.docx) · 4 sections · 650 words',
      ),
    ).toBeDefined()
  })

  it('formats case law and legislation evidence detail', () => {
    render(
      <EvidencePanel
        id="evidence-1"
        evidence={{ ...caseLawEvidence, excerpt: 'Synthetic excerpt.' }}
        evidenceHref={() => '#case'}
      />,
    )
    expect(screen.getByText("King's Bench Division")).toBeDefined()
    expect(screen.getByText('14 Feb 2026')).toBeDefined()
    expect(screen.getByText('Reasoning')).toBeDefined()
    expect(screen.getByText('Not checked')).toBeDefined()
    expect(
      screen.getByRole('link', { name: 'Open judgment' }).getAttribute('href'),
    ).toBe('#case')
    cleanup()
    render(
      <EvidencePanel
        id="evidence-2"
        evidence={{
          kind: 'legislation_provision',
          evidenceId: 'leg-1',
          authorityId: 'leg-1',
          title: 'Carriage of Goods (Synthetic Provisions) Act 2024',
          provisionPath: 'section 14(2)',
          status: 'In force',
          currencyVerified: true,
        }}
      />,
    )
    expect(
      screen.getByText('Checked against the current version'),
    ).toBeDefined()
    expect(screen.getByText('section 14(2)')).toBeDefined()
  })

  it('formats event summaries and helpers', () => {
    expect(courtLabel('ewhc-kb')).toBe("King's Bench Division")
    expect(courtLabel('EWCA Civ')).toBe('EWCA Civ')
    expect(formatDecisionDate('2025-02-14')).toBe('14 Feb 2025')
    expect(
      formatRunProgressLabel(
        { stage: 'tool_batch', detail: 'search_corpus' },
        'running',
      ),
    ).toBe('Searching UK legal authorities…')
    expect(formatRunProgressLabel(null, 'queued')).toBe('Waiting to start…')
    expect(
      evidenceLabel({
        kind: 'document_span',
        evidenceId: 'd1',
        documentId: 'doc',
        versionId: 'v1',
        documentName: 'Witness statement',
        start: 0,
        end: 42,
        excerpt: 'Excerpt.',
      }),
    ).toBe('Witness statement, characters 0–42')
  })

  it('verification banner states include verified, partial, unverified and contradicted', () => {
    for (const state of [
      'verified',
      'partial',
      'unverified',
      'contradicted',
    ] as const) {
      render(<AgentVerificationBanner state={state} failedSourceChecks={1} />)
      expect(screen.getByRole('status').getAttribute('data-state')).toBe(state)
      expect(screen.getByText('Source check failed')).toBeDefined()
      cleanup()
    }
    const verified = completedRun()
    expect(deriveVerificationState(verified)).toBe('verified')
    const partial = completedRun({
      deliverables: [
        {
          kind: 'prose',
          claims: [
            paraphraseClaim({
              check: {
                deterministic: 'passed',
                model: null,
                modelCheckStatus: 'unconfirmed',
              },
            }),
          ],
        },
        {
          kind: 'search_record',
          corpusScope: 'case_law',
          searches: [
            {
              searchId: 's1',
              query: 'q',
              scope: 'case_law',
              hitCount: 0,
              failed: true,
            },
          ],
        },
      ],
    })
    expect(deriveVerificationState(partial)).toBe('partial')
    expect(countFailedSourceChecks(partial)).toBe(2)
    const contradicted = completedRun({
      deliverables: [
        { kind: 'prose', claims: [quotedClaim()] },
        {
          kind: 'removed_claims',
          items: [{ text: 'Bad claim.', reason: 'contradicted' }],
        },
      ],
    })
    expect(deriveVerificationState(contradicted)).toBe('contradicted')
  })
})

describe('streaming, steps and windows', () => {
  it('announces live progress, shows the draft and keeps steps in a disclosure', () => {
    const steps: AgentTraceEvent[] = [
      { event: 'step_started', step: 1, kind: 'tool', tool: 'search_law' },
      { event: 'tool_called', step: 1, status: 'ok' },
      { event: 'step_started', step: 2, kind: 'tool', tool: 'read_authority' },
    ]
    render(
      <AgentTurn
        run={{
          id: 'run_live',
          matterId: null,
          goal: 'A legal question',
          status: 'running',
          stopReason: null,
        }}
        live
        progress={{ stage: 'tool_batch', detail: 'get_paragraph' }}
        draftText="The court held that clear words are needed."
        steps={steps}
        stepsOpen
      />,
    )
    expect(screen.getByText('Heilbron')).toBeDefined()
    expect(
      screen.getByRole('img', { name: 'Heilbron, thinking' }),
    ).toBeDefined()
    const status = screen.getByText('Reading judgment passages…')
    expect(status.getAttribute('aria-live')).toBe('polite')
    expect(screen.getByText('Unverified draft')).toBeDefined()
    expect(screen.getByText('Research steps')).toBeDefined()
    expect(screen.getByText('Searched the law')).toBeDefined()
    expect(screen.getByRole('img', { name: 'In progress' })).toBeDefined()
    expect(
      presenceForRun({
        id: 'r',
        matterId: null,
        goal: 'q',
        status: 'completed',
        stopReason: 'completed',
        deliverables: [],
        evidence: [],
      }),
    ).toBe('done')
    expect(
      presenceForRun(
        {
          id: 'r',
          matterId: null,
          goal: 'q',
          status: 'running',
          stopReason: null,
        },
        { event: 'step_started', step: 1, kind: 'tool' },
      ),
    ).toBe('working')
  })

  it('renders conversation loading, error, empty and sticky composer states', () => {
    render(
      <AgentWindowView sessionId="s1" loading composer={<div>Composer</div>} />,
    )
    expect(screen.getByRole('status').textContent).toBe('Loading conversation…')
    cleanup()
    render(
      <AgentWindowView
        sessionId="s1"
        error="Could not load conversation."
        composer={<div>Composer</div>}
      />,
    )
    expect(screen.getByRole('alert').textContent).toBe(
      'Could not load conversation.',
    )
    cleanup()
    render(<AgentWindowView composer={<div>Composer</div>} />)
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Ask Heilbron about the law of England and Wales',
      }),
    ).toBeDefined()
    expect(screen.getByText(/Only you can see this conversation/)).toBeDefined()
  })

  it('groups conversation history and marks the current conversation', () => {
    const now = Date.parse('2026-12-24T12:00:00Z')
    const sessions = [
      {
        id: 'today',
        title: 'Newest',
        updatedAt: '2026-12-24T10:00:00Z',
      },
      {
        id: 'week',
        title: 'Older',
        updatedAt: '2026-12-20T10:00:00Z',
      },
      {
        id: 'old',
        title: 'Ancient',
        updatedAt: '2026-10-01T10:00:00Z',
      },
    ]
    expect(AGENT_CONVERSATION_GROUPS).toEqual([
      'Today',
      'Previous 7 days',
      'Older',
    ])
    expect(
      groupConversationSummaries(sessions, now).map((group) => group.group),
    ).toEqual(['Today', 'Previous 7 days', 'Older'])
    expect(relativeTime('2026-12-24T11:58:00Z', now)).toBe('2m ago')
    render(
      <AgentContents
        sessions={sessions}
        activeSessionId="today"
        now={now}
        onNewConversation={() => {}}
      />,
    )
    const newest = screen.getByRole('link', { name: /Newest/ })
    expect(newest.getAttribute('aria-current')).toBe('page')
    expect(
      screen.getByRole('heading', { name: 'Previous 7 days' }),
    ).toBeDefined()
    expect(screen.getByRole('heading', { name: 'Older' })).toBeDefined()
  })

  it('renders loading, error and empty conversation history states', () => {
    render(<AgentContents loading />)
    expect(screen.getByRole('status').textContent).toBe(
      'Loading conversations…',
    )
    cleanup()
    render(<AgentContents error="History unavailable." />)
    expect(screen.getByRole('alert').textContent).toBe('History unavailable.')
    cleanup()
    render(<AgentContents />)
    expect(screen.getByText('No conversations yet.')).toBeDefined()
  })
})

describe('composer and model controls', () => {
  const models: AgentAvailableModel[] = [
    {
      id: 'claude-sonnet-5-5',
      provider: 'anthropic',
      label: 'Claude Sonnet 5.5',
      description: 'Balanced research',
      thinkingLevels: ['off', 'low', 'medium', 'high'],
      defaultThinking: 'medium',
    },
    {
      id: 'ollama:llama3.3:70b',
      provider: 'ollama',
      group: 'Local Ollama',
      label: 'Llama 3.3 70B',
      description: 'Zero-egress local model',
      thinkingLevels: ['off'],
      defaultThinking: 'off',
    },
  ]

  it('submits on Enter but not Shift+Enter and includes model, thinking and safe mode', () => {
    const onSubmit = vi.fn()
    render(<AgentComposer models={models} onSubmit={onSubmit} />)
    const message = screen.getByRole('textbox', { name: 'Message' })
    fireEvent.change(message, { target: { value: 'Explain negligence' } })
    fireEvent.keyDown(message, { key: 'Enter', shiftKey: true })
    expect(onSubmit).not.toHaveBeenCalled()
    fireEvent.keyDown(message, { key: 'Enter' })
    expect(onSubmit).toHaveBeenCalledWith({
      text: 'Explain negligence',
      model: 'claude-sonnet-5-5',
      thinking: 'medium',
      safeEgress: true,
    })
  })

  it('disables messages while a run is live and explains why', async () => {
    render(<AgentComposer models={models} live matterId={null} />)
    expect(
      screen.getByRole('textbox', { name: 'Message' }).hasAttribute('disabled'),
    ).toBe(true)
    const trigger = await screen.findByRole('button', {
      name: 'Sonnet 5.5 · Medium',
    })
    expect(trigger.hasAttribute('disabled')).toBe(true)
    expect(screen.getByText(/Wait for the current answer/)).toBeDefined()
    expect(
      screen.getByRole('button', { name: 'Send' }).hasAttribute('disabled'),
    ).toBe(true)
  })

  it('toggles safe mode per turn and shows scope chips', () => {
    const onSafeEgressChange = vi.fn()
    const onRemoveDocument = vi.fn()
    render(
      <AgentComposer
        models={models}
        matterId="m1"
        matterName="Foxglove Logistics Ltd"
        attachedDocumentName="Witness statement.docx"
        onRemoveDocument={onRemoveDocument}
        onSafeEgressChange={onSafeEgressChange}
      />,
    )
    const toggle = screen.getByRole('button', { name: 'Safe' })
    expect(toggle.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
    expect(toggle.textContent).toBe('Safe off')
    expect(onSafeEgressChange).toHaveBeenCalledWith(false)
    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Witness statement.docx' }),
    )
    expect(onRemoveDocument).toHaveBeenCalled()
    expect(screen.getByText('Foxglove Logistics Ltd')).toBeDefined()
  })

  it('opens the model menu, offers thinking levels and shows the Local badge', async () => {
    const onModelChange = vi.fn()
    render(<AgentComposer models={models} onModelChange={onModelChange} />)
    fireEvent.click(
      await screen.findByRole('button', { name: 'Sonnet 5.5 · Medium' }),
    )
    const menu = await screen.findByRole('dialog', {
      name: 'Model and thinking',
    })
    expect(
      within(menu)
        .getByRole('radio', { name: /Sonnet 5\.5/ })
        .getAttribute('aria-checked'),
    ).toBe('true')
    const levels = within(
      within(menu).getByRole('radiogroup', { name: 'Thinking' }),
    )
    fireEvent.click(levels.getByRole('radio', { name: 'High' }))
    expect(onModelChange).toHaveBeenCalledWith('claude-sonnet-5-5', 'high')
    fireEvent.click(within(menu).getByRole('radio', { name: /Llama 3\.3 70B/ }))
    expect(onModelChange).toHaveBeenCalledWith('ollama:llama3.3:70b', 'off')
  })

  it('shows loading, unconfigured and conflict errors', () => {
    render(<AgentComposer models={[]} modelsLoading />)
    expect(screen.getByText('Loading models…')).toBeDefined()
    cleanup()
    render(<AgentComposer models={[]} />)
    expect(
      screen.getByText('Set up a model and API key in Settings → Agent.'),
    ).toBeDefined()
    cleanup()
    render(<AgentComposer models={models} conflict />)
    expect(screen.getByRole('alert').textContent).toContain(
      'An answer is already in progress',
    )
  })

  it('shows starters and fills the message', () => {
    render(<AgentComposer models={models} showStarters />)
    fireEvent.click(
      screen.getByRole('button', {
        name: 'What are the elements of negligence?',
      }),
    )
    expect(
      (screen.getByRole('textbox', { name: 'Message' }) as HTMLTextAreaElement)
        .value,
    ).toBe('What are the elements of negligence?')
  })

  it('moves thinking choices with arrow keys and Home/End', () => {
    const onChange = vi.fn()
    render(
      <ThinkingChoice
        label="Thinking"
        levels={['off', 'low', 'medium', 'high']}
        value="low"
        onChange={onChange}
      />,
    )
    const group = screen.getByRole('radiogroup', { name: 'Thinking' })
    fireEvent.keyDown(group, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('medium')
    fireEvent.keyDown(group, { key: 'End' })
    expect(onChange).toHaveBeenCalledWith('high')
    fireEvent.keyDown(group, { key: 'Home' })
    expect(onChange).toHaveBeenCalledWith('off')
  })
})

describe('panel, runs and diagram', () => {
  it('renders the panel toggle from context', () => {
    const toggle = vi.fn()
    render(
      <AgentPanelContext.Provider value={{ open: false, toggle }}>
        <AgentPanelToggle controlsId="panel-id" shortcutLabel="Ctrl J" />
      </AgentPanelContext.Provider>,
    )
    const button = screen.getByRole('button', { name: 'Show agent panel' })
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(button.getAttribute('aria-controls')).toBe('panel-id')
    fireEvent.click(button)
    expect(toggle).toHaveBeenCalled()
  })

  it('renders the matter panel chips, privacy note, runs and earlier run views', () => {
    const onNewConversation = vi.fn()
    const onRemoveDocument = vi.fn()
    const onSelectEarlierRun = vi.fn()
    const earlierRun: AgentRun = {
      id: 'legacy-1',
      matterId: 'm1',
      goal: 'Earlier question',
      status: 'completed',
      stopReason: 'completed',
      sourcesRead: 1,
      startedAt: '2026-12-23T15:00:00Z',
      finishedAt: '2026-12-23T15:00:14Z',
      createdAt: '2026-12-23T15:00:00Z',
      answer: {
        sentences: [
          {
            text: 'A supported answer.',
            evidenceIds: [corpusEvidence.evidenceId],
          },
        ],
        evidence: [corpusEvidence],
        droppedSentenceCount: 0,
      },
    }
    render(
      <AgentPanel
        matterId="m1"
        matterName="Foxglove Logistics Ltd"
        documentName="Witness statement.docx"
        includeDocument
        onRemoveDocument={onRemoveDocument}
        presence="idle"
        sessionId={undefined}
        onNewConversation={onNewConversation}
        runs={[]}
        composer={<div>Composer</div>}
        matterTextNoteProps={{ providerLabel: 'Anthropic' }}
        earlierRuns={[earlierRun]}
        onSelectEarlierRun={onSelectEarlierRun}
        earlierRun={earlierRun}
        earlierRunEvents={[
          {
            event: 'step_started',
            step: 1,
            kind: 'tool',
            tool: 'search_corpus',
          },
          { event: 'tool_called', step: 1, status: 'ok' },
        ]}
      />,
    )
    expect(screen.getByText('Foxglove Logistics Ltd')).toBeDefined()
    expect(screen.getByText('Witness statement.docx')).toBeDefined()
    expect(screen.getByText('Ask Heilbron about this matter')).toBeDefined()
    expect(
      screen.getByText(/Matter documents are not sent to the model provider/),
    ).toBeDefined()
    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Witness statement.docx' }),
    )
    expect(onRemoveDocument).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'New conversation' }))
    expect(onNewConversation).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: /Earlier question/ }))
    expect(onSelectEarlierRun).toHaveBeenCalledWith('legacy-1')
    expect(screen.getByRole('article', { name: 'Agent run' })).toBeDefined()
    expect(screen.getByText('A supported answer.')).toBeDefined()
  })

  it('renders AgentRunView steps, cancellation and refusal settings action', () => {
    const onCancel = vi.fn()
    const running: AgentRun = {
      id: 'run-live',
      matterId: null,
      goal: 'A running question',
      status: 'running',
      stopReason: null,
      sourcesRead: 0,
      startedAt: '2026-12-24T10:00:00Z',
      finishedAt: null,
      createdAt: '2026-12-24T10:00:00Z',
    }
    render(
      <AgentRunView
        run={running}
        events={[
          {
            event: 'step_started',
            step: 1,
            kind: 'tool',
            tool: 'search_corpus',
          },
          { event: 'tool_called', step: 1, status: 'error' },
          {
            event: 'step_started',
            step: 2,
            kind: 'tool',
            tool: 'get_paragraph',
          },
        ]}
        onCancel={onCancel}
      />,
    )
    expect(screen.getByText('Working · read 0 sources')).toBeDefined()
    expect(screen.getByText('Searched the law')).toBeDefined()
    expect(screen.getByRole('img', { name: 'Failed' })).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel run' }))
    expect(onCancel).toHaveBeenCalledWith('run-live')
    cleanup()

    const onOpenSettings = vi.fn()
    render(
      <AgentRunView
        run={{
          ...running,
          status: 'refused',
          stopReason: 'policy_blocked',
          refusal: {
            code: 'policy_blocked',
            ruleId: 'matter-text-not-permitted',
            message: 'Matter documents are not sent to the model provider.',
            missing: {
              kind: 'setting',
              id: 'agent.matterTextToModel',
              label: 'Send matter documents to the model provider',
            },
          },
        }}
        onOpenSettings={onOpenSettings}
      />,
    )
    expect(screen.getByText(/Missing:/)).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
    expect(onOpenSettings).toHaveBeenCalled()
  })

  it('renders diagram filters, node details, evidence and zoom controls', () => {
    render(
      <AgentDiagram
        block={{
          kind: 'diagram',
          title: 'Notice rules diagram',
          layout: 'hierarchy',
          nodes: [
            {
              id: 'n1',
              label: 'Leading authority',
              subtitle: '[2026] EWHC 114 (Synthetic)',
              group: 'Authority',
              target: {
                evidenceId: caseLawEvidence.evidenceId,
                citation: '[2026] EWHC 114 (Synthetic)',
                pinpoint: 'para 7',
              },
            },
            {
              id: 'n2',
              label: 'Two-stage notice test',
              subtitle: '2 elements',
              group: 'Test',
              details: [
                {
                  badge: '01',
                  label: 'Written notice',
                  description: 'Notice must be delivered in writing.',
                },
              ],
            },
            {
              id: 'n3',
              label: 'Storage fee statute',
              group: 'Statute',
            },
          ],
          edges: [
            {
              id: 'e1',
              from: 'n1',
              to: 'n2',
              label: 'establishes',
              relation: 'primary',
              evidenceIds: [caseLawEvidence.evidenceId],
            },
            {
              id: 'e2',
              from: 'n1',
              to: 'n3',
              label: 'interprets',
              relation: 'refine',
              evidenceIds: [caseLawEvidence.evidenceId],
            },
          ],
        }}
        run={{
          id: 'run_1',
          matterId: null,
          evidence: [caseLawEvidence],
        }}
        evidenceHref={() => '#case'}
      />,
    )
    expect(screen.getByText('Notice rules diagram')).toBeDefined()
    expect(screen.getByText('3 nodes · 2 edges')).toBeDefined()
    expect(screen.getByText('01 Written notice')).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Statute' }))
    expect(
      screen.queryByRole('button', { name: /Two-stage notice test/ }),
    ).toBeNull()
    expect(
      screen.getByRole('button', { name: 'Storage fee statute' }),
    ).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'All' }))
    fireEvent.click(
      screen.getByRole('button', { name: /Two-stage notice test/ }),
    )
    expect(
      within(screen.getByRole('group', { name: 'Diagram details' })).getByText(
        '2 elements',
      ),
    ).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.getByRole('group', { name: /Evidence:/ })).toBeDefined()
  })

  it('renders steps with statuses and empty running label', () => {
    render(
      <AgentStepList
        events={[
          { event: 'step_started', step: 1, kind: 'tool', tool: 'search_law' },
          { event: 'tool_called', step: 1, status: 'ok' },
          { event: 'claim_dropped', step: 2, reason: 'unread_source' },
        ]}
        live
      />,
    )
    expect(screen.getByText('Searched the law')).toBeDefined()
    expect(screen.getByText('Cited a source it had not read')).toBeDefined()
    expect(screen.getByRole('img', { name: 'Failed' })).toBeDefined()
    cleanup()
    render(<AgentStepList events={[]} live />)
    expect(screen.getByText('Starting')).toBeDefined()
  })

  it('renders search records and removed claims standalone', () => {
    render(
      <>
        <SearchRecord
          block={{
            kind: 'search_record',
            corpusScope: 'case_law',
            searches: [
              {
                searchId: 's1',
                query: 'q',
                scope: 'case_law',
                hitCount: 0,
                failed: true,
              },
            ],
          }}
        />
        <RemovedClaims
          block={{
            kind: 'removed_claims',
            items: [{ text: 'Removed.', reason: 'unsupported' }],
          }}
        />
      </>,
    )
    expect(screen.getByText('Search failed')).toBeDefined()
    expect(screen.getByText('No source supported it.')).toBeDefined()
  })
})

describe('word add-in agent tab', () => {
  const messages: AgentWordAddinMessage[] = [
    {
      id: 'a1',
      role: 'assistant',
      text: 'Drafted a synthetic redline.',
      edits: [
        {
          searchText: 'unlimited liability',
          replacementText: 'liability capped at fees',
          rationale: 'Caps liability.',
        },
        {
          searchText: 'direct losses',
          replacementText: 'direct losses only',
        },
      ],
    },
  ]

  it('asks, applies single edits and applies all edits', () => {
    const onAsk = vi.fn()
    const onApplyEdit = vi.fn()
    const onApplyAll = vi.fn()
    const onJumpToClause = vi.fn()
    const { rerender } = render(
      <WordAddinAgentTab
        matterId="m1"
        prompt="Tighten the clause"
        onPromptChange={() => {}}
        messages={messages}
        onAsk={onAsk}
        onApplyEdit={onApplyEdit}
        onApplyAll={onApplyAll}
        onJumpToClause={onJumpToClause}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Ask Agent' }))
    expect(onAsk).toHaveBeenCalled()
    fireEvent.click(
      screen.getByRole('button', { name: 'Apply all (2) as tracked changes' }),
    )
    expect(onApplyAll).toHaveBeenCalledWith('a1', messages[0]?.edits)
    const applyButtons = screen.getAllByRole('button', {
      name: 'Apply as tracked change',
    })
    fireEvent.click(applyButtons[0] as HTMLElement)
    expect(onApplyEdit).toHaveBeenCalledWith('a1', 0, messages[0]?.edits[0])
    fireEvent.click(
      screen.getAllByRole('button', {
        name: 'Jump to clause',
      })[0] as HTMLElement,
    )
    expect(onJumpToClause).toHaveBeenCalled()
    rerender(
      <WordAddinAgentTab
        matterId="m1"
        prompt=""
        onPromptChange={() => {}}
        messages={messages}
        appliedKeys={{ 'a1:0': true }}
        onAsk={onAsk}
        onApplyEdit={onApplyEdit}
        onApplyAll={onApplyAll}
        onJumpToClause={onJumpToClause}
      />,
    )
    expect(screen.getByText('Applied')).toBeDefined()
    expect(
      screen.getByText('Applied as a native Word tracked change.'),
    ).toBeDefined()
  })

  it('disables actions when busy or the Word host is unavailable', () => {
    render(
      <WordAddinAgentTab
        matterId="m1"
        prompt=""
        onPromptChange={() => {}}
        messages={messages}
        busy
        error="Could not reach Obiter Agent."
        wordAvailable={false}
        onAsk={() => {}}
      />,
    )
    expect(
      screen
        .getByRole('button', { name: 'Drafting suggestion…' })
        .hasAttribute('disabled'),
    ).toBe(true)
    expect(screen.getByRole('alert').textContent).toBe(
      'Could not reach Obiter Agent.',
    )
    for (const button of screen.getAllByRole('button', {
      name: 'Jump to clause',
    })) {
      expect(button.hasAttribute('disabled')).toBe(true)
    }
  })
})

describe('claim helpers', () => {
  it('collects claims and numbering across prose and tables', () => {
    const run = completedRun({
      deliverables: [
        { kind: 'prose', claims: [quotedClaim(), paraphraseClaim()] },
        {
          kind: 'table',
          headers: ['A'],
          rows: [[negativeClaim()]],
        },
      ],
    })
    const claims = runClaims(run)
    expect(claims.map((claim) => claim.claimId)).toEqual([
      'claim_1',
      'claim_2',
      'negative_1',
    ])
    const numbers = claimNumbers(claims)
    expect(numbers.get('negative_1')).toBe(3)
  })
})
