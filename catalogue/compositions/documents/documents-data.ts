import type {
  CompareDifference,
  CoveredArea,
  Decisions,
  DetectionInfo,
  ExportSummary,
  LegalCheck,
  MatterOption,
  PdfPageGeometry,
  RedactionDocumentModel,
  RedactionSpan,
  RunSummary,
} from '@obiter/ui/documents'

export interface DemoPdfBlock {
  id: string
  x: number
  y: number
  width: number
  height: number
  text: string
  size?: number
  weight?: 'normal' | 'bold'
  muted?: boolean
}

export const demoPdfPages: readonly PdfPageGeometry[] = [
  { index: 0, widthPt: 595.28, heightPt: 841.89 },
  { index: 1, widthPt: 595.28, heightPt: 841.89 },
]

export const demoPdfBlocks: readonly DemoPdfBlock[][] = [
  [
    {
      id: 'p1-header',
      x: 0.1,
      y: 0.07,
      width: 0.8,
      height: 0.03,
      text: 'Foxglove Logistics Ltd · Delivery note FX-2048 · 3 February 2026',
      size: 9,
      muted: true,
    },
    {
      id: 'p1-title',
      x: 0.1,
      y: 0.115,
      width: 0.5,
      height: 0.05,
      text: 'Delivery note',
      size: 20,
      weight: 'bold',
    },
    {
      id: 'p1-label-name',
      x: 0.1,
      y: 0.2,
      width: 0.12,
      height: 0.03,
      text: 'Customer',
      size: 9.5,
      muted: true,
    },
    {
      id: 'span-name',
      x: 0.22,
      y: 0.195,
      width: 0.24,
      height: 0.032,
      text: 'Harriet Example',
      size: 11,
    },
    {
      id: 'p1-label-email',
      x: 0.5,
      y: 0.2,
      width: 0.08,
      height: 0.03,
      text: 'Email',
      size: 9.5,
      muted: true,
    },
    {
      id: 'span-email',
      x: 0.58,
      y: 0.195,
      width: 0.33,
      height: 0.032,
      text: 'harriet.example@foxglove.example',
      size: 10.5,
    },
    {
      id: 'p1-label-phone',
      x: 0.1,
      y: 0.25,
      width: 0.12,
      height: 0.03,
      text: 'Telephone',
      size: 9.5,
      muted: true,
    },
    {
      id: 'span-phone',
      x: 0.22,
      y: 0.245,
      width: 0.19,
      height: 0.032,
      text: '07700 900 482',
      size: 11,
    },
    {
      id: 'p1-label-address',
      x: 0.1,
      y: 0.3,
      width: 0.12,
      height: 0.03,
      text: 'Address',
      size: 9.5,
      muted: true,
    },
    {
      id: 'span-address',
      x: 0.22,
      y: 0.295,
      width: 0.38,
      height: 0.032,
      text: '1 Example Row, Exampleton ZZ1 1ZZ',
      size: 11,
    },
    {
      id: 'p1-label-carrier',
      x: 0.1,
      y: 0.35,
      width: 0.12,
      height: 0.03,
      text: 'Carrier',
      size: 9.5,
      muted: true,
    },
    {
      id: 'span-org',
      x: 0.22,
      y: 0.345,
      width: 0.3,
      height: 0.032,
      text: 'Foxglove Logistics Ltd',
      size: 11,
    },
    {
      id: 'p1-label-date',
      x: 0.1,
      y: 0.4,
      width: 0.12,
      height: 0.03,
      text: 'Delivered',
      size: 9.5,
      muted: true,
    },
    {
      id: 'span-date',
      x: 0.22,
      y: 0.395,
      width: 0.2,
      height: 0.032,
      text: '3 February 2026',
      size: 11,
    },
    {
      id: 'p1-body-1',
      x: 0.1,
      y: 0.49,
      width: 0.78,
      height: 0.03,
      text: 'Please retain this delivery note with the signed proof of delivery.',
      size: 10.5,
    },
    {
      id: 'p1-body-2',
      x: 0.1,
      y: 0.53,
      width: 0.78,
      height: 0.03,
      text: 'Any shortage or damage must be reported within 48 hours of delivery.',
      size: 10.5,
    },
    {
      id: 'p1-body-3',
      x: 0.1,
      y: 0.57,
      width: 0.78,
      height: 0.03,
      text: 'Goods were received in good order unless noted on the proof of delivery.',
      size: 10.5,
    },
    {
      id: 'p1-body-4',
      x: 0.1,
      y: 0.61,
      width: 0.78,
      height: 0.03,
      text: 'This synthetic document is used only to demonstrate redaction review.',
      size: 10.5,
    },
    {
      id: 'p1-signed',
      x: 0.1,
      y: 0.785,
      width: 0.26,
      height: 0.032,
      text: 'Signed: H. Example',
      size: 11,
    },
    {
      id: 'p1-footer',
      x: 0.44,
      y: 0.95,
      width: 0.12,
      height: 0.025,
      text: 'Page 1 of 2',
      size: 8,
      muted: true,
    },
  ],
  [
    {
      id: 'p2-header',
      x: 0.1,
      y: 0.07,
      width: 0.8,
      height: 0.03,
      text: 'Foxglove Logistics Ltd · Delivery note FX-2048 · continued',
      size: 9,
      muted: true,
    },
    {
      id: 'p2-title',
      x: 0.1,
      y: 0.115,
      width: 0.5,
      height: 0.05,
      text: 'Delivery schedule',
      size: 20,
      weight: 'bold',
    },
    {
      id: 'p2-body-1',
      x: 0.1,
      y: 0.22,
      width: 0.78,
      height: 0.03,
      text: 'The following items were checked against the purchase order at the depot.',
      size: 10.5,
    },
    {
      id: 'p2-body-2',
      x: 0.1,
      y: 0.26,
      width: 0.78,
      height: 0.03,
      text: 'Pallet 4 was held back for a quality check and released the next morning.',
      size: 10.5,
    },
    {
      id: 'p2-body-3',
      x: 0.1,
      y: 0.3,
      width: 0.78,
      height: 0.03,
      text: 'The driver confirmed the delivery window with the site supervisor.',
      size: 10.5,
    },
    {
      id: 'p2-label-ref',
      x: 0.1,
      y: 0.35,
      width: 0.12,
      height: 0.03,
      text: 'Reference',
      size: 9.5,
      muted: true,
    },
    {
      id: 'span-ref',
      x: 0.22,
      y: 0.345,
      width: 0.16,
      height: 0.032,
      text: 'FX-2048',
      size: 11,
    },
    {
      id: 'p2-body-4',
      x: 0.1,
      y: 0.42,
      width: 0.78,
      height: 0.03,
      text: 'All quantities agree with the delivery schedule attached to this note.',
      size: 10.5,
    },
    {
      id: 'p2-body-5',
      x: 0.1,
      y: 0.46,
      width: 0.78,
      height: 0.03,
      text: 'No substitutions were made without prior written agreement.',
      size: 10.5,
    },
    {
      id: 'p2-body-6',
      x: 0.1,
      y: 0.5,
      width: 0.78,
      height: 0.03,
      text: 'This page is synthetic and contains no real delivery or personal data.',
      size: 10.5,
    },
    {
      id: 'p2-footer',
      x: 0.44,
      y: 0.95,
      width: 0.12,
      height: 0.025,
      text: 'Page 2 of 2',
      size: 8,
      muted: true,
    },
  ],
]

export const harrietDocument: RedactionDocumentModel = {
  name: 'foxglove-delivery-note.pdf',
  kind: 'pdf',
  pageCount: 2,
  byteLength: 412_000,
  processingNote: 'Processed on this device · nothing is uploaded',
  pages: demoPdfPages,
  sha256: '9f2c4d7a1b8e3f60c5a9d2e7b4f1c8a6d3e0b7f4c1a8d5e2b9f6c3a0d7e4b1c8',
  warnings: ['Pages 1 and 2 have selectable text.'],
}

function rect(
  pageIndex: number,
  id: string,
  category: RedactionSpan['category'],
  text: string,
  extra?: Partial<RedactionSpan>,
): RedactionSpan {
  const block = demoPdfBlocks[pageIndex]?.find((item) => item.id === id)
  if (!block) throw new Error(`Missing demo PDF block: ${id}`)
  const start = demoText.indexOf(text)
  return {
    id,
    start: Math.max(0, start),
    end: Math.max(0, start) + text.length,
    text,
    category,
    source: 'model',
    confidence: 'high',
    rects: [
      {
        pageIndex,
        rect: {
          x: block.x,
          y: block.y,
          width: block.width,
          height: block.height,
        },
      },
    ],
    ...extra,
  }
}

export const demoText = demoPdfBlocks
  .flat()
  .map((block) => block.text)
  .join('\n')

export const harrietSpans: readonly RedactionSpan[] = [
  rect(0, 'span-name', 'person_name', 'Harriet Example', {
    suggestion: 'redact',
    confidence: 'high',
  }),
  rect(0, 'span-email', 'email', 'harriet.example@foxglove.example', {
    suggestion: 'redact',
    confidence: 'high',
  }),
  rect(0, 'span-phone', 'phone', '07700 900 482', {
    suggestion: 'redact',
    confidence: 'medium',
  }),
  rect(0, 'span-address', 'address', '1 Example Row, Exampleton ZZ1 1ZZ', {
    suggestion: 'keep',
    confidence: 'medium',
  }),
  rect(0, 'span-org', 'organisation_name', 'Foxglove Logistics Ltd', {
    suggestion: 'redact',
    confidence: 'high',
  }),
  rect(0, 'span-date', 'date', '3 February 2026', {
    suggestion: 'redact',
    confidence: 'high',
  }),
  rect(1, 'span-ref', 'case_reference', 'FX-2048', {
    suggestion: 'keep',
    confidence: 'high',
  }),
]

export const harrietDecisions: Decisions = {
  'span-email': {
    decision: 'accept',
    decidedBy: 'Alex Morgan',
    decidedAt: '2026-12-21T10:14:00Z',
  },
  'span-address': {
    decision: 'reject',
    decidedBy: 'Alex Morgan',
    decidedAt: '2026-12-21T10:15:00Z',
  },
  'span-org': {
    decision: 'pseudonymise',
    decidedBy: 'Alex Morgan',
    decidedAt: '2026-12-21T10:16:00Z',
  },
  'span-ref': {
    decision: 'reject',
    decidedBy: 'Alex Morgan',
    decidedAt: '2026-12-21T10:17:00Z',
  },
}

export const harrietAreas: readonly CoveredArea[] = [
  {
    id: 'area-signature',
    pageIndex: 0,
    rect: { x: 0.1, y: 0.78, width: 0.26, height: 0.042 },
  },
]

export const harrietDetection: DetectionInfo = {
  status: 'complete',
  mode: 'model+supplement',
  completed: 2,
  total: 2,
  detectorVersion: 'litura-17m · 1.4.0',
  durationMs: 620,
  warnings: [],
}

export const demoRuns: readonly RunSummary[] = [
  {
    id: 'run-1',
    sourceFilename: 'foxglove-delivery-note.pdf',
    sourceMimeType: 'application/pdf',
    matterName: 'Foxglove Logistics Ltd — Supplier claim',
    status: 'reviewing',
    reviewedCount: 4,
    totalSpans: 7,
    createdAt: '2026-12-21T10:02:00Z',
    updatedAt: '2026-12-21T10:18:00Z',
    documentVersion: 2,
  },
  {
    id: 'run-2',
    sourceFilename: 'foxglove-delivery-note.pdf',
    sourceMimeType: 'application/pdf',
    matterName: 'Foxglove Logistics Ltd — Supplier claim',
    status: 'finalized',
    reviewedCount: 7,
    totalSpans: 7,
    createdAt: '2026-12-18T09:30:00Z',
    updatedAt: '2026-12-18T10:05:00Z',
    documentVersion: 1,
    outputFilename: 'foxglove-delivery-note-redacted.pdf',
    outputMode: 'redacted',
  },
  {
    id: 'run-3',
    sourceFilename: 'foxglove-terms.docx',
    sourceMimeType:
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    matterName: 'Foxglove Logistics Ltd — Supplier claim',
    status: 'failed',
    reviewedCount: 0,
    totalSpans: 0,
    createdAt: '2026-12-17T15:10:00Z',
    documentVersion: 1,
    failureReason:
      'Obiter could not read this Word document. It may be damaged or use a layout Obiter cannot read. Try another copy of the file.',
  },
  {
    id: 'run-4',
    sourceFilename: 'depot-inspection-notes.txt',
    sourceMimeType: 'text/plain',
    matterName: null,
    status: 'pending',
    reviewedCount: 0,
    totalSpans: 0,
    createdAt: '2026-12-21T11:00:00Z',
  },
]

export const demoMatters: readonly MatterOption[] = [
  {
    value: 'matter-foxglove',
    label: 'Foxglove Logistics Ltd — Supplier claim',
  },
  { value: 'matter-harbour', label: 'Harbour Bench Ltd — Lease review' },
]

export const demoAudit: ExportSummary = {
  outputFilename: 'foxglove-delivery-note-redacted.pdf',
  outputMimeType: 'application/pdf',
  outputBytes: 412_000,
  outputSha256:
    '5d1e8b3a7c0f4d2e9b6a3c8f1d4e7b0a5c2f9d6e3b8a1c4f7d0e3b6a9c2f5d8e',
  sourceSha256: harrietDocument.sha256 ?? '',
  createdAt: '2026-12-21T14:42:00Z',
  pageCount: 2,
  outputMode: 'redacted',
  securePdf: true,
  detectionMode: 'model+supplement',
  detectionStatus: 'complete',
  detectorVersion: 'litura-17m · 1.4.0',
  policyVersion: 'redaction-policy-2026.4',
  totalSpans: 7,
  confirmedCount: 2,
  keptCount: 2,
  pseudonymisedCount: 1,
  manualSpanCount: 0,
  areaCount: 1,
  lowConfidenceCount: 1,
  durationMs: 620,
  countsByCategory: {
    person_name: 1,
    email: 1,
    phone: 1,
    address: 1,
    organisation_name: 1,
    date: 1,
    case_reference: 1,
  },
}

export const demoVersions = [
  {
    id: 'v1',
    label: 'Version 1',
    time: '18 Dec 2026, 09:30',
    author: 'Alex Morgan',
    detail: 'Initial upload from the matter',
  },
  {
    id: 'v2',
    label: 'Version 2',
    time: '21 Dec 2026, 10:02',
    author: 'Alex Morgan',
    detail: 'Redaction review in progress',
    current: true,
  },
  {
    id: 'v3',
    label: 'Version 3',
    time: '21 Dec 2026, 14:42',
    author: 'Priya Shah',
    detail: 'Returned redacted copy attached',
  },
]

export const demoChecks: readonly LegalCheck[] = [
  {
    id: 'check-parties',
    label: 'Party names match the matter',
    detail: 'Foxglove Logistics Ltd and Harriet Example found in the document.',
    status: 'pass',
  },
  {
    id: 'check-dates',
    label: 'Dates are in chronological order',
    detail: '3 February 2026 appears once and matches the delivery note.',
    status: 'pass',
  },
  {
    id: 'check-redactions',
    label: 'Redaction bars cover the intended text',
    detail:
      'One repeated phrase is kept visible and should be checked before export.',
    status: 'warning',
  },
  {
    id: 'check-authorities',
    label: 'Cited authorities are available',
    detail: 'No external authorities are cited in this document.',
    status: 'pending',
  },
]

export const demoAuthorities = [
  {
    id: 'auth-1',
    citation: 'Supply Agreement 2025, clause 21',
    title: 'Variations must be agreed in writing',
    note: 'Referenced on page 1 · synthetic example',
  },
  {
    id: 'auth-2',
    citation: 'Data Protection Act 2018',
    title: 'Disclosure of personal data',
    note: 'Cited in the covering note · synthetic example',
  },
]

export const demoDifferences: readonly CompareDifference[] = [
  {
    id: 'diff-1',
    kind: 'changed',
    label: 'Delivery contact',
    before: 'Harriet Example · 07700 900 482',
    after: '[REDACTED] · [REDACTED]',
    meta: 'Page 1 · paragraph 1',
  },
  {
    id: 'diff-2',
    kind: 'removed',
    label: 'Email address',
    before: 'harriet.example@foxglove.example',
    after: '[REDACTED]',
    meta: 'Page 1 · paragraph 1',
  },
  {
    id: 'diff-3',
    kind: 'added',
    label: 'Signature block',
    before: 'Signed: H. Example',
    after: 'Covered area',
    meta: 'Page 1 · signature block',
  },
]

export const demoRedlineSegments = [
  {
    id: 'r1',
    text: 'The customer ',
    change: 'same' as const,
  },
  {
    id: 'r2',
    text: 'Harriet Example',
    change: 'removed' as const,
  },
  {
    id: 'r3',
    text: ' was contacted on ',
    change: 'same' as const,
  },
  {
    id: 'r4',
    text: '07700 900 482',
    change: 'removed' as const,
  },
  {
    id: 'r5',
    text: '. The revised delivery window is ',
    change: 'same' as const,
  },
  {
    id: 'r6',
    text: '3 February 2026',
    change: 'added' as const,
  },
  {
    id: 'r7',
    text: '.',
    change: 'same' as const,
  },
]

export const demoComments = [
  {
    id: 'comment-1',
    author: 'Priya Shah',
    initials: 'PS',
    time: '21 Dec 2026, 10:22',
    anchor: 'Page 1 · Customer',
    body: 'Please check whether the customer name should stay visible in the disclosure copy. The order reference is kept.',
    resolved: false,
    active: true,
    replies: [
      {
        id: 'reply-1',
        author: 'Alex Morgan',
        time: '21 Dec 2026, 10:26',
        body: 'Confirmed with the matter lead: redact the customer name and telephone, keep the address.',
      },
    ],
  },
  {
    id: 'comment-2',
    author: 'Alex Morgan',
    initials: 'AM',
    time: '20 Dec 2026, 16:08',
    anchor: 'Page 2 · Reference',
    body: 'The delivery reference is retained because it appears on the invoice already disclosed.',
    resolved: true,
    imported: true,
  },
]

export const demoEmbedDocuments = [
  {
    id: 'doc-1',
    label: 'foxglove-delivery-note.pdf',
    kind: 'pdf' as const,
    pageCount: 2,
    sizeBytes: 412_000,
    derivativeCount: 1,
    hasOriginalAccess: true,
    latestDerivative: {
      id: 'deriv-1',
      version: 1,
      mimeType: 'application/pdf',
      createdAt: '2026-12-18T10:05:00Z',
    },
  },
  {
    id: 'doc-2',
    label: 'depot-inspection-notes.txt',
    kind: 'text' as const,
    pageCount: 1,
    sizeBytes: 6_400,
    derivativeCount: 0,
    hasOriginalAccess: true,
    latestDerivative: null,
  },
  {
    id: 'doc-3',
    label: 'foxglove-delivery-note-redacted.pdf',
    kind: 'pdf' as const,
    pageCount: 2,
    sizeBytes: 398_000,
    derivativeCount: 1,
    hasOriginalAccess: false,
    latestDerivative: {
      id: 'deriv-2',
      version: 1,
      mimeType: 'application/pdf',
      createdAt: '2026-12-18T10:05:00Z',
    },
  },
]
