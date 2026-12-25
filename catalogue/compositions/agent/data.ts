import type {
  AgentAvailableModel,
  AgentCaseLawParagraphEvidence,
  AgentConversationSummary,
  AgentCorpusParagraphEvidence,
  AgentEvidence,
  AgentLegislationProvisionEvidence,
  AgentRun,
  AgentSearchEvidenceItem,
  AgentSessionRun,
  AgentTraceEvent,
  AgentWithheldQuoteReference,
} from '@obiter/ui/agent'

export const CATALOGUE_AGENT_NOW = Date.parse('2026-12-24T10:30:00Z')

export const agentModels: readonly AgentAvailableModel[] = [
  {
    id: 'claude-sonnet-5-5',
    provider: 'anthropic',
    group: 'Anthropic',
    label: 'Claude Sonnet 5.5',
    description: 'Balanced research',
    thinkingLevels: ['off', 'low', 'medium', 'high'],
    defaultThinking: 'medium',
  },
  {
    id: 'claude-opus-5-5',
    provider: 'anthropic',
    group: 'Anthropic',
    label: 'Claude Opus 5.5',
    description: 'Deep analysis',
    thinkingLevels: ['low', 'medium', 'high'],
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

export const agentSessions: readonly AgentConversationSummary[] = [
  {
    id: 's1',
    title: 'Can a haulier exclude liability for negligence?',
    updatedAt: '2026-12-24T10:05:00Z',
  },
  {
    id: 'streaming',
    title: 'Drafting the exclusion clause analysis',
    updatedAt: '2026-12-24T09:40:00Z',
  },
  {
    id: 'errors',
    title: 'Exclusion clause and provider limits',
    updatedAt: '2026-12-24T08:15:00Z',
  },
  {
    id: 's2',
    title: 'Test for frustration of a commercial lease',
    updatedAt: '2026-12-20T14:20:00Z',
  },
  {
    id: 's3',
    title: 'Judicial review time limits in procurement',
    updatedAt: '2026-11-18T11:00:00Z',
  },
]

export const foxgloveCaseLaw: AgentCaseLawParagraphEvidence = {
  kind: 'case_law_paragraph',
  evidenceId: 'foxglove-2026-114:p42',
  authorityId: 'foxglove-2026-114',
  title: 'Foxglove Logistics Ltd v Harrowgate HA',
  neutralCitation: '[2026] EWHC 114 (Synthetic)',
  paragraphNumber: 42,
  court: 'ewhc-kb',
  decisionDate: '2026-03-18',
  speaker: 'Mr Justice Fennimore',
  passageType: 'reasoning',
  treatmentStatus: 'no_adverse',
  treatmentNote: 'Followed in two later synthetic decisions.',
  excerpt:
    'A carrier cannot rely on a clause excluding liability for its own negligence unless the wording makes that intention plain beyond doubt.',
}

export const marrowgateCaseLaw: AgentCaseLawParagraphEvidence = {
  kind: 'case_law_paragraph',
  evidenceId: 'marrowgate-2025-88:p17',
  authorityId: 'marrowgate-2025-88',
  title: 'Marrowgate Freight Ltd v Pellham Storage',
  neutralCitation: '[2025] EWHC 88 (Synthetic)',
  paragraphNumber: 17,
  court: 'ewhc-comm',
  decisionDate: '2025-11-04',
  speaker: 'Mrs Justice Aldergate',
  passageType: 'reasoning',
  treatmentStatus: 'not_checked',
  treatmentNote: null,
  excerpt:
    'The clause was construed against the party relying on it because it had been drafted without any reference to negligence.',
}

export const carriageLegislation: AgentLegislationProvisionEvidence = {
  kind: 'legislation_provision',
  evidenceId: 'carriage-act-2024-s14-2',
  authorityId: 'carriage-act-2024',
  title: 'Carriage of Goods (Synthetic Provisions) Act 2024',
  provisionPath: 'section 14(2)',
  status: 'In force',
  currencyVerified: true,
}

export const successfulSearchEvidence: AgentSearchEvidenceItem = {
  kind: 'search',
  evidenceId: 'turn1-search-1',
  query: 'negligence exclusion clause haulage',
  scope: 'case_law',
  hitCount: 2,
  failed: false,
}

export const legislationSearchEvidence: AgentSearchEvidenceItem = {
  kind: 'search',
  evidenceId: 'turn1-search-2',
  query: 'Carriage of Goods (Synthetic Provisions) Act 2024',
  scope: 'legislation',
  hitCount: 1,
  failed: false,
}

export const failedSearchEvidence: AgentSearchEvidenceItem = {
  kind: 'search',
  evidenceId: 'turn2-search-1',
  query: 'schedule 3 incorporation haulage',
  scope: 'matter_documents',
  hitCount: 0,
  failed: true,
}

export const withheldQuotes: ReadonlyMap<string, AgentWithheldQuoteReference> =
  new Map([
    [
      'turn2-claim-4',
      {
        authorityId: 'foxglove-2026-114',
        paragraphNumber: 51,
        citation: '[2026] EWHC 114 (Synthetic)',
        href: '#agent-case-foxglove',
      },
    ],
  ])

export const verifiedTurn: AgentSessionRun = {
  id: 'run-foxglove-1',
  matterId: null,
  goal: 'When can a haulage operator rely on an exclusion clause to exclude liability for its own negligence?',
  status: 'completed',
  stopReason: 'completed',
  createdAt: '2026-12-24T10:01:00Z',
  deliverables: [
    {
      kind: 'prose',
      claims: [
        {
          kind: 'quoted',
          claimId: 'turn1-claim-1',
          text: 'A carrier cannot exclude liability for its own negligence unless the clause says so in clear words.',
          quote:
            'cannot exclude liability for its own negligence unless the clause says so in clear words',
          evidenceId: foxgloveCaseLaw.evidenceId,
          check: {
            deterministic: 'passed',
            model: {
              verdict: 'supported',
              checkerModel: 'synthetic-checker',
            },
          },
        },
        {
          kind: 'paraphrase',
          claimId: 'turn1-claim-2',
          text: 'The synthetic decision applied that rule to a depot-to-depot haulage contract.',
          evidenceIds: [foxgloveCaseLaw.evidenceId],
          check: {
            deterministic: 'passed',
            model: {
              verdict: 'supported',
              checkerModel: 'synthetic-checker',
            },
          },
        },
        {
          kind: 'inference',
          claimId: 'turn1-claim-3',
          text: 'It follows that clause 9.2 of the Foxglove contract does not protect the carrier against its own negligent loading.',
          restsOn: ['turn1-claim-1', 'turn1-claim-2'],
          check: {
            deterministic: 'passed',
            model: {
              verdict: 'supported',
              checkerModel: 'synthetic-checker',
            },
          },
        },
        {
          kind: 'quoted',
          claimId: 'turn1-claim-4',
          text: 'As argued by counsel, the clause was intended to cover every route risk.',
          quote: 'the clause was intended to cover every route risk',
          evidenceId: foxgloveCaseLaw.evidenceId,
          use: 'reported',
          check: {
            deterministic: 'passed',
            model: null,
            modelCheckStatus: 'not_needed',
          },
        },
        {
          kind: 'negative',
          claimId: 'turn1-claim-5',
          text: 'No synthetic authority was found that upheld an exclusion for negligent loading on these facts.',
          searchIds: [successfulSearchEvidence.evidenceId],
          check: {
            deterministic: 'passed',
            model: null,
            modelCheckStatus: 'not_needed',
          },
        },
      ],
    },
    {
      kind: 'table',
      headers: ['Clause or rule', 'Synthetic effect'],
      rows: [
        [
          {
            kind: 'paraphrase',
            claimId: 'turn1-table-1',
            text: 'Clause 9.2 does not use the word negligence.',
            evidenceIds: [foxgloveCaseLaw.evidenceId],
            check: {
              deterministic: 'passed',
              model: {
                verdict: 'supported',
                checkerModel: 'synthetic-checker',
              },
            },
          },
          {
            kind: 'paraphrase',
            claimId: 'turn1-table-2',
            text: 'The clause is read narrowly against the party relying on it.',
            evidenceIds: [marrowgateCaseLaw.evidenceId],
            check: {
              deterministic: 'passed',
              model: {
                verdict: 'supported',
                checkerModel: 'synthetic-checker',
              },
            },
          },
        ],
        [
          {
            kind: 'paraphrase',
            claimId: 'turn1-table-3',
            text: 'Section 14(2) preserves the carrier’s statutory duties.',
            evidenceIds: [carriageLegislation.evidenceId],
            check: {
              deterministic: 'passed',
              model: null,
              modelCheckStatus: 'not_needed',
            },
          },
          {
            kind: 'paraphrase',
            claimId: 'turn1-table-4',
            text: 'The synthetic statute does not create a wider exclusion.',
            evidenceIds: [carriageLegislation.evidenceId],
            check: {
              deterministic: 'passed',
              model: null,
              modelCheckStatus: 'not_needed',
            },
          },
        ],
      ],
    },
    {
      kind: 'diagram',
      title: 'Exclusion clause authority map',
      layout: 'hierarchy',
      nodes: [
        {
          id: 'foxglove',
          label: 'Leading authority',
          subtitle: '[2026] EWHC 114 (Synthetic)',
          group: 'Authority',
          target: {
            evidenceId: foxgloveCaseLaw.evidenceId,
            citation: '[2026] EWHC 114 (Synthetic)',
            pinpoint: 'para 42',
          },
        },
        {
          id: 'clear-words',
          label: 'Clear-words rule',
          subtitle: 'Exclusion of negligence',
          group: 'Rule',
          details: [
            {
              badge: '01',
              label: 'Clear wording',
              description:
                'The clause must make the intention to exclude negligence plain beyond doubt.',
            },
          ],
        },
        {
          id: 'contra',
          label: 'Construction against the drafter',
          subtitle: 'Marrowgate Freight',
          group: 'Construction',
        },
      ],
      edges: [
        {
          id: 'edge-establish',
          from: 'foxglove',
          to: 'clear-words',
          label: 'establishes',
          relation: 'primary',
          note: 'The synthetic decision applied the clear-words rule to exclusion clauses.\n\n“A carrier cannot rely on a clause excluding liability for its own negligence unless the wording makes that intention plain beyond doubt.”',
          evidenceIds: [foxgloveCaseLaw.evidenceId],
        },
        {
          id: 'edge-interpret',
          from: 'foxglove',
          to: 'contra',
          label: 'interprets',
          relation: 'refine',
          note: 'The clause was read against the party relying on it.',
          evidenceIds: [marrowgateCaseLaw.evidenceId],
        },
      ],
    },
    {
      kind: 'search_record',
      corpusScope: 'Case law and legislation (synthetic)',
      searches: [
        {
          searchId: successfulSearchEvidence.evidenceId,
          query: successfulSearchEvidence.query,
          scope: successfulSearchEvidence.scope,
          hitCount: successfulSearchEvidence.hitCount,
          failed: successfulSearchEvidence.failed,
        },
        {
          searchId: legislationSearchEvidence.evidenceId,
          query: legislationSearchEvidence.query,
          scope: legislationSearchEvidence.scope,
          hitCount: legislationSearchEvidence.hitCount,
          failed: legislationSearchEvidence.failed,
        },
      ],
    },
    {
      kind: 'scope_caveats',
      caveats: [
        'This synthetic answer is limited to the invented authorities shown here and is not a statement of real law.',
      ],
    },
  ],
  evidence: [
    foxgloveCaseLaw,
    marrowgateCaseLaw,
    carriageLegislation,
    successfulSearchEvidence,
    legislationSearchEvidence,
  ],
}

export const failedCheckTurn: AgentSessionRun = {
  id: 'run-foxglove-2',
  matterId: null,
  goal: 'Does the limitation clause in schedule 3 survive the failed source check?',
  status: 'completed',
  stopReason: 'completed',
  createdAt: '2026-12-24T10:04:00Z',
  deliverables: [
    {
      kind: 'prose',
      claims: [
        {
          kind: 'quoted',
          claimId: 'turn2-claim-1',
          text: 'The limitation clause is enforceable only if it was specifically drawn to the other party’s attention.',
          quote:
            'enforceable only if it was specifically drawn to the other party’s attention',
          evidenceId: marrowgateCaseLaw.evidenceId,
          check: {
            deterministic: 'passed',
            model: null,
            modelCheckStatus: 'unconfirmed',
          },
        },
        {
          kind: 'paraphrase',
          claimId: 'turn2-claim-2',
          text: 'The clause would therefore be treated as a notice term rather than a contractual exclusion.',
          evidenceIds: [foxgloveCaseLaw.evidenceId],
          check: {
            deterministic: 'passed',
            model: {
              verdict: 'overstated',
              checkerModel: 'synthetic-checker',
            },
          },
        },
        {
          kind: 'quoted',
          claimId: 'turn2-claim-3',
          text: 'As counsel put it, the schedule was never incorporated into the haulage contract.',
          quote:
            'the schedule was never incorporated into the haulage contract',
          evidenceId: marrowgateCaseLaw.evidenceId,
          use: 'reported',
          check: {
            deterministic: 'passed',
            model: null,
            modelCheckStatus: 'not_needed',
          },
        },
        {
          kind: 'quoted',
          claimId: 'turn2-claim-4',
          text: 'The depot notice stated that the schedule was incorporated.',
          quote: 'the schedule was incorporated',
          evidenceId: marrowgateCaseLaw.evidenceId,
          check: {
            deterministic: 'passed',
            model: null,
            modelCheckStatus: 'not_needed',
          },
        },
      ],
    },
    {
      kind: 'search_record',
      corpusScope: 'Matter documents and case law (synthetic)',
      searches: [
        {
          searchId: failedSearchEvidence.evidenceId,
          query: failedSearchEvidence.query,
          scope: failedSearchEvidence.scope,
          hitCount: failedSearchEvidence.hitCount,
          failed: failedSearchEvidence.failed,
        },
        {
          searchId: 'turn2-search-2',
          query: 'notice term incorporation conditions',
          scope: 'case_law',
          hitCount: 3,
          failed: false,
        },
      ],
    },
    {
      kind: 'removed_claims',
      items: [
        {
          text: 'The schedule was automatically incorporated by the framework agreement.',
          reason: 'contradicted',
        },
        {
          text: 'The carrier gave a separate verbal warning about the clause.',
          reason: 'unsupported',
        },
        {
          text: 'The notice term was therefore valid.',
          reason: 'depends_on_removed',
        },
      ],
    },
  ],
  evidence: [foxgloveCaseLaw, marrowgateCaseLaw, failedSearchEvidence],
}

export const streamingTurn: AgentSessionRun = {
  id: 'run-streaming',
  matterId: null,
  goal: 'Can a carrier exclude liability for negligent loading under the Foxglove contract?',
  status: 'running',
  stopReason: null,
  createdAt: '2026-12-24T09:40:00Z',
}

export const streamingDraft =
  'The synthetic judgment in Foxglove Logistics Ltd v Harrowgate HA suggests that clear words are required before a carrier can exclude liability for its own negligence.'

export const failedTurn: AgentSessionRun = {
  id: 'run-failed',
  matterId: null,
  goal: 'Summarise the synthetic authorities on exclusion clauses.',
  status: 'failed',
  stopReason: 'provider_quota_exhausted',
  message: 'Quota exhausted.',
  createdAt: '2026-12-24T08:10:00Z',
}

export const refusedTurn: AgentSessionRun = {
  id: 'run-refused',
  matterId: null,
  goal: 'Send the witness statement to the model provider.',
  status: 'refused',
  stopReason: 'policy_blocked',
  createdAt: '2026-12-24T08:12:00Z',
  refusal: {
    code: 'policy_blocked',
    ruleId: 'matter-text-not-permitted',
    message:
      'Your organisation does not send matter documents to the model provider.',
    missing: {
      kind: 'setting',
      id: 'agent.matterTextToModel',
      label: 'Send matter documents to the model provider',
    },
  },
}

export const cancelledTurn: AgentSessionRun = {
  id: 'run-cancelled',
  matterId: null,
  goal: 'Check the limitation schedule against the depot records.',
  status: 'cancelled',
  stopReason: 'user_cancelled',
  createdAt: '2026-12-24T08:14:00Z',
}

export const verifiedTurnSteps: readonly AgentTraceEvent[] = [
  { event: 'run_started', step: 1 },
  { event: 'step_started', step: 1, kind: 'tool', tool: 'search_law' },
  { event: 'tool_called', step: 1, status: 'ok' },
  { event: 'step_started', step: 2, kind: 'tool', tool: 'read_authority' },
  { event: 'tool_called', step: 2, status: 'ok' },
  { event: 'step_started', step: 3, kind: 'model' },
  { event: 'model_called', step: 3, finish: 'stop' },
]

export const failedCheckTurnSteps: readonly AgentTraceEvent[] = [
  { event: 'step_started', step: 1, kind: 'tool', tool: 'search_law' },
  { event: 'tool_called', step: 1, status: 'error' },
  { event: 'step_started', step: 2, kind: 'tool', tool: 'read_authority' },
  { event: 'tool_called', step: 2, status: 'ok' },
  { event: 'step_started', step: 3, kind: 'model' },
  { event: 'model_called', step: 3, finish: 'stop' },
  { event: 'claim_dropped', step: 4, reason: 'no_evidence' },
  { event: 'claim_dropped', step: 5, reason: 'unread_source' },
]

export const streamingTurnSteps: readonly AgentTraceEvent[] = [
  { event: 'step_started', step: 1, kind: 'tool', tool: 'search_law' },
  { event: 'tool_called', step: 1, status: 'ok' },
  { event: 'step_started', step: 2, kind: 'tool', tool: 'read_authority' },
]

export const legacyCorpusEvidence: AgentCorpusParagraphEvidence = {
  kind: 'corpus_paragraph',
  evidenceId: 'foxglove-2026-114:para:42',
  authorityId: 'foxglove-2026-114',
  title: 'Foxglove Logistics Ltd v Harrowgate HA',
  neutralCitation: '[2026] EWHC 114 (Synthetic)',
  paragraphNumber: 42,
}

export const legacyDocumentEvidence: AgentEvidence = {
  kind: 'document_span',
  evidenceId: 'legacy-doc-span',
  documentId: 'doc-witness',
  versionId: 'v3',
  documentName: 'Witness statement — Fenwick (synthetic).docx',
  start: 128,
  end: 246,
  excerpt:
    'The depot manager confirmed that the crate was sealed before collection.',
}

export const completedLegacyRun: AgentRun = {
  id: 'legacy-completed',
  matterId: 'm-foxglove',
  goal: 'Is a clause excluding liability for negligent loading enforceable?',
  status: 'completed',
  stopReason: 'completed',
  sourcesRead: 2,
  startedAt: '2026-12-23T15:00:00Z',
  finishedAt: '2026-12-23T15:00:14Z',
  createdAt: '2026-12-23T15:00:00Z',
  answer: {
    sentences: [
      {
        text: 'A clause excluding liability for negligent loading must use clear words that cover negligence.',
        evidenceIds: [legacyCorpusEvidence.evidenceId],
      },
      {
        text: 'The depot records show that the crate was sealed before collection.',
        evidenceIds: [legacyDocumentEvidence.evidenceId],
      },
    ],
    evidence: [legacyCorpusEvidence, legacyDocumentEvidence],
    droppedSentenceCount: 1,
  },
}

export const liveLegacyRun: AgentRun = {
  id: 'legacy-live',
  matterId: 'm-foxglove',
  goal: 'Check whether the limitation notice was incorporated into the contract.',
  status: 'running',
  stopReason: null,
  sourcesRead: 1,
  startedAt: '2026-12-24T10:20:00Z',
  finishedAt: null,
  createdAt: '2026-12-24T10:20:00Z',
}

export const failedLegacyRun: AgentRun = {
  id: 'legacy-failed',
  matterId: 'm-foxglove',
  goal: 'Compare the synthetic authorities on notice terms.',
  status: 'failed',
  stopReason: 'weak_evidence',
  message: 'The answer was not supported by its sources.',
  sourcesRead: 1,
  startedAt: '2026-12-22T09:00:00Z',
  finishedAt: '2026-12-22T09:00:09Z',
  createdAt: '2026-12-22T09:00:00Z',
}

export const legacyEarlierRuns: readonly AgentRun[] = [
  completedLegacyRun,
  liveLegacyRun,
  failedLegacyRun,
]

export const legacyCompletedEvents: readonly AgentTraceEvent[] = [
  { event: 'step_started', step: 1, kind: 'tool', tool: 'search_corpus' },
  { event: 'tool_called', step: 1, status: 'ok' },
  { event: 'step_started', step: 2, kind: 'tool', tool: 'get_paragraph' },
  { event: 'tool_called', step: 2, status: 'ok' },
  { event: 'step_started', step: 3, kind: 'model' },
  { event: 'model_called', step: 3, finish: 'stop' },
]

export const legacyLiveEvents: readonly AgentTraceEvent[] = [
  { event: 'step_started', step: 1, kind: 'tool', tool: 'matter_documents' },
  { event: 'tool_called', step: 1, status: 'ok' },
  { event: 'step_started', step: 2, kind: 'tool', tool: 'get_paragraph' },
]

export const legacyFailedEvents: readonly AgentTraceEvent[] = [
  { event: 'step_started', step: 1, kind: 'tool', tool: 'search_corpus' },
  { event: 'tool_called', step: 1, status: 'ok' },
  { event: 'step_started', step: 2, kind: 'tool', tool: 'get_paragraph' },
  { event: 'tool_called', step: 2, status: 'error' },
]

export function agentEvidenceHref(evidence: AgentEvidence): string | undefined {
  if (
    evidence.kind === 'case_law_paragraph' ||
    evidence.kind === 'corpus_paragraph'
  )
    return `#agent-case-${evidence.authorityId}`
  if (evidence.kind === 'legislation_provision')
    return `#agent-legislation-${evidence.authorityId}`
  if (evidence.kind === 'document_span')
    return `#agent-document-${evidence.documentId}`
  return undefined
}

export function agentClaimHref(runId: string, claimId: string): string {
  return `#claim-${runId}-${claimId}`
}
