import type {
  CaseLawDocumentResponse,
  JudgmentParagraph,
  LegalSearchFetchResponse,
  LegalSearchResult,
  LegislationActDocument,
  LegislationProvisionDocument,
  LegislationProvisionWording,
  LegislationSearchResultHit,
  VerificationFindingView,
  VerificationRun,
} from '@obiter/ui/research'

export const syntheticMatter = {
  id: 'm-1042',
  name: 'Foxglove Logistics Ltd',
  reference: 'FG-1042',
}

export const syntheticJudgments: LegalSearchResult[] = [
  {
    id: 'ewhc-kb-2026-114',
    title: 'Foxglove Logistics Ltd v Harrowgate HA',
    neutralCitation: '[2026] EWHC 114 (Synthetic)',
    court: 'ewhc/kb',
    dateDecided: '2026-11-18',
    sourceUrl: 'https://caselaw.example/ewhc/kb/2026/114',
    canonicalUrl: '#search',
    matchReason: 'body_text_match',
    retrievalPath: 'stored_source',
    snippets: [
      {
        paragraphNumber: 7,
        text: 'The Authority owed a single duty of care to keep the service road open during ordinary office hours.',
        matchedTerms: ['duty of care', 'service road'],
        matchReason: 'body_text_match',
      },
    ],
  },
  {
    id: 'ewca-civ-2026-42',
    title: 'Meadowbank Foods Ltd v Calder & Sons',
    neutralCitation: '[2026] EWCA Civ 42 (Synthetic)',
    court: 'ewca/civ',
    dateDecided: '2026-10-02',
    sourceUrl: 'https://example.example/synthetic/meadowbank-foods',
    canonicalUrl: '#search',
    matchReason: 'keyword_match',
    retrievalPath: 'stored_index',
    snippets: [
      {
        paragraphNumber: 12,
        text: 'A duty of care in this synthetic example does not extend to an economic loss that was not reasonably foreseeable.',
        matchedTerms: ['duty of care', 'reasonably foreseeable'],
        matchReason: 'keyword_match',
      },
    ],
  },
  {
    id: 'uksc-2025-19',
    title: 'Trellis & Co v Northgate HA',
    neutralCitation: '[2025] UKSC 19 (Synthetic)',
    court: 'uksc',
    dateDecided: '2025-07-14',
    sourceUrl: 'https://example.example/synthetic/trellis-northgate',
    canonicalUrl: '#search',
    matchReason: 'partial_title_match',
    retrievalPath: 'stored_index',
    snippets: [],
  },
]

export const syntheticActSummary = {
  status: 'in_force' as const,
  enactmentDate: '2026-03-12',
  totalCount: 42,
  withheldCount: 2,
  outline: [
    'Part 1 · Duties of public authorities',
    'Part 2 · Reviews and appeals',
  ],
}

export const syntheticLegislationHits: LegislationSearchResultHit[] = [
  {
    id: 'ukpga/2026/12',
    resultGroup: 'legislation',
    legislationStatus: 'current',
    title: 'Synthetic Public Services Act 2026',
    year: 2026,
    provisionLabel: '2026 c. 12',
    labelPath: '',
    documentIdentity: 'ukpga/2026/12',
    extent: 'E+W+S',
    canonicalUrl: '#search',
    officialUrl: 'https://legislation.example/ukpga/2026/12',
    sourceUrl: 'https://legislation.example/ukpga/2026/12',
    effectsCheckedAt: '2026-11-12T09:00:00Z',
    retrievalPath: 'stored_source',
    act: syntheticActSummary,
  },
  {
    id: 'ukpga/2026/12/section/4',
    resultGroup: 'legislation',
    legislationStatus: 'current',
    title: 'Synthetic Public Services Act 2026',
    year: 2026,
    provisionLabel: 's. 4',
    labelPath: 'section/4',
    documentIdentity: 'ukpga/2026/12',
    extent: 'E+W+S',
    canonicalUrl: '#legislation',
    text: 'A public authority must give written reasons for a decision that affects a person’s eligibility for a synthetic service.',
    officialUrl: 'https://legislation.example/ukpga/2026/12/section/4',
    sourceUrl: 'https://legislation.example/ukpga/2026/12',
    effectsCheckedAt: '2026-11-12T09:00:00Z',
    retrievalPath: 'stored_source',
  },
  {
    id: 'ukpga/2026/12/section/7',
    resultGroup: 'legislation',
    legislationStatus: 'amended_not_held',
    title: 'Synthetic Public Services Act 2026',
    year: 2026,
    provisionLabel: 's. 7',
    labelPath: 'section/7',
    documentIdentity: 'ukpga/2026/12',
    extent: 'E+W+S',
    canonicalUrl: '#legislation-provision',
    text: 'A person may request a review of a decision within 28 days beginning with the day on which notice is given.',
    notice: 'Changes are recorded but not yet applied to the stored wording.',
    officialUrl: 'https://legislation.example/ukpga/2026/12/section/7',
    sourceUrl: 'https://legislation.example/ukpga/2026/12',
    effectsCheckedAt: '2026-11-12T09:00:00Z',
    retrievalPath: 'stored_source',
  },
]

export const syntheticSearchResponse: LegalSearchFetchResponse = {
  hits: syntheticJudgments,
  groups: [
    {
      key: 'legislation',
      label: 'Legislation',
      hits: syntheticLegislationHits,
    },
  ],
  cached: true,
  indexedCount: 1214,
  skippedCount: 0,
  estimatedTotalHits: 8,
  pagination: {
    page: 1,
    limit: 6,
    estimatedTotalHits: 8,
    hasMore: true,
  },
}

export const syntheticRecentSearches = [
  'synthetic duty of care',
  'Synthetic Public Services Act 2026',
]

export const syntheticJudgmentParagraphs: JudgmentParagraph[] = [
  {
    id: 'p-1',
    paragraphNumber: 1,
    level: 1,
    headings: [{ kind: 'opinion', text: 'MR JUSTICE FAIRWEATHER:' }],
    text: 'The Claimant operates a logistics depot on land adjoining a service road maintained by the Defendant authority. This is a synthetic judgment prepared for the Obiter UI catalogue.',
  },
  {
    id: 'p-2',
    paragraphNumber: 2,
    level: 1,
    text: 'The Claimant relies on the reasoning in Meadowbank Foods Ltd v Calder & Sons [2026] EWCA Civ 42 (Synthetic). That authority concerned a different statutory scheme and does not decide the issue before me.',
    citations: [
      {
        offset: 54,
        length: 46,
        type: 'case',
        canonical: '[2026] EWCA Civ 42',
      },
    ],
  },
  {
    id: 'p-3',
    paragraphNumber: 3,
    level: 1,
    style: 'quote',
    text: '“A public authority must give written reasons for a decision that affects a person’s eligibility for a synthetic service.” That duty is imposed by section 4 of the Synthetic Public Services Act 2026.',
    citations: [
      {
        offset: 179,
        length: 64,
        type: 'legislation',
        canonical: '2026 c. 12',
        href: 'https://legislation.example/ukpga/2026/12/section/4',
      },
    ],
    footnotes: [
      {
        marker: '1',
        offset: 179,
        text: 'Synthetic Public Services Act 2026, s. 4. Invented for the catalogue.',
      },
    ],
  },
  {
    id: 'p-4',
    paragraphNumber: 4,
    level: 1,
    text: 'The duty of care asserted by the Claimant must be assessed against the statutory framework. The 2026 Act sets out a review route for decisions about eligibility and does not create a private law duty in respect of the service road.',
  },
  {
    id: 'p-5',
    paragraphNumber: 5,
    level: 1,
    headings: [{ kind: 'opinion', text: 'LADY JUSTICE MEADOWBANK:' }],
    text: 'I agree that the appeal should be dismissed for the reasons given by Fairweather J. The synthetic review scheme provides a complete answer to the claim as pleaded.',
  },
  {
    id: 'p-6',
    paragraphNumber: 6,
    level: 1,
    text: 'For those reasons the appeal is dismissed. No order as to costs is made in this synthetic example.',
  },
]

export const syntheticCaseLawResponse: CaseLawDocumentResponse = {
  document: {
    id: 'ewhc-kb-2026-114',
    title: 'Foxglove Logistics Ltd v Harrowgate HA',
    neutralCitation: '[2026] EWHC 114 (Synthetic)',
    court: 'ewhc/kb',
    dateDecided: '2026-11-18',
    sourceUrl: 'https://caselaw.example/ewhc/kb/2026/114',
    paragraphs: syntheticJudgmentParagraphs,
    cover: {
      lines: [
        { kind: 'term', text: 'IN THE KING’S BENCH DIVISION' },
        { kind: 'citation', text: '[2026] EWHC 114 (Synthetic)' },
        { kind: 'label', text: 'BETWEEN' },
        {
          kind: 'title',
          text: 'Foxglove Logistics Ltd v Harrowgate HA',
          parties: [
            { name: 'FOXGLOVE LOGISTICS LTD', role: 'Claimant' },
            { name: 'HARROWGATE HA', role: 'Defendant' },
          ],
        },
        { kind: 'label', text: 'JUDGMENT' },
        { kind: 'judge', text: 'Before: MR JUSTICE FAIRWEATHER' },
        { kind: 'date', text: 'Date: 18 November 2026' },
        { kind: 'heard', text: 'Heard on 2–3 November 2026' },
        {
          kind: 'text',
          text: 'Synthetic judgment for the Obiter UI catalogue. No real parties, facts or judgment text are used.',
        },
      ],
      counsel: [
        ['Counsel for the Claimant', 'Counsel for the Defendant'],
        ['Rowan Ellis KC', 'Samira Patel'],
      ],
    },
  },
  pages: [
    { page: 1, paragraphNumber: 1, offset: 0 },
    { page: 2, paragraphNumber: 5, offset: 0 },
  ],
  courtParagraphNumbers: true,
  acquiredAt: '2026-11-19T10:30:00Z',
  judges: ['Mr Justice Fairweather', 'Lady Justice Meadowbank'],
  summary: {
    kind: 'press_summary',
    paragraphs: [
      'The Court dismissed the appeal. The synthetic statutory review scheme did not create a private law duty in respect of the service road.',
    ],
    sourceUrl: 'https://caselaw.example/ewhc/kb/2026/114',
  },
}

export const syntheticAct: LegislationActDocument = {
  identity: 'ukpga/2026/12',
  title: 'Synthetic Public Services Act 2026',
  year: 2026,
  number: 12,
  chapter: '2026 c. 12',
  extent: 'E+W+S',
  officialUrl: 'https://legislation.example/ukpga/2026/12',
  sourceUrl: 'https://legislation.example/ukpga/2026/12',
  acquiredAt: '2026-11-12T09:00:00Z',
  effectsCheckedAt: '2026-11-12T09:00:00Z',
  canonicalUrl: '#legislation',
  status: 'in_force',
  enactmentDate: '2026-03-12',
  totalCount: 4,
  withheldCount: 1,
  contents: [
    {
      label: 'Part 1',
      docOrder: 1,
      labelPath: 'part/1',
      extent: 'E+W+S',
      withheld: false,
      kind: 'part',
      heading: 'Duties of public authorities',
      children: [
        {
          label: 's. 4',
          docOrder: 2,
          labelPath: 'section/4',
          extent: 'E+W+S',
          withheld: false,
          kind: 'P1',
          heading: 'Duty to give reasons',
          children: [],
        },
        {
          label: 's. 5',
          docOrder: 3,
          labelPath: 'section/5',
          extent: 'E+W+S',
          withheld: false,
          kind: 'P1',
          heading: 'Records of decisions',
          children: [],
        },
      ],
    },
    {
      label: 'Part 2',
      docOrder: 4,
      labelPath: 'part/2',
      extent: 'E+W+S',
      withheld: false,
      kind: 'part',
      heading: 'Reviews and appeals',
      children: [
        {
          label: 's. 7',
          docOrder: 5,
          labelPath: 'section/7',
          extent: 'E+W+S',
          withheld: true,
          kind: 'P1',
          heading: 'Requests for review',
          children: [],
        },
        {
          label: 's. 9',
          docOrder: 6,
          labelPath: 'section/9',
          extent: 'E+W+S',
          withheld: false,
          repealed: true,
          repealedFrom: '2026-09-01',
          kind: 'P1',
          heading: 'Transitional review panel',
          children: [],
        },
      ],
    },
  ],
}

export const syntheticActProvisions: Record<
  string,
  LegislationProvisionWording | undefined
> = {
  'section/4': {
    legislationStatus: 'current',
    officialUrl: 'https://legislation.example/ukpga/2026/12/section/4',
    canonicalUrl: '#legislation',
    effectsCheckedAt: '2026-11-12T09:00:00Z',
    text: 'A public authority must give written reasons for a decision that affects a person’s eligibility for a synthetic service.',
    subsections: [
      {
        label: 's. 4(1)',
        labelPath: 'section/4/1',
        href: '#legislation',
        legislationStatus: 'current',
        text: 'The reasons must be given within a reasonable time.',
        children: [
          {
            label: 's. 4(1)(a)',
            labelPath: 'section/4/1/a',
            href: '#legislation',
            legislationStatus: 'current',
            text: 'A reasonable time is not more than 28 days in this synthetic example.',
            children: [],
          },
        ],
      },
    ],
  },
  'section/5': {
    legislationStatus: 'current',
    officialUrl: 'https://legislation.example/ukpga/2026/12/section/5',
    canonicalUrl: '#legislation',
    effectsCheckedAt: '2026-11-12T09:00:00Z',
    text: 'A public authority must keep a record of each decision described in section 4.',
  },
  'section/7': {
    legislationStatus: 'amended_not_held',
    officialUrl: 'https://legislation.example/ukpga/2026/12/section/7',
    canonicalUrl: '#legislation-provision',
    effectsCheckedAt: '2026-11-12T09:00:00Z',
    notice:
      'Changes to the review period are recorded but not yet applied to the stored wording.',
    text: 'A person may request a review of a decision within 28 days beginning with the day on which notice is given.',
    subsections: [
      {
        label: 's. 7(1)',
        labelPath: 'section/7/1',
        href: '#legislation-provision',
        legislationStatus: 'current',
        text: 'The request must be made in writing.',
        children: [],
      },
    ],
  },
}

export const syntheticProvision: LegislationProvisionDocument = {
  id: 'ukpga/2026/12/section/7',
  documentIdentity: 'ukpga/2026/12',
  title: 'Synthetic Public Services Act 2026',
  year: 2026,
  provisionLabel: 's. 7',
  labelPath: 'section/7',
  heading: 'Requests for review',
  extent: 'E+W+S',
  legislationStatus: 'amended_not_held',
  text: 'A person may request a review of a decision within 28 days beginning with the day on which notice is given.',
  subsections: [
    {
      label: 's. 7(1)',
      labelPath: 'section/7/1',
      href: '#legislation-provision',
      legislationStatus: 'current',
      text: 'The request must be made in writing.',
      children: [],
    },
    {
      label: 's. 7(2)',
      labelPath: 'section/7/2',
      href: '#legislation-provision',
      legislationStatus: 'amended_not_held',
      versionNote: 'Amendments not yet applied',
      text: 'The review period is 14 days where the authority gives notice electronically.',
      children: [],
    },
  ],
  officialUrl: 'https://legislation.example/ukpga/2026/12/section/7',
  sourceUrl: 'https://legislation.example/ukpga/2026/12',
  acquiredAt: '2026-11-12T09:00:00Z',
  effectsCheckedAt: '2026-11-12T09:00:00Z',
  canonicalUrl: '#legislation-provision',
  notice:
    'Amendments to the review period are recorded on legislation.gov.uk but not yet applied to the stored wording.',
  amendments: {
    items: [
      {
        id: 'a-1',
        effect: 'Amended',
        changedProvision: 's. 7(2)',
        affecting: {
          identity: 'ukpga/2026/14',
          citation: 'Synthetic Public Services (Amendment) Regulations 2026',
          provision: 'reg. 3',
          officialUrl: 'https://legislation.example/ukpga/2026/14',
        },
        inForceDate: '2026-10-01',
        applied: false,
        prospective: false,
      },
      {
        id: 'a-2',
        effect: 'Words inserted',
        changedProvision: 's. 7(1)',
        affecting: {
          identity: 'ukpga/2026/14',
          citation: 'Synthetic Public Services (Amendment) Regulations 2026',
          provision: 'reg. 2',
          officialUrl: 'https://legislation.example/ukpga/2026/14',
        },
        inForceDate: '2026-09-01',
        applied: true,
        prospective: false,
      },
    ],
    truncated: false,
  },
}

const evidenceSource = {
  url: 'https://caselaw.example/ewhc/kb/2026/114',
  canonicalUrl: '#search',
  pinpoint: '[7]',
  anchor: 'para-7',
}

export const syntheticVerificationFindings: VerificationFindingView[] = [
  {
    id: 'finding-quote',
    type: 'quote_fidelity',
    state: 'flagged',
    dismissal: null,
    reviewReason: null,
    severity: 'high',
    confidence: 'high',
    requiresReview: true,
    explanation:
      'The stored judgment says the road must be kept open during ordinary office hours. The draft quotation drops that qualification.',
    excerpt: 'The Authority must keep the service road open at all times.',
    location: { kind: 'text', start: 42, end: 96, page: 1 },
    authorityLabel: '[2026] EWHC 114 (Synthetic) [7]',
    authorityName: 'Foxglove Logistics Ltd v Harrowgate HA',
    evidence: [
      {
        id: 'evidence-quote',
        sourceId: 'ewhc-kb-2026-114',
        label: 'Judgment [7]',
        source: evidenceSource,
      },
    ],
  },
  {
    id: 'finding-citation',
    type: 'citation_resolution',
    state: 'review_required',
    dismissal: null,
    reviewReason: 'citation_unresolved',
    severity: 'medium',
    confidence: 'medium',
    requiresReview: true,
    explanation:
      'The citation could not be resolved to a stored judgment. Check the neutral citation before relying on it.',
    excerpt: '[2026] EWHC 999 (Synthetic)',
    location: { kind: 'text', start: 130, end: 158, page: 1 },
    authorityLabel: '[2026] EWHC 999 (Synthetic)',
    authorityName: null,
    evidence: [],
  },
  {
    id: 'finding-authority',
    type: 'authority_existence',
    state: 'clear',
    dismissal: null,
    reviewReason: null,
    severity: 'low',
    confidence: 'high',
    requiresReview: false,
    explanation:
      'The provision is held in the stored sources. This confirms the source exists, not that it supports the draft.',
    excerpt: 'Synthetic Public Services Act 2026, s. 4',
    location: { kind: 'text', start: 204, end: 244, page: 1 },
    authorityLabel: 's. 4',
    authorityName: 'Synthetic Public Services Act 2026',
    evidence: [
      {
        id: 'evidence-authority',
        sourceId: 'ukpga-2026-12-section-4',
        label: 's. 4',
        source: {
          url: 'https://legislation.example/ukpga/2026/12/section/4',
          canonicalUrl: '#legislation',
          pinpoint: 's. 4',
          anchor: null,
        },
      },
    ],
  },
  {
    id: 'finding-unchecked',
    type: 'quote_fidelity',
    state: 'not_checked',
    dismissal: null,
    reviewReason: 'check_inconclusive',
    severity: null,
    confidence: null,
    requiresReview: true,
    explanation:
      'This quotation was outside the readable range checked in the synthetic run.',
    excerpt: 'A person may request a review within 28 days.',
    location: { kind: 'text', start: 280, end: 324, page: 2 },
    authorityLabel: 's. 7',
    authorityName: 'Synthetic Public Services Act 2026',
    evidence: [],
  },
  {
    id: 'finding-dismissed',
    type: 'citation_resolution',
    state: 'clear',
    dismissal: {
      reason:
        'The paragraph is a direct quotation from the synthetic judgment.',
      dismissedBy: 'user-alex',
      dismissedByName: 'Alex Morgan',
      dismissedByFormerMember: false,
      dismissedAt: '2026-11-20T11:20:00Z',
    },
    reviewReason: null,
    severity: null,
    confidence: 'high',
    requiresReview: false,
    explanation:
      'The citation matches the source it names. The reviewer dismissed this finding with a reason.',
    excerpt: '[2026] EWCA Civ 42 (Synthetic)',
    location: { kind: 'text', start: 340, end: 372, page: 2 },
    authorityLabel: '[2026] EWCA Civ 42 (Synthetic)',
    authorityName: 'Meadowbank Foods Ltd v Calder & Sons',
    evidence: [
      {
        id: 'evidence-citation',
        sourceId: 'ewca-civ-2026-42',
        label: 'Judgment [12]',
        source: {
          url: 'https://example.example/synthetic/meadowbank-foods',
          canonicalUrl: '#search',
          pinpoint: '[12]',
          anchor: null,
        },
      },
    ],
  },
]

export const syntheticVerificationRun: VerificationRun = {
  id: 'run-2026-11-20',
  matterId: syntheticMatter.id,
  documentId: 'doc-statement-of-case',
  documentVersionId: 'version-3',
  status: 'completed',
  failureCode: null,
  createdBy: 'user-alex',
  createdAt: '2026-11-20T09:00:00Z',
  startedAt: '2026-11-20T09:00:04Z',
  completedAt: '2026-11-20T09:02:10Z',
  stale: false,
  summary: {
    findingCount: 5,
    flaggedCount: 1,
    reviewRequiredCount: 1,
    notCheckedCount: 1,
    dismissedCount: 1,
  },
}

export const syntheticEvidencePassages = [
  {
    evidenceId: 'evidence-quote',
    text: 'The Authority must keep the service road open during ordinary office hours.',
  },
  {
    evidenceId: 'evidence-authority',
    text: 'A public authority must give written reasons for a decision that affects a person’s eligibility for a synthetic service.',
  },
  {
    evidenceId: 'evidence-citation',
    text: 'A duty of care in this synthetic example does not extend to an economic loss that was not reasonably foreseeable.',
  },
]
