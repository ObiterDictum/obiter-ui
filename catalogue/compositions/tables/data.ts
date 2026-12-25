import type {
  AuditEventItem,
  ChronologyDocumentOption,
  ChronologyEventItem,
  MatterDocumentRow,
  MatterEntityItem,
  MatterTableRow,
  ModelTraceItem,
  PlaybookRuleItem,
  PlaybookSummary,
  ReviewSpanItem,
  TabularReviewCell,
  TabularReviewMatrix,
  TimeTrailDay,
} from '@obiter/ui/tables'

export const tableMatters: readonly MatterTableRow[] = [
  {
    id: 'matter-foxglove',
    name: 'Foxglove Logistics Ltd',
    clientReference: 'FG-1042',
    jurisdiction: 'England & Wales',
    documentCount: 6,
    openWork: [
      { label: '2 need review', tone: 'warning' },
      { label: '1 redaction decision', tone: 'info' },
    ],
    lastActivity: '2026-12-18T10:15:00Z',
  },
  {
    id: 'matter-harrowgate',
    name: 'Harrowgate Housing Association',
    clientReference: 'HHA-221',
    jurisdiction: 'England & Wales',
    documentCount: 3,
    openWork: [{ label: '1 flagged', tone: 'danger' }],
    lastActivity: '2026-12-17T09:30:00Z',
  },
  {
    id: 'matter-meadowbank',
    name: 'Meadowbank Foods Ltd',
    clientReference: 'MF-088',
    jurisdiction: 'Scotland',
    documentCount: 11,
    openWork: [],
    lastActivity: '2026-12-15T16:45:00Z',
  },
  {
    id: 'matter-trellis',
    name: 'Trellis & Co (Synthetic)',
    clientReference: 'TC-014',
    jurisdiction: 'England & Wales',
    documentCount: null,
    openWork: null,
    lastActivity: '2026-12-11T11:20:00Z',
  },
]

export const tableDocuments: readonly MatterDocumentRow[] = [
  {
    id: 'doc-supply',
    name: 'Synthetic Supply Agreement.docx',
    versionNumber: 4,
    fileType: 'docx',
    updatedAt: '2026-12-18T10:12:00Z',
    verify: [{ label: '2 need review', tone: 'warning' }],
    redact: [{ label: 'Ready for review', tone: 'info' }],
  },
  {
    id: 'doc-lease',
    name: 'Synthetic Lease Schedule.pdf',
    versionNumber: 2,
    fileType: 'pdf',
    updatedAt: '2026-12-17T15:05:00Z',
    verify: [{ label: 'No findings', tone: 'success' }],
    redact: [{ label: 'Finalised', tone: 'success' }],
    redacted: true,
  },
  {
    id: 'doc-witness',
    name: 'Synthetic Witness Statement.docx',
    versionNumber: 1,
    fileType: 'docx',
    updatedAt: '2026-12-16T08:40:00Z',
    verify: [{ label: 'Failed', tone: 'danger' }],
    redact: [{ label: 'Pending', tone: 'neutral' }],
  },
  {
    id: 'doc-draft',
    name: 'Synthetic Board Minutes (draft).docx',
    versionNumber: null,
    updatedAt: '2026-12-14T13:25:00Z',
    verify: [{ label: 'Not run', tone: 'neutral' }],
    redact: [{ label: 'Not run', tone: 'neutral' }],
  },
]

export const tabularMatrices: readonly TabularReviewMatrix[] = [
  {
    id: 'matrix-commercial',
    name: 'Commercial Contracts Review',
    description:
      'Compare governing law, liability caps, termination notice, and renewal terms across supplier agreements.',
    documentCount: 3,
    columns: [
      {
        id: 'col-governing-law',
        key: 'governing_law',
        label: 'Governing law',
        prompt: 'Which jurisdiction governs the agreement and disputes?',
      },
      {
        id: 'col-liability',
        key: 'liability_cap',
        label: 'Liability cap',
        prompt: 'What is the aggregate liability cap and any carve-outs?',
      },
      {
        id: 'col-termination',
        key: 'termination_notice',
        label: 'Termination notice',
        prompt: 'What notice period applies for termination for convenience?',
      },
      {
        id: 'col-renewal',
        key: 'auto_renewal',
        label: 'Auto-renewal',
        prompt: 'Does the agreement auto-renew and what is the opt-out window?',
      },
    ],
  },
  {
    id: 'matrix-leases',
    name: 'Commercial Lease Schedule',
    description:
      'Extract term dates, rent review, break clauses, and alienation terms across property leases.',
    documentCount: 2,
    columns: [
      {
        id: 'col-term',
        key: 'term',
        label: 'Term & break date',
        prompt: 'What is the lease term and any tenant or landlord break date?',
      },
      {
        id: 'col-rent',
        key: 'rent',
        label: 'Annual rent',
        prompt: 'What is the headline annual rent and rent review basis?',
      },
      {
        id: 'col-repair',
        key: 'repair',
        label: 'Repair obligation',
        prompt: 'Is repairing liability full repairing or limited by schedule?',
      },
    ],
  },
]

export const tabularCellsByMatrix: Record<
  string,
  readonly TabularReviewCell[]
> = {
  'matrix-commercial': [
    {
      id: 'cell-1',
      documentId: 'doc-supply',
      documentName: 'Synthetic Supply Agreement.docx',
      columnKey: 'governing_law',
      value: 'England & Wales',
      status: 'answered',
      sourceReference: '§ 18.2',
      sourceExcerpt:
        'This agreement is governed by the laws of England and Wales and the parties submit to the exclusive jurisdiction of its courts.',
    },
    {
      id: 'cell-2',
      documentId: 'doc-supply',
      documentName: 'Synthetic Supply Agreement.docx',
      columnKey: 'liability_cap',
      value: 'Twelve months fees, fraud carve-out',
      status: 'uncertain',
      sourceReference: '§ 12.4',
      sourceExcerpt:
        'Aggregate liability is capped at fees paid in the twelve months before the claim, excluding fraud or wilful misconduct.',
    },
    {
      id: 'cell-3',
      documentId: 'doc-supply',
      documentName: 'Synthetic Supply Agreement.docx',
      columnKey: 'termination_notice',
      value: '90 days',
      status: 'answered',
      sourceReference: '§ 14.1',
      sourceExcerpt:
        'Either party may terminate for convenience on 90 days written notice.',
    },
    {
      id: 'cell-4',
      documentId: 'doc-supply',
      documentName: 'Synthetic Supply Agreement.docx',
      columnKey: 'auto_renewal',
      value: '12 months, 60-day opt-out',
      status: 'answered',
      sourceReference: '§ 3.5',
      sourceExcerpt:
        'The initial term renews for successive periods of twelve months unless either party gives 60 days notice.',
    },
    {
      id: 'cell-5',
      documentId: 'doc-lease',
      documentName: 'Synthetic Lease Schedule.pdf',
      columnKey: 'governing_law',
      value: 'Scotland',
      status: 'answered',
      sourceReference: 'Clause 22',
      sourceExcerpt:
        'This lease is governed by Scots law and the jurisdiction of the Scottish courts.',
    },
    {
      id: 'cell-6',
      documentId: 'doc-lease',
      documentName: 'Synthetic Lease Schedule.pdf',
      columnKey: 'liability_cap',
      value: 'Not stated',
      status: 'not_found',
    },
    {
      id: 'cell-7',
      documentId: 'doc-lease',
      documentName: 'Synthetic Lease Schedule.pdf',
      columnKey: 'termination_notice',
      value: 'Break on 6 months notice',
      status: 'answered',
      sourceReference: 'Clause 9.3',
      sourceExcerpt:
        'The tenant may break the lease on the third anniversary by giving six months prior written notice.',
    },
    {
      id: 'cell-8',
      documentId: 'doc-lease',
      documentName: 'Synthetic Lease Schedule.pdf',
      columnKey: 'auto_renewal',
      value: 'Holding over monthly',
      status: 'answered',
      sourceReference: 'Clause 4.1',
      sourceExcerpt:
        'Any holding over after expiry is monthly and terminable on one month notice.',
    },
    {
      id: 'cell-9',
      documentId: 'doc-witness',
      documentName: 'Synthetic Witness Statement.docx',
      columnKey: 'governing_law',
      value: 'England & Wales',
      status: 'answered',
      sourceReference: 'Page 2',
      sourceExcerpt:
        'The statement is prepared for proceedings in England and Wales.',
    },
    {
      id: 'cell-10',
      documentId: 'doc-witness',
      documentName: 'Synthetic Witness Statement.docx',
      columnKey: 'liability_cap',
      value: 'Not stated',
      status: 'not_found',
    },
    {
      id: 'cell-11',
      documentId: 'doc-witness',
      documentName: 'Synthetic Witness Statement.docx',
      columnKey: 'termination_notice',
      value: 'Not stated',
      status: 'not_found',
    },
    {
      id: 'cell-12',
      documentId: 'doc-witness',
      documentName: 'Synthetic Witness Statement.docx',
      columnKey: 'auto_renewal',
      value: 'Not stated',
      status: 'not_found',
    },
  ],
  'matrix-leases': [
    {
      id: 'lease-1',
      documentId: 'doc-lease',
      documentName: 'Synthetic Lease Schedule.pdf',
      columnKey: 'term',
      value: '10 years from 1 Jan 2026',
      status: 'answered',
      sourceReference: 'Clause 2.1',
      sourceExcerpt:
        'The lease runs for ten years from 1 January 2026 with a tenant break on the fifth anniversary.',
    },
    {
      id: 'lease-2',
      documentId: 'doc-lease',
      documentName: 'Synthetic Lease Schedule.pdf',
      columnKey: 'rent',
      value: '£48,000 yearly, RPI review',
      status: 'answered',
      sourceReference: 'Clause 3.2',
      sourceExcerpt:
        'Annual rent is £48,000 payable quarterly and reviewed annually by reference to RPI.',
    },
    {
      id: 'lease-3',
      documentId: 'doc-lease',
      documentName: 'Synthetic Lease Schedule.pdf',
      columnKey: 'repair',
      value: 'Internal only',
      status: 'uncertain',
      sourceReference: 'Clause 7.1',
      sourceExcerpt:
        'The tenant repairs the internal demised premises, excluding the structure and roof.',
    },
    {
      id: 'lease-4',
      documentId: 'doc-supply',
      documentName: 'Synthetic Supply Agreement.docx',
      columnKey: 'term',
      value: 'Not stated',
      status: 'not_found',
    },
    {
      id: 'lease-5',
      documentId: 'doc-supply',
      documentName: 'Synthetic Supply Agreement.docx',
      columnKey: 'rent',
      value: 'Not stated',
      status: 'not_found',
    },
    {
      id: 'lease-6',
      documentId: 'doc-supply',
      documentName: 'Synthetic Supply Agreement.docx',
      columnKey: 'repair',
      value: 'Not stated',
      status: 'not_found',
    },
  ],
}

export const chronologyDocuments: readonly ChronologyDocumentOption[] = [
  { id: 'doc-supply', name: 'Synthetic Supply Agreement.docx' },
  { id: 'doc-lease', name: 'Synthetic Lease Schedule.pdf' },
  { id: 'doc-witness', name: 'Synthetic Witness Statement.docx' },
]

export const chronologyEvents: readonly ChronologyEventItem[] = [
  {
    id: 'event-1',
    eventDate: '2026-02-14',
    datePrecision: 'exact',
    category: 'filing',
    title: 'Claim form issued in the synthetic Commercial Court matter',
    summary: 'Claim form and particulars filed for the invented dispute.',
    sourceDocumentId: 'doc-witness',
    sourceDocumentName: 'Synthetic Witness Statement.docx',
    sourceExcerpt: 'Proceedings were commenced on 14 February 2026.',
  },
  {
    id: 'event-2',
    eventDate: '2026-04-30',
    datePrecision: 'approximate',
    category: 'deadline',
    title: 'Deadline to serve supporting disclosure',
    summary: 'Approximate deadline recorded in the synthetic case plan.',
    uncertain: true,
    uncertaintyNote: 'Marked uncertain by the lawyer reviewer.',
    sourceDocumentId: 'doc-lease',
    sourceDocumentName: 'Synthetic Lease Schedule.pdf',
    sourceExcerpt: 'Disclosure is expected by the end of April 2026.',
  },
  {
    id: 'event-3',
    eventDate: '2026-06-18',
    datePrecision: 'exact',
    category: 'hearing',
    title: 'Case management hearing listed',
    summary: 'Half-day hearing in a synthetic courtroom listing.',
    sourceDocumentId: 'doc-supply',
    sourceDocumentName: 'Synthetic Supply Agreement.docx',
    sourceExcerpt: 'The hearing is listed for 18 June 2026.',
  },
]

export const chronologyEntities: readonly MatterEntityItem[] = [
  {
    id: 'entity-1',
    name: 'Foxglove Logistics Ltd',
    kind: 'organisation',
    role: 'Claimant',
    notes: 'Invoiced supplier under the synthetic supply agreement.',
    sourceDocumentId: 'doc-supply',
    sourceDocumentName: 'Synthetic Supply Agreement.docx',
    sourceExcerpt: 'Foxglove Logistics Ltd of 10 Example Street, Exampleton.',
  },
  {
    id: 'entity-2',
    name: 'Harriet Example',
    kind: 'person',
    role: 'Operations Director (synthetic)',
    notes: 'Signed the invented witness statement.',
    sourceDocumentId: 'doc-witness',
    sourceDocumentName: 'Synthetic Witness Statement.docx',
    sourceExcerpt: 'I, Harriet Example, am the Operations Director.',
  },
  {
    id: 'entity-3',
    name: 'Northgate Estates (Synthetic)',
    kind: 'organisation',
    role: 'Landlord',
    sourceDocumentId: 'doc-lease',
    sourceDocumentName: 'Synthetic Lease Schedule.pdf',
    sourceExcerpt: 'Northgate Estates (Synthetic) as landlord.',
  },
]

export const auditEvents: readonly AuditEventItem[] = [
  {
    id: 'audit-1',
    action: 'document.version.saved',
    surface: 'web',
    entityType: 'document_version',
    entityId: 'ver-synthetic-104',
    actorName: 'Alex Morgan',
    createdAt: '2026-12-18T10:12:00Z',
    diffSummary: {
      version_number: 4,
      filename: 'Synthetic Supply Agreement.docx',
      review_required: true,
    },
    beforeSha256:
      'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
    afterSha256:
      'b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90a1',
  },
  {
    id: 'audit-2',
    action: 'redaction.run.finalised',
    surface: 'desktop',
    entityType: 'redaction_run',
    entityId: 'run-synthetic-42',
    actorName: 'Priya Shah',
    createdAt: '2026-12-17T15:05:00Z',
    diffSummary: {
      accepted_spans: 4,
      kept_spans: 1,
      title: 'Redacted',
    },
  },
  {
    id: 'audit-3',
    action: 'verification.run.completed',
    surface: 'agent',
    entityType: 'verification_run',
    entityId: 'verify-synthetic-9',
    actorName: 'Synthetic Agent',
    createdAt: '2026-12-16T08:40:00Z',
    diffSummary: {
      flagged_count: 2,
      review_required_count: 1,
      citation_checked: true,
    },
  },
]

export const modelTraces: readonly ModelTraceItem[] = [
  {
    id: 'trace-1',
    moduleId: 'verify',
    operation: 'check_citations',
    routeOwner: 'managed_eu',
    outcome: 'ok',
    provider: 'synthetic-provider',
    model: 'synthetic-verify-model',
    inputDataClass: 'matter_private',
    outputDataClass: 'matter_private',
    inputTokens: 1840,
    outputTokens: 320,
    cachedTokens: 640,
    latencyMs: 840,
    costMicros: 4200,
    pseudonymised: true,
    fallbackUsed: false,
    verificationPassed: true,
    promptSha256:
      '1111111111111111111111111111111111111111111111111111111111111111',
    outputSha256:
      '2222222222222222222222222222222222222222222222222222222222222222',
    evidenceIds: ['ev-1', 'ev-2'],
    pseudonymMapId: 'map-synthetic-01',
    createdAt: '2026-12-16T08:39:00Z',
  },
  {
    id: 'trace-2',
    moduleId: 'redact',
    operation: 'detect_entities',
    routeOwner: 'org_byok',
    outcome: 'refused',
    provider: 'synthetic-provider',
    model: 'synthetic-redact-model',
    inputDataClass: 'matter_private',
    outputDataClass: 'matter_private',
    inputTokens: 920,
    outputTokens: 0,
    cachedTokens: 0,
    latencyMs: 310,
    costMicros: 900,
    pseudonymised: false,
    fallbackUsed: true,
    refusalCode: 'synthetic_policy_boundary',
    promptSha256:
      '3333333333333333333333333333333333333333333333333333333333333333',
    outputSha256: null,
    evidenceIds: [],
    createdAt: '2026-12-17T14:50:00Z',
  },
  {
    id: 'trace-3',
    moduleId: 'agent',
    operation: 'summarise_chronology',
    routeOwner: 'local_ollama',
    outcome: 'ok',
    provider: 'synthetic-local',
    model: 'synthetic-local-8b',
    inputDataClass: 'legislation',
    outputDataClass: 'matter_private',
    inputTokens: 2400,
    outputTokens: 410,
    cachedTokens: 1200,
    latencyMs: 1260,
    costMicros: 0,
    pseudonymised: true,
    fallbackUsed: false,
    verificationPassed: false,
    promptSha256:
      '4444444444444444444444444444444444444444444444444444444444444444',
    outputSha256:
      '5555555555555555555555555555555555555555555555555555555555555555',
    evidenceIds: ['ev-9'],
    pseudonymMapId: 'map-synthetic-02',
    createdAt: '2026-12-18T09:05:00Z',
  },
]

export const timeTrailDays: readonly TimeTrailDay[] = [
  {
    date: '2026-12-18',
    draftNarrative:
      'Reviewed synthetic supply agreement clauses and recorded two open review items.',
    eventCount: 4,
  },
  {
    date: '2026-12-17',
    draftNarrative:
      'Finalised synthetic lease redaction schedule and checked the citation list.',
    eventCount: 3,
  },
]

export const initialPlaybooks: readonly PlaybookSummary[] = [
  {
    id: 'playbook-commercial',
    name: 'Commercial SaaS Review',
    description:
      'Synthetic negotiation positions for supplier agreements reviewed by the firm.',
    jurisdiction: 'England & Wales',
    sourceFilename: 'commercial-saas-guide.example.pdf',
    ruleCount: 4,
  },
  {
    id: 'playbook-leases',
    name: 'Commercial Lease Schedule',
    description:
      'Synthetic lease positions covering term, rent review and alienation.',
    jurisdiction: 'England & Wales',
    sourceFilename: 'lease-negotiation-guide.example.pdf',
    ruleCount: 3,
  },
]

export const initialPlaybookRules: Record<string, readonly PlaybookRuleItem[]> =
  {
    'playbook-commercial': [
      {
        id: 'rule-1',
        clauseArea: 'Limitation of liability',
        severity: 'standard',
        position: 'Cap aggregate liability at 12 months fees.',
        guidance:
          'Look for super-cap carve-outs for confidentiality, data protection and IP infringement.',
        sampleClause:
          'Aggregate liability is capped at fees paid in the twelve months before the claim.',
        sourceReference: '§ 4.2',
      },
      {
        id: 'rule-2',
        clauseArea: 'Limitation of liability',
        severity: 'fallback',
        position: 'Accept a 24-month cap for enterprise tiers.',
        guidance: 'Only accept where the supplier will not agree to 12 months.',
        sourceReference: '§ 4.2 Table 2',
      },
      {
        id: 'rule-3',
        clauseArea: 'Termination for convenience',
        severity: 'unacceptable',
        position: 'No termination right for the customer.',
        guidance:
          'Reject unless there is a clear exit right on 90 days written notice.',
        sourceReference: '§ 7.1',
      },
      {
        id: 'rule-4',
        clauseArea: 'Auto-renewal',
        severity: 'escalation',
        position:
          'Auto-renewal longer than 12 months requires partner sign-off.',
        guidance:
          'Record the escalation owner and notify the matter partner before signing.',
        escalationOwner: 'Commercial Partner (synthetic)',
        sourceReference: '§ 3.4',
      },
    ],
    'playbook-leases': [
      {
        id: 'lease-rule-1',
        clauseArea: 'Rent review',
        severity: 'standard',
        position: 'Upward-only RPI review capped at 4%.',
        guidance: 'Confirm the cap and review frequency.',
        sourceReference: 'Schedule 2',
      },
      {
        id: 'lease-rule-2',
        clauseArea: 'Repair',
        severity: 'fallback',
        position: 'Internal repair only with structure excluded.',
        guidance: 'Check the excluded structure list is clear.',
        sourceReference: 'Clause 7',
      },
      {
        id: 'lease-rule-3',
        clauseArea: 'Alienation',
        severity: 'unacceptable',
        position: 'Absolute prohibition on assignment.',
        guidance: 'Require landlord consent not to be unreasonably withheld.',
        sourceReference: 'Clause 12.3',
      },
    ],
  }

export const reviewCategories = [
  'person_name',
  'address',
  'email',
  'phone',
  'date',
] as const

export const initialReviewSpans: readonly ReviewSpanItem[] = [
  {
    id: 'span-1',
    category: 'person_name',
    text: 'Harriet Example',
    source: 'rampart_deterministic',
    confidence: 'high',
    state: 'pending',
    page: 1,
    decisionLabel: null,
  },
  {
    id: 'span-2',
    category: 'address',
    text: 'Apartment 1A, 1 Example Court, Exampleton ZZ0 0ZZ',
    source: 'rampart_model',
    confidence: 'medium',
    state: 'rejected',
    page: 1,
    decisionLabel: 'Kept visible by Alex Morgan · 18 Dec 2026, 10:05',
  },
  {
    id: 'span-3',
    category: 'email',
    text: 'harriet.example@foxglove.example',
    source: 'rampart_deterministic',
    confidence: 'high',
    state: 'accepted',
    page: 1,
    decisionLabel: 'Redacted by Priya Shah · 18 Dec 2026, 10:08',
  },
  {
    id: 'span-4',
    category: 'phone',
    text: '07700 900 482',
    source: 'uk_supplement',
    confidence: 'high',
    state: 'pending',
    page: 2,
    decisionLabel: null,
  },
  {
    id: 'span-5',
    category: 'date',
    text: '14 February 2026',
    source: 'rampart_model',
    confidence: 'low',
    state: 'pseudonymised',
    page: 2,
    missingFromPage: true,
    decisionLabel: 'Pseudonymised by Alex Morgan · 18 Dec 2026, 10:11',
  },
]
