import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import {
  AddChronologyEventForm,
  AddMatterEntityForm,
  AuditTimeline,
  CompilePlaybookForm,
  ExportManifestBar,
  MatterChronologySection,
  MatterDocumentsTable,
  MatterModelTracesSection,
  MatterProvenanceSection,
  MatterTabularReviewForm,
  MatterTabularReviewSection,
  MatterTimeTrailSection,
  MattersTable,
  MatterTile,
  ModelTraceInspector,
  PlaybookDetailPanel,
  PlaybookList,
  ReviewPanel,
  ReviewSummaryRow,
  buildTabularRows,
  formatDate,
  formatDateTime,
  initialsOf,
  type AuditEventItem,
  type ChronologyEventItem,
  type MatterDocumentRow,
  type MatterEntityItem,
  type MatterTableRow,
  type ModelTraceItem,
  type PlaybookRuleItem,
  type PlaybookSummary,
  type ReviewSpanCounts,
  type ReviewSpanItem,
  type SpanFilter,
  type TabularReviewCell,
  type TabularReviewMatrix,
} from '../react/tables'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const matterRows: readonly MatterTableRow[] = [
  {
    id: 'm2',
    name: 'Harrowgate Housing Association',
    clientReference: 'HHA-221',
    jurisdiction: 'England & Wales',
    documentCount: 3,
    openWork: [{ label: '1 flagged', tone: 'danger' }],
    lastActivity: '2026-12-17T09:30:00Z',
  },
  {
    id: 'm1',
    name: 'Foxglove Logistics Ltd',
    clientReference: 'FG-1042',
    jurisdiction: 'England & Wales',
    documentCount: 6,
    openWork: [],
    lastActivity: '2026-12-18T10:15:00Z',
  },
  {
    id: 'm3',
    name: 'Meadowbank Foods Ltd',
    clientReference: 'MF-088',
    jurisdiction: 'Scotland',
    documentCount: null,
    openWork: null,
    lastActivity: '2026-12-15T16:45:00Z',
  },
]

const documentRows: readonly MatterDocumentRow[] = [
  {
    id: 'd1',
    name: 'Synthetic Supply Agreement.docx',
    versionNumber: 4,
    fileType: 'docx',
    updatedAt: '2026-12-18T10:12:00Z',
    verify: [{ label: '2 need review', tone: 'warning' }],
    redact: [{ label: 'Ready for review', tone: 'info' }],
  },
  {
    id: 'd2',
    name: 'Synthetic Lease Schedule.pdf',
    versionNumber: 2,
    fileType: 'pdf',
    updatedAt: '2026-12-17T15:05:00Z',
    redacted: true,
    verify: [{ label: 'No findings', tone: 'success' }],
    redact: [{ label: 'Finalised', tone: 'success' }],
  },
]

const matrix: TabularReviewMatrix = {
  id: 'matrix-1',
  name: 'Commercial Contracts Review',
  description: 'Synthetic matrix description.',
  documentCount: 2,
  columns: [
    {
      id: 'c1',
      key: 'law',
      label: 'Governing law',
      prompt: 'Which law governs?',
    },
    {
      id: 'c2',
      key: 'cap',
      label: 'Liability cap',
      prompt: 'What is the cap?',
    },
  ],
}

const matrixCells: readonly TabularReviewCell[] = [
  {
    id: 'cell-1',
    documentId: 'doc-1',
    documentName: 'Synthetic Agreement.docx',
    columnKey: 'law',
    value: 'England & Wales',
    status: 'answered',
    sourceReference: '§ 18.2',
    sourceExcerpt:
      'This synthetic agreement is governed by the laws of England and Wales and the parties submit to the exclusive jurisdiction of its courts.',
  },
  {
    id: 'cell-2',
    documentId: 'doc-1',
    documentName: 'Synthetic Agreement.docx',
    columnKey: 'cap',
    value: 'Twelve months fees',
    status: 'uncertain',
    sourceReference: '§ 12.4',
    sourceExcerpt: 'Aggregate liability is capped at twelve months fees.',
  },
  {
    id: 'cell-3',
    documentId: 'doc-2',
    documentName: 'Synthetic Lease.pdf',
    columnKey: 'law',
    value: 'Scotland',
    status: 'answered',
    sourceReference: 'Clause 22',
  },
]

const eventItems: readonly ChronologyEventItem[] = [
  {
    id: 'e1',
    eventDate: '2026-02-14',
    datePrecision: 'exact',
    category: 'filing',
    title: 'Claim form issued',
    summary: 'Synthetic summary.',
    sourceDocumentId: 'doc-1',
    sourceDocumentName: 'Synthetic Agreement.docx',
    sourceExcerpt: 'Proceedings were commenced on 14 February 2026.',
  },
  {
    id: 'e2',
    eventDate: '2026-04-30',
    datePrecision: 'approximate',
    category: 'deadline',
    title: 'Disclosure deadline',
    uncertain: true,
    uncertaintyNote: 'Marked uncertain by reviewer.',
  },
]

const entityItems: readonly MatterEntityItem[] = [
  {
    id: 'p1',
    name: 'Harriet Example',
    kind: 'person',
    role: 'Operations Director',
    notes: 'Signed the synthetic statement.',
    sourceDocumentId: 'doc-1',
    sourceDocumentName: 'Synthetic Agreement.docx',
  },
]

const auditItems: readonly AuditEventItem[] = [
  {
    id: 'a1',
    action: 'document.version.saved',
    surface: 'web',
    entityType: 'document_version',
    entityId: 'ver-1',
    actorName: 'Alex Morgan',
    createdAt: '2026-12-18T10:12:00Z',
    diffSummary: {
      version_number: 4,
      review_required: true,
    },
    beforeSha256:
      '1111111111111111111111111111111111111111111111111111111111111111',
    afterSha256:
      '2222222222222222222222222222222222222222222222222222222222222222',
  },
  {
    id: 'a2',
    action: 'redaction.run.finalised',
    surface: 'desktop',
    entityType: 'redaction_run',
    entityId: 'run-2',
    actorName: 'Priya Shah',
    createdAt: '2026-12-17T15:05:00Z',
    diffSummary: { title: 'Redacted' },
  },
]

const traceItems: readonly ModelTraceItem[] = [
  {
    id: 't1',
    moduleId: 'verify',
    operation: 'check_citations',
    routeOwner: 'managed_eu',
    outcome: 'ok',
    provider: 'synthetic-provider',
    model: 'synthetic-model',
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
      'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    outputSha256:
      'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
    evidenceIds: ['ev-1'],
    pseudonymMapId: 'map-1',
    createdAt: '2026-12-16T08:39:00Z',
  },
  {
    id: 't2',
    moduleId: 'redact',
    operation: 'detect_entities',
    routeOwner: 'org_byok',
    outcome: 'refused',
    provider: 'synthetic-provider',
    model: 'synthetic-redact',
    inputDataClass: 'matter_private',
    outputDataClass: 'matter_private',
    inputTokens: 920,
    outputTokens: 0,
    cachedTokens: 0,
    latencyMs: 310,
    costMicros: 900,
    pseudonymised: false,
    fallbackUsed: true,
    refusalCode: 'synthetic_policy',
    promptSha256:
      'cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc',
    outputSha256: null,
    evidenceIds: [],
    createdAt: '2026-12-17T14:50:00Z',
  },
]

const playbooks: readonly PlaybookSummary[] = [
  {
    id: 'pb1',
    name: 'Commercial SaaS Review',
    description: 'Synthetic playbook.',
    jurisdiction: 'England & Wales',
    sourceFilename: 'guide.example.pdf',
    ruleCount: 2,
  },
  {
    id: 'pb2',
    name: 'Lease Schedule',
    ruleCount: 1,
  },
]

const playbookRules: readonly PlaybookRuleItem[] = [
  {
    id: 'r1',
    clauseArea: 'Liability cap',
    severity: 'standard',
    position: 'Cap at 12 months fees.',
    guidance: 'Check carve-outs.',
    sampleClause: 'Aggregate liability is capped.',
    sourceReference: '§ 4.2',
  },
  {
    id: 'r2',
    clauseArea: 'Termination',
    severity: 'unacceptable',
    position: 'No termination right.',
    escalationOwner: 'Partner (synthetic)',
    sourceReference: '§ 7.1',
  },
]

const reviewSpans: readonly ReviewSpanItem[] = [
  {
    id: 's1',
    category: 'person_name',
    text: 'Harriet Example',
    source: 'rampart_deterministic',
    confidence: 'high',
    state: 'pending',
    page: 1,
  },
  {
    id: 's2',
    category: 'address',
    text: 'Apartment 1A, 1 Example Court',
    source: 'rampart_model',
    confidence: 'medium',
    state: 'rejected',
    page: 1,
    decisionLabel: 'Kept visible by Alex Morgan',
  },
  {
    id: 's3',
    category: 'email',
    text: 'harriet.example@foxglove.example',
    source: 'rampart_deterministic',
    confidence: 'high',
    state: 'accepted',
    page: 2,
    missingFromPage: true,
  },
]

const reviewCounts: ReviewSpanCounts = {
  accepted: 1,
  rejected: 1,
  pseudonymised: 0,
  pending: 1,
}

describe('table helpers and matters table', () => {
  it('formats synthetic dates and initials', () => {
    expect(initialsOf('Foxglove Logistics Ltd')).toBe('FL')
    expect(initialsOf('  ')).toBe('?')
    expect(formatDate('not-a-date')).toBe('not-a-date')
    expect(formatDateTime('2026-12-18T10:15:00Z')).toContain('2026')
    render(<MatterTile name="Foxglove Logistics Ltd" />)
    expect(screen.getByText('FL')).toBeTruthy()
  })

  it('sorts matters, selects with a live announcement and handles loading and empty states', () => {
    const onSelect = vi.fn()
    const onOpenMatter = vi.fn()
    const { rerender } = render(
      <MattersTable
        rows={matterRows}
        selectedId="m1"
        onSelect={onSelect}
        onOpenMatter={onOpenMatter}
      />,
    )
    const table = screen.getByRole('table', { name: 'Matters' })
    expect(table.querySelectorAll('th[scope="col"]').length).toBeGreaterThan(3)
    expect(
      screen
        .getByRole('columnheader', { name: /Sort matters by name/ })
        .getAttribute('aria-sort'),
    ).toBe('none')

    fireEvent.click(
      screen.getByRole('button', { name: /Sort matters by name/ }),
    )
    expect(
      screen
        .getByRole('columnheader', { name: /Sort matters by name/ })
        .getAttribute('aria-sort'),
    ).toBe('ascending')
    let rows = screen.getAllByRole('row').slice(1)
    expect(rows[0]?.textContent).toContain('Foxglove Logistics Ltd')

    fireEvent.click(
      screen.getByRole('button', { name: /Sort matters by name/ }),
    )
    expect(
      screen
        .getByRole('columnheader', { name: /Sort matters by name/ })
        .getAttribute('aria-sort'),
    ).toBe('descending')
    rows = screen.getAllByRole('row').slice(1)
    expect(rows[0]?.textContent).toContain('Meadowbank Foods Ltd')

    fireEvent.click(
      screen.getByRole('button', { name: /Sort matters by name/ }),
    )
    expect(
      screen
        .getByRole('columnheader', { name: /Sort matters by name/ })
        .getAttribute('aria-sort'),
    ).toBe('none')

    fireEvent.click(
      screen.getByRole('button', { name: 'Foxglove Logistics Ltd' }),
    )
    expect(onSelect).toHaveBeenCalledWith('m1')
    expect(screen.getByRole('status').textContent).toContain(
      'Selected Foxglove Logistics Ltd',
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Open Foxglove Logistics Ltd' }),
    )
    expect(onOpenMatter).toHaveBeenCalledWith('m1')
    expect(screen.getByText('No open work')).toBeTruthy()
    expect(screen.getByText('Reading open work…')).toBeTruthy()

    rerender(<MattersTable rows={matterRows} loading />)
    expect(screen.getByRole('table').getAttribute('aria-busy')).toBe('true')
    expect(screen.getAllByRole('row').length).toBeGreaterThan(1)

    rerender(<MattersTable rows={[]} />)
    expect(screen.getByText('No matters yet')).toBeTruthy()
  })

  it('shows open work fallbacks, selection against rows and controlled sort', () => {
    const onSortChange = vi.fn()
    render(
      <MattersTable
        rows={matterRows}
        openWorkUnavailable
        sort={{ column: 'documents', direction: 'ascending' }}
        onSortChange={onSortChange}
      />,
    )
    expect(screen.getAllByText('Unavailable').length).toBe(3)
    expect(
      screen
        .getByRole('columnheader', {
          name: /Sort matters by document count/,
        })
        .getAttribute('aria-sort'),
    ).toBe('ascending')
    fireEvent.click(
      screen.getByRole('button', {
        name: /Sort matters by document count/,
      }),
    )
    expect(onSortChange).toHaveBeenCalledWith({
      column: 'documents',
      direction: 'descending',
    })
  })
})

describe('matter documents table', () => {
  it('renders statuses, opens documents and Verify, and renders error and empty states', () => {
    const onOpenDocument = vi.fn()
    const onOpenVerify = vi.fn()
    const { rerender } = render(
      <MatterDocumentsTable
        documents={documentRows}
        onOpenDocument={onOpenDocument}
        onOpenVerify={onOpenVerify}
      />,
    )
    expect(
      screen.getByRole('region', { name: 'Matter documents' }),
    ).toBeTruthy()
    expect(screen.getByText('Redacted copy')).toBeTruthy()
    fireEvent.click(
      screen.getAllByRole('button', {
        name: 'Synthetic Supply Agreement.docx',
      })[0]!,
    )
    expect(onOpenDocument).toHaveBeenCalledWith(documentRows[0])
    fireEvent.click(
      screen.getByRole('button', {
        name: /Open Verify for Synthetic Supply Agreement.docx/,
      }),
    )
    expect(onOpenVerify).toHaveBeenCalledWith(documentRows[0])

    rerender(<MatterDocumentsTable documents={documentRows} loading />)
    expect(screen.getByText('Matter documents')).toBeTruthy()
    expect(
      screen
        .getByRole('table', { name: 'Matter documents' })
        .closest('[aria-busy="true"]'),
    ).toBeTruthy()

    rerender(
      <MatterDocumentsTable documents={documentRows} error="Could not load" />,
    )
    expect(screen.getByRole('alert').textContent).toBe('Could not load')

    rerender(
      <MatterDocumentsTable
        documents={[]}
        emptyTitle="No documents yet"
        emptyBody="Upload a synthetic document."
      />,
    )
    expect(screen.getByText('No documents yet')).toBeTruthy()
  })
})

describe('tabular review form and matrix grid', () => {
  it('applies presets, manages columns and submits a draft', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<MatterTabularReviewForm onSubmit={onSubmit} onCancel={() => {}} />)
    const name = screen.getByLabelText('Matrix name') as HTMLInputElement
    expect(name.value).toBe('Commercial Contracts Review')
    fireEvent.click(screen.getByRole('button', { name: 'Leases' }))
    expect(name.value).toBe('Commercial Lease Schedule')
    expect(screen.getByText('Extraction columns (4/12)')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Add column' }))
    expect(screen.getByText('Extraction columns (5/12)')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Remove column 5' }))
    expect(screen.getByText('Extraction columns (4/12)')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Create matrix' }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    const submitted = onSubmit.mock.calls[0]?.[0]
    expect(submitted.name).toBe('Commercial Lease Schedule')
    expect(submitted.columns).toHaveLength(4)
  })

  it('reports asynchronous submission errors', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Matrix failed'))
    render(<MatterTabularReviewForm onSubmit={onSubmit} />)
    fireEvent.click(screen.getByRole('button', { name: 'Create matrix' }))
    expect((await screen.findByRole('alert')).textContent).toContain(
      'Matrix failed',
    )
  })

  it('renders matrix rows, scopes, expandable excerpts and matrix callbacks', () => {
    const onSelect = vi.fn()
    const onOpenSource = vi.fn()
    const onNewMatrix = vi.fn()
    const onDeleteMatrix = vi.fn()
    const onRunExtraction = vi.fn()
    const onExportCsv = vi.fn()
    render(
      <MatterTabularReviewSection
        matrices={[
          matrix,
          {
            ...matrix,
            id: 'matrix-2',
            name: 'Lease Schedule',
            documentCount: 1,
            columns: [matrix.columns[0]!],
          },
        ]}
        activeMatrixId="matrix-1"
        cells={matrixCells}
        creating
        createForm={<form aria-label="Create review matrix">Form body</form>}
        onSelectMatrix={onSelect}
        onNewMatrix={onNewMatrix}
        onDeleteMatrix={onDeleteMatrix}
        onRunExtraction={onRunExtraction}
        onExportCsv={onExportCsv}
        onOpenSource={onOpenSource}
      />,
    )
    expect(buildTabularRows(matrixCells)).toHaveLength(2)
    expect(screen.getByText('Form body')).toBeTruthy()
    expect(
      screen.getByRole('columnheader', { name: /Governing law/ }),
    ).toBeTruthy()
    expect(
      screen.getByRole('rowheader', { name: /Synthetic Agreement/ }),
    ).toBeTruthy()
    expect(screen.getByText('Uncertain')).toBeTruthy()
    const expand = screen.getByRole('button', { name: 'Expand excerpt' })
    expect(expand.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(expand)
    expect(expand.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('button', { name: 'Show less' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '§ 18.2' }))
    expect(onOpenSource).toHaveBeenCalledWith(matrixCells[0])
    fireEvent.click(screen.getByRole('button', { name: /^Lease Schedule/ }))
    expect(onSelect).toHaveBeenCalledWith('matrix-2')
    fireEvent.click(screen.getByRole('button', { name: 'New matrix' }))
    expect(onNewMatrix).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Run extraction' }))
    expect(onRunExtraction).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))
    expect(onExportCsv).toHaveBeenCalled()
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Delete Commercial Contracts Review',
      }),
    )
    expect(onDeleteMatrix).toHaveBeenCalledWith('matrix-1')
  })

  it('renders matrix loading, unavailable, error and empty states', () => {
    const { rerender } = render(
      <MatterTabularReviewSection matrices={[]} loading />,
    )
    expect(screen.getByText('Matrix review')).toBeTruthy()
    rerender(<MatterTabularReviewSection matrices={[]} unavailable />)
    expect(
      screen.getByText('Matrix review is not enabled on this server yet'),
    ).toBeTruthy()
    rerender(
      <MatterTabularReviewSection matrices={[]} error="Matrix load failed" />,
    )
    expect(screen.getByRole('alert').textContent).toBe('Matrix load failed')
    rerender(<MatterTabularReviewSection matrices={[]} />)
    expect(screen.getByText('No review matrices yet')).toBeTruthy()
    rerender(
      <MatterTabularReviewSection
        matrices={[matrix]}
        activeMatrixId="matrix-1"
        cells={[]}
      />,
    )
    expect(screen.getByText('No extracted rows yet')).toBeTruthy()
  })
})

describe('chronology forms and section', () => {
  it('submits chronology events and entities', async () => {
    const onSubmitEvent = vi.fn().mockResolvedValue(undefined)
    const onSubmitEntity = vi.fn().mockResolvedValue(undefined)
    const { unmount } = render(
      <AddChronologyEventForm
        documents={[{ id: 'doc-1', name: 'Synthetic Agreement.docx' }]}
        onSubmit={onSubmitEvent}
      />,
    )
    const saveEvent = screen.getByRole('button', { name: 'Save event' })
    expect(saveEvent.hasAttribute('disabled')).toBe(true)
    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: '2026-05-01' },
    })
    fireEvent.change(screen.getByLabelText('Title'), {
      target: { value: 'Synthetic deadline' },
    })
    fireEvent.change(screen.getByLabelText('Summary (optional)'), {
      target: { value: 'Synthetic summary.' },
    })
    fireEvent.click(saveEvent)
    await waitFor(() => expect(onSubmitEvent).toHaveBeenCalledTimes(1))
    expect(onSubmitEvent.mock.calls[0]?.[0]).toMatchObject({
      eventDate: '2026-05-01',
      category: 'event',
      title: 'Synthetic deadline',
      summary: 'Synthetic summary.',
    })
    unmount()

    render(
      <AddMatterEntityForm
        documents={[{ id: 'doc-1', name: 'Synthetic Agreement.docx' }]}
        onSubmit={onSubmitEntity}
      />,
    )
    fireEvent.change(screen.getByLabelText('Name'), {
      target: { value: 'Harriet Example' },
    })
    fireEvent.change(screen.getByLabelText('Role in matter'), {
      target: { value: 'Commercial Director' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save party' }))
    await waitFor(() => expect(onSubmitEntity).toHaveBeenCalledTimes(1))
    expect(onSubmitEntity.mock.calls[0]?.[0]).toMatchObject({
      name: 'Harriet Example',
      kind: 'person',
      role: 'Commercial Director',
    })
  })

  it('shows form errors when submission fails', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Save failed'))
    render(<AddMatterEntityForm documents={[]} onSubmit={onSubmit} />)
    fireEvent.change(screen.getByLabelText('Name'), {
      target: { value: 'Harriet Example' },
    })
    fireEvent.change(screen.getByLabelText('Role in matter'), {
      target: { value: 'Director' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save party' }))
    expect((await screen.findByRole('alert')).textContent).toBe('Save failed')
  })

  it('switches chronology tabs, adds forms and deletes entries', async () => {
    const onCreateEvent = vi.fn().mockResolvedValue(undefined)
    const onCreateEntity = vi.fn().mockResolvedValue(undefined)
    const onDeleteEvent = vi.fn()
    const onDeleteEntity = vi.fn()
    const onExtract = vi.fn()
    render(
      <MatterChronologySection
        events={eventItems}
        entities={entityItems}
        documents={[{ id: 'doc-1', name: 'Synthetic Agreement.docx' }]}
        onCreateEvent={onCreateEvent}
        onCreateEntity={onCreateEntity}
        onDeleteEvent={onDeleteEvent}
        onDeleteEntity={onDeleteEntity}
        onExtract={onExtract}
      />,
    )
    expect(screen.getByText('Claim form issued')).toBeTruthy()
    expect(screen.getByText('Uncertain')).toBeTruthy()
    fireEvent.click(
      screen.getByRole('button', { name: 'Extract from documents' }),
    )
    expect(onExtract).toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Add date' }))
    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: '2026-06-01' },
    })
    fireEvent.change(screen.getByLabelText('Title'), {
      target: { value: 'Added synthetic date' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save event' }))
    await waitFor(() => expect(onCreateEvent).toHaveBeenCalledTimes(1))
    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Claim form issued' }),
    )
    expect(onDeleteEvent).toHaveBeenCalledWith('e1')

    fireEvent.click(screen.getByRole('tab', { name: /Dramatis personae/ }))
    expect(screen.getByText('Harriet Example')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Add party' }))
    fireEvent.change(screen.getByLabelText('Name'), {
      target: { value: 'Added Synthetic Party' },
    })
    fireEvent.change(screen.getByLabelText('Role in matter'), {
      target: { value: 'Witness' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save party' }))
    await waitFor(() => expect(onCreateEntity).toHaveBeenCalledTimes(1))
    fireEvent.click(
      screen.getByRole('button', { name: 'Remove Harriet Example' }),
    )
    expect(onDeleteEntity).toHaveBeenCalledWith('p1')
  })

  it('renders chronology loading, unavailable and error states', () => {
    const { rerender } = render(<MatterChronologySection loading />)
    expect(screen.getByText('Chronology & parties')).toBeTruthy()
    rerender(<MatterChronologySection unavailable />)
    expect(
      screen.getByText('Chronology is not enabled on this server yet'),
    ).toBeTruthy()
    rerender(<MatterChronologySection error="Chronology failed" />)
    expect(screen.getByRole('alert').textContent).toBe('Chronology failed')
  })
})

describe('audit timeline and provenance', () => {
  it('renders audit events with diffs, hashes and signed manifest export', async () => {
    render(
      <AuditTimeline
        events={auditItems}
        onExportManifest={() =>
          Promise.resolve({
            state: 'signed' as const,
            keyId: 'synthetic-key',
            entryCount: 2,
          })
        }
      />,
    )
    expect(screen.getByRole('list', { name: 'Audit timeline' })).toBeTruthy()
    expect(screen.getByText('Document · version · saved')).toBeTruthy()
    expect(screen.getByText('Private item (access removed)')).toBeTruthy()
    const hash = screen.getByTitle(/SHA-256: 11111111/)
    expect(hash.textContent).toContain('11111111')
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Export tamper-evident manifest',
      }),
    )
    expect(
      await screen.findByText('Ed25519 signed · synthetic-key'),
    ).toBeTruthy()
    expect(screen.getByText('2 entries')).toBeTruthy()
  })

  it('handles export manifest errors and empty provenance', async () => {
    const { rerender } = render(
      <ExportManifestBar
        onExport={() => Promise.reject(new Error('Manifest unavailable'))}
      />,
    )
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Export tamper-evident manifest',
      }),
    )
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Manifest unavailable',
    )

    rerender(
      <MatterProvenanceSection
        events={[]}
        onExportManifest={() =>
          Promise.resolve({
            state: 'unsigned' as const,
            entryCount: 0,
          })
        }
      />,
    )
    expect(screen.getByText('No provenance events recorded yet')).toBeTruthy()
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Export tamper-evident manifest',
      }),
    )
    expect(
      await screen.findByText('Unsigned manifest (no Ed25519 signature)'),
    ).toBeTruthy()
  })

  it('renders provenance loading, error and timeline states', () => {
    const { rerender } = render(<MatterProvenanceSection events={[]} loading />)
    expect(screen.getByText('Provenance')).toBeTruthy()
    rerender(<MatterProvenanceSection events={[]} error="Audit failed" />)
    expect(screen.getByRole('alert').textContent).toBe('Audit failed')
    rerender(<MatterProvenanceSection events={auditItems} />)
    expect(screen.getByRole('list', { name: 'Audit timeline' })).toBeTruthy()
  })
})

describe('model traces and time trail', () => {
  it('renders trace metadata and signed certificate export', async () => {
    render(
      <ModelTraceInspector
        traces={traceItems}
        onExportCertificate={() =>
          Promise.resolve({
            state: 'signed' as const,
            keyId: 'cert-key',
            traceCount: 2,
          })
        }
      />,
    )
    expect(screen.getByText('check citations')).toBeTruthy()
    expect(
      screen.getAllByText('synthetic-provider/synthetic-model').length,
    ).toBe(1)
    expect(screen.getByText(/35% cached/)).toBeTruthy()
    expect(screen.getByText('Refusal: synthetic_policy')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Export certificate' }))
    expect(
      await screen.findByText(/Exported Ed25519-signed certificate covering 2/),
    ).toBeTruthy()
  })

  it('renders model traces disclosure states', () => {
    const { rerender } = render(
      <MatterModelTracesSection traces={traceItems} defaultOpen />,
    )
    expect(screen.getByText('AI model traces')).toBeTruthy()
    expect(screen.getByText('2 calls')).toBeTruthy()
    expect(screen.getByText('check citations')).toBeTruthy()
    rerender(<MatterModelTracesSection loading />)
    expect(screen.queryByText('check citations')).toBeNull()
    rerender(<MatterModelTracesSection unavailable />)
    expect(
      screen.getByText('Model trace ledger is not available yet'),
    ).toBeTruthy()
    rerender(<MatterModelTracesSection error="Trace error" />)
    expect(screen.getByRole('alert').textContent).toBe('Trace error')
  })

  it('edits, copies and exports time-trail narratives', async () => {
    const onExportCsv = vi.fn()
    const onCopy = vi.fn().mockResolvedValue(undefined)
    render(
      <MatterTimeTrailSection
        days={[
          {
            date: '2026-12-18',
            draftNarrative: 'Reviewed synthetic documents.',
            eventCount: 4,
          },
        ]}
        onExportCsv={onExportCsv}
        onCopy={onCopy}
      />,
    )
    const narrative = screen.getByLabelText(
      'Draft narrative for 2026-12-18',
    ) as HTMLTextAreaElement
    fireEvent.change(narrative, {
      target: { value: 'Edited synthetic narrative.' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }))
    expect(await screen.findByText('Copied')).toBeTruthy()
    expect(onCopy).toHaveBeenCalledWith({
      date: '2026-12-18',
      narrative: 'Edited synthetic narrative.',
      text: '2026-12-18 — Edited synthetic narrative.',
    })
    fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))
    expect(onExportCsv).toHaveBeenCalledWith([
      {
        date: '2026-12-18',
        narrative: 'Edited synthetic narrative.',
        eventCount: 4,
      },
    ])
  })

  it('renders time-trail loading, unavailable, error and empty states', () => {
    const { rerender } = render(<MatterTimeTrailSection loading />)
    expect(screen.getByText('Passive time trail')).toBeTruthy()
    rerender(<MatterTimeTrailSection unavailable />)
    expect(
      screen.getByText('Passive time trail is not enabled on this server yet'),
    ).toBeTruthy()
    rerender(<MatterTimeTrailSection error="Trail failed" />)
    expect(screen.getByRole('alert').textContent).toBe('Trail failed')
    rerender(<MatterTimeTrailSection days={[]} />)
    expect(
      screen.getByText('No logged activity on this matter yet'),
    ).toBeTruthy()
  })
})

describe('playbooks', () => {
  it('validates and submits a compiled playbook draft', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<CompilePlaybookForm onSubmit={onSubmit} />)
    fireEvent.click(screen.getByRole('button', { name: 'Compile playbook' }))
    expect((await screen.findByRole('alert')).textContent).toContain(
      'Provide a playbook name',
    )
    fireEvent.change(screen.getByLabelText('Playbook name'), {
      target: { value: 'Synthetic Guide' },
    })
    fireEvent.change(screen.getByLabelText('Source filename'), {
      target: { value: 'synthetic-guide.example.pdf' },
    })
    fireEvent.change(screen.getByLabelText(/Guide text/), {
      target: {
        value:
          '§ 4.2 Limitation of liability | Standard: cap at 12 months fees.',
      },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Compile playbook' }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      name: 'Synthetic Guide',
      sourceFilename: 'synthetic-guide.example.pdf',
      jurisdiction: null,
    })
  })

  it('renders playbook list selection and deletion', () => {
    const onSelect = vi.fn()
    const onDelete = vi.fn()
    render(
      <PlaybookList
        playbooks={playbooks}
        activeId="pb1"
        onSelect={onSelect}
        onDelete={onDelete}
      />,
    )
    expect(screen.getByText('Firm playbooks (2)')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /^Lease Schedule/ }))
    expect(onSelect).toHaveBeenCalledWith('pb2')
    fireEvent.click(
      screen.getByRole('button', { name: 'Delete Commercial SaaS Review' }),
    )
    expect(onDelete).toHaveBeenCalledWith('pb1')
  })

  it('filters playbook rules by severity and shows an empty result', () => {
    render(
      <PlaybookDetailPanel playbook={playbooks[0]!} rules={playbookRules} />,
    )
    expect(screen.getByText('Liability cap')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Unacceptable (1)' }))
    expect(screen.queryByText('Liability cap')).toBeNull()
    expect(screen.getByText('Termination')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Fallback (0)' }))
    expect(screen.getByText('No matching rules')).toBeTruthy()
  })
})

describe('review panel and summary', () => {
  it('filters, selects and keyboard-navigates review spans', () => {
    const onFilterChange = vi.fn()
    const onSelect = vi.fn()
    render(
      <ReviewPanel
        spans={reviewSpans}
        counts={reviewCounts}
        filter="all"
        onFilterChange={onFilterChange}
        category="all"
        onCategoryChange={() => {}}
        source="all"
        onSourceChange={() => {}}
        categories={['person_name', 'address', 'email']}
        selectedId="s1"
        onSelect={onSelect}
        pageCount={3}
        bySource={{
          rampartModel: 1,
          rampartDeterministic: 2,
          ukSupplement: 0,
        }}
      />,
    )
    expect(screen.getByText('Detected spans')).toBeTruthy()
    expect(
      screen.getByText(
        'Detection: 1 found automatically · 2 matched a known pattern.',
      ),
    ).toBeTruthy()
    const list = screen.getByRole('listbox', { name: 'Detected spans' })
    const first = screen.getByRole('option', { name: /Harriet Example/ })
    expect(first.getAttribute('aria-selected')).toBe('true')
    first.focus()
    fireEvent.keyDown(list, { key: 'ArrowDown' })
    expect(onSelect).toHaveBeenCalledWith('s2')
    fireEvent.click(screen.getByRole('tab', { name: 'Kept 1' }))
    expect(onFilterChange).toHaveBeenCalledWith('rejected')
  })

  it('shows empty filtered review panels and summary progress', () => {
    render(
      <>
        <ReviewSummaryRow
          totalSpans={3}
          counts={reviewCounts}
          categories={['person_name', 'email']}
          pageCount={3}
        />
        <ReviewPanel
          spans={[]}
          counts={reviewCounts}
          filter="pending"
          onFilterChange={() => {}}
          category="all"
          onCategoryChange={() => {}}
          source="all"
          onSourceChange={() => {}}
          selectedId={null}
          onSelect={() => {}}
        />
      </>,
    )
    expect(screen.getByText('2 of 3 detected spans decided')).toBeTruthy()
    expect(screen.getByText('1 left')).toBeTruthy()
    expect(screen.getByText('3 pages')).toBeTruthy()
    expect(
      screen.getByRole('list', { name: 'Category colours in this document' }),
    ).toBeTruthy()
    expect(screen.getByText('No spans match this filter.')).toBeTruthy()
    expect(screen.getByRole('progressbar')).toBeTruthy()
  })

  it('uses a review harness to update selection and counts', () => {
    function Harness() {
      const [selected, setSelected] = useState<string | null>('s1')
      const [filter, setFilter] = useState<SpanFilter>('all')
      const spans = filter === 'all' ? reviewSpans : reviewSpans.slice(0, 1)
      return (
        <ReviewPanel
          spans={spans}
          counts={reviewCounts}
          filter={filter}
          onFilterChange={setFilter}
          category="all"
          onCategoryChange={() => {}}
          source="all"
          onSourceChange={() => {}}
          selectedId={selected}
          onSelect={setSelected}
        />
      )
    }
    render(<Harness />)
    const first = screen.getByRole('option', { name: /Harriet Example/ })
    first.focus()
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'End' })
    expect(
      screen
        .getByRole('option', { name: /harriet\.example/ })
        .getAttribute('aria-selected'),
    ).toBe('true')
    act(() => {
      fireEvent.click(screen.getByRole('tab', { name: 'Unreviewed 1' }))
    })
    expect(screen.getAllByRole('option')).toHaveLength(1)
  })
})
