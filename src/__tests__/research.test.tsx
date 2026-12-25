import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import {
  AuthorityMapButton,
  FindCaseLawNotices,
  JudgmentCover,
  JudgmentEntry,
  JudgmentPageText,
  JudgmentParagraphActions,
  JudgmentPreviewDialog,
  JudgmentReaderTools,
  LegislationActReader,
  LegislationProvisionBody,
  MatterArtefactsTab,
  OpinionsCard,
  RedactTab,
  SearchCommandBar,
  SearchFacets,
  SearchFeedbackPanel,
  SearchKeyboardShortcuts,
  SearchLanding,
  SearchNotices,
  SearchPagination,
  SearchPreview,
  SearchResultList,
  SearchSnippet,
  SearchToolbar,
  SourceActions,
  SourcePageLinks,
  VerificationDock,
  VerificationEvidencePanel,
  VerificationFindingsIndex,
  VerificationMarkerLayer,
  VerificationSourceEvidence,
  VerifyDismissDialog,
  VerifyFinding,
  VerifyTab,
  citationTargetRefusal,
  courtOptionGroups,
  dedupeFindings,
  filterSearchResultRows,
  formatJudgmentCitation,
  formatResultSummary,
  getCourtLabel,
  getLegalSearchEmptyFeedback,
  getLegalSearchElsewhereLinks,
  getLegislationScheduleGuidanceFeedback,
  getReadableCourtLabel,
  judgmentCitationTarget,
  judgmentSections,
  legislationCheckedLabel,
  legislationStatusDisplay,
  opinionsOf,
  searchResultRows,
  sourceCitation,
  sourceNameForUrl,
  verificationCountsLabel,
  verificationDismissalRecord,
  verificationFindingCounts,
  verificationStateLabel,
  verificationWordDiff,
  type LegalSearchFetchResponse,
  type LegalSearchResult,
  type LegislationActDocument,
  type LegislationSearchResultHit,
  type VerificationFindingView,
  type VerificationRun,
} from '../react/domains/research'
import '../react/domains/research/index'
import {
  MatterArtefactsTab as RootMatterArtefactsTab,
  VerifyTab as RootVerifyTab,
} from '../react'
import { LegislationProvisionComposition } from '../../catalogue/compositions/research/legislation-provision'

afterEach(cleanup)

const judgment: LegalSearchResult = {
  id: 'foxglove-2026',
  title: 'Foxglove Logistics Ltd v Harrowgate HA',
  neutralCitation: '[2026] EWHC 114 (Synthetic)',
  court: 'ewhc/kb',
  dateDecided: '2026-11-18',
  sourceUrl: 'https://caselaw.example/ewhc/kb/2026/114',
  canonicalUrl: '#search',
  snippets: [
    {
      paragraphNumber: 7,
      text: 'The Authority owed a single duty of care to keep the service road open.',
      matchedTerms: ['duty of care'],
    },
  ],
}

const provision: LegislationSearchResultHit = {
  id: 'ukpga/2026/12/section/4',
  resultGroup: 'legislation',
  legislationStatus: 'current',
  title: 'Synthetic Public Services Act 2026',
  year: 2026,
  provisionLabel: 's. 4',
  labelPath: 'section/4',
  documentIdentity: 'ukpga/2026/12',
  extent: 'E+W+S',
  text: 'A public authority must give written reasons for a decision.',
  officialUrl: 'https://legislation.example/ukpga/2026/12/section/4',
  sourceUrl: 'https://legislation.example/ukpga/2026/12',
  effectsCheckedAt: '2026-11-12T09:00:00Z',
  canonicalUrl: '#provision',
}

const actHit: LegislationSearchResultHit = {
  ...provision,
  id: 'ukpga/2026/12',
  labelPath: '',
  provisionLabel: '2026 c. 12',
  text: undefined,
  officialUrl: provision.sourceUrl,
  canonicalUrl: '#act',
  act: {
    status: 'in_force',
    enactmentDate: '2026-03-12',
    totalCount: 42,
    withheldCount: 2,
    outline: ['Part 1 · Duties of public authorities'],
  },
}

function response(
  overrides: Partial<LegalSearchFetchResponse> = {},
): LegalSearchFetchResponse {
  return {
    hits: [judgment],
    groups: [
      {
        key: 'legislation',
        label: 'Legislation',
        hits: [provision],
      },
    ],
    cached: true,
    indexedCount: 10,
    skippedCount: 0,
    ...overrides,
  }
}

const finding: VerificationFindingView = {
  id: 'finding-1',
  type: 'quote_fidelity',
  state: 'flagged',
  dismissal: null,
  reviewReason: null,
  severity: 'high',
  confidence: 'high',
  requiresReview: true,
  explanation: 'The draft quotation adds words that are not in the source.',
  excerpt: 'The Authority must keep the road open at all times.',
  location: { kind: 'text', start: 10, end: 60, page: 1 },
  authorityLabel: '[2026] EWHC 114 (Synthetic) [7]',
  authorityName: 'Foxglove Logistics Ltd v Harrowgate HA',
  evidence: [
    {
      id: 'evidence-1',
      sourceId: 'foxglove-2026',
      label: 'Judgment [7]',
      source: {
        url: 'https://caselaw.example/ewhc/kb/2026/114',
        canonicalUrl: '#search',
        pinpoint: '[7]',
        anchor: 'para-7',
      },
    },
  ],
}

const run: VerificationRun = {
  id: 'run-1',
  matterId: 'm-1',
  documentId: 'doc-1',
  documentVersionId: 'v-3',
  status: 'completed',
  failureCode: null,
  createdAt: '2026-11-20T09:00:00Z',
  startedAt: '2026-11-20T09:00:04Z',
  completedAt: '2026-11-20T09:02:10Z',
  stale: false,
  summary: {
    findingCount: 3,
    flaggedCount: 1,
    reviewRequiredCount: 1,
    notCheckedCount: 0,
    dismissedCount: 0,
  },
}

describe('search helpers and chrome', () => {
  it('labels the searchbox and exposes clear only with a query', () => {
    const { rerender } = render(
      <SearchCommandBar
        query=""
        isSearching={false}
        onQueryChange={() => {}}
        onClear={() => {}}
        onSubmit={() => {}}
      />,
    )
    expect(
      screen.getByRole('searchbox', {
        name: /search case law and legislation/i,
      }),
    ).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull()
    const clear = vi.fn()
    rerender(
      <SearchCommandBar
        query="Foxglove"
        isSearching
        onQueryChange={() => {}}
        onClear={clear}
        onSubmit={() => {}}
      />,
    )
    expect(screen.getByRole('search')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Searching…' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(clear).toHaveBeenCalled()
  })

  it('resolves court labels and option groups', () => {
    expect(courtOptionGroups.length).toBeGreaterThan(3)
    expect(getCourtLabel('')).toBe('All courts and tribunals')
    expect(getCourtLabel('ewhc/kb')).toBe("King's Bench Division")
    expect(getReadableCourtLabel('ewhc/kb')).toBe("King's Bench Division")
  })

  it('builds rows, filters and summaries', () => {
    const rows = searchResultRows(response())
    expect(rows.map((row) => row.kind)).toEqual(['judgment', 'legislation'])
    expect(filterSearchResultRows(rows, 'legislation')).toHaveLength(1)
    expect(formatResultSummary(response())).toContain(
      '1 judgment · 1 provision from stored legal sources',
    )
    expect(formatResultSummary(response(), undefined, 'judgments')).toContain(
      '1 judgment shown · 1 judgment · 1 provision in all results',
    )
  })

  it('gives empty feedback and public search links', () => {
    const feedback = getLegalSearchEmptyFeedback({
      query: 'missing case',
      filtersActive: true,
    })
    expect(feedback.title).toBe('No sources found')
    expect(feedback.body).toContain('Clear them')
    expect(
      getLegalSearchEmptyFeedback({
        query: '[2026] EWHC 999',
        outcome: 'recognised_not_held',
      }).title,
    ).toBe('No judgment held for this citation')
    const guidance = getLegislationScheduleGuidanceFeedback({
      actTitle: 'Synthetic Public Services Act 2026',
      example: 'Schedule 2, paragraph 4',
    })
    expect(guidance.title).toBe('Name the schedule for this citation')
    expect(getLegalSearchElsewhereLinks('duty of care')[0]?.href).toContain(
      'legislation.gov.uk/search',
    )
  })

  it('prefers collected metadata over local fragments', () => {
    expect(sourceNameForUrl('https://caselaw.nationalarchives.gov.uk/')).toBe(
      'The National Archives (Find Case Law)',
    )
    expect(sourceNameForUrl('https://www.legislation.gov.uk/')).toBe(
      'legislation.gov.uk',
    )
  })
})

describe('search components', () => {
  it('updates type and court facets', () => {
    const onTypeChange = vi.fn()
    const onFiltersChange = vi.fn()
    const onClear = vi.fn()
    render(
      <SearchFacets
        response={response()}
        filters={{ court: '', dateFrom: '', dateTo: '' }}
        type="all"
        onTypeChange={onTypeChange}
        onFiltersChange={onFiltersChange}
        onClear={onClear}
      />,
    )
    fireEvent.click(screen.getByRole('radio', { name: /Case law/ }))
    expect(onTypeChange).toHaveBeenCalledWith('judgments')
    fireEvent.click(
      screen.getByRole('radio', { name: "King's Bench Division" }),
    )
    expect(onFiltersChange).toHaveBeenCalledWith({
      court: 'ewhc/kb',
      dateFrom: '',
      dateTo: '',
    })
    expect(onClear).not.toHaveBeenCalled()
  })

  it('renders results with snippets, selection and preview callbacks', () => {
    const onSelect = vi.fn()
    const onPreview = vi.fn()
    render(
      <SearchResultList
        rows={searchResultRows(
          response({
            groups: [
              {
                key: 'legislation',
                label: 'Legislation',
                hits: [provision, actHit],
              },
            ],
          }),
        )}
        selectedIndex={0}
        onSelectIndex={onSelect}
        onPreview={onPreview}
      />,
    )
    const list = screen.getByRole('list', { name: 'Search results' })
    expect(within(list).getAllByRole('article')).toHaveLength(3)
    expect(screen.getByText('duty of care').tagName).toBe('MARK')
    expect(screen.getByText('Judgment extract · judgment [7]')).toBeTruthy()
    expect(screen.queryByLabelText('Find Case Law licence notices')).toBeNull()
    fireEvent.click(
      within(list).getAllByRole('button', { name: 'Preview' })[0]!,
    )
    expect(onPreview).toHaveBeenCalledWith(0)
    fireEvent.mouseEnter(within(list).getAllByRole('article')[1]!)
    expect(onSelect).toHaveBeenCalledWith(1)
  })

  it('renders a judgment preview and an empty preview', () => {
    const { rerender } = render(<SearchPreview row={undefined} />)
    expect(
      screen.getByText(/Select a result to see the source text/),
    ).toBeTruthy()
    rerender(<SearchPreview row={searchResultRows(response())[0]} />)
    const preview = screen.getByRole('region', { name: 'Result preview' })
    expect(
      within(preview).getByText(
        /Extracted from the judgment, not an Obiter summary/,
      ),
    ).toBeTruthy()
    expect(within(preview).getByText('Judgment extract')).toBeTruthy()
  })

  it('ports legislation preview and Act details', () => {
    render(
      <SearchPreview
        row={{
          kind: 'legislation',
          hit: {
            ...provision,
            effectsCheckedAt: '2026-11-12T09:00:00Z',
          },
        }}
      />,
    )
    expect(screen.getByText('Legislation extract · s. 4')).toBeTruthy()
    expect(
      screen.getByText(/Checked against legislation.gov.uk on 12 Nov 2026/),
    ).toBeTruthy()
    cleanup()
    render(<SearchPreview row={{ kind: 'legislation', hit: actHit }} />)
    expect(
      screen.getByText('42 provisions · 2 may not be up to date'),
    ).toBeTruthy()
    expect(screen.getByText('Royal Assent 12 Mar 2026')).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'Read the Act' }).getAttribute('href'),
    ).toBe('#act')
  })

  it('renders toolbar chips, feedback and landing actions', () => {
    const onClear = vi.fn()
    const onRemoveType = vi.fn()
    const { rerender } = render(
      <SearchToolbar
        summary="2 results from stored legal sources"
        court="ewhc/kb"
        dateFrom="2026-01-02"
        dateTo="2026-12-31"
        type="judgments"
        onClear={onClear}
        onRemoveCourt={() => {}}
        onRemoveDateFrom={() => {}}
        onRemoveDateTo={() => {}}
        onRemoveType={onRemoveType}
      />,
    )
    expect(screen.getByText("King's Bench Division")).toBeTruthy()
    expect(screen.getByText('From 02/01/2026')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Remove type filter' }))
    expect(onRemoveType).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(onClear).toHaveBeenCalled()

    const retry = vi.fn()
    rerender(
      <SearchFeedbackPanel
        eyebrow="Search error"
        title="Search could not complete"
        body="Try again."
        tone="error"
        action={{ label: 'Retry search', onClick: retry }}
        searchLinks={[
          {
            label: 'Search The National Archives',
            href: 'https://example.test',
          },
        ]}
      />,
    )
    const alert = screen.getByRole('alert')
    expect(within(alert).getByText('Search could not complete')).toBeTruthy()
    fireEvent.click(within(alert).getByRole('button', { name: 'Retry search' }))
    expect(retry).toHaveBeenCalled()
    expect(
      within(alert)
        .getByRole('link', { name: 'Search The National Archives' })
        .getAttribute('href'),
    ).toBe('https://example.test')

    const runQuery = vi.fn()
    rerender(
      <SearchLanding
        courtLabel="All courts and tribunals"
        courtShortcuts={[{ code: 'uksc', label: 'UKSC' }]}
        recentSearches={['duty of care']}
        onCourtShortcut={() => {}}
        onRecentSearch={() => {}}
        onRunQuery={runQuery}
        onClearRecents={() => {}}
      />,
    )
    fireEvent.click(
      screen.getByRole('button', { name: /unfair dismissal time limit/ }),
    )
    expect(runQuery).toHaveBeenCalledWith('unfair dismissal time limit')
  })

  it('handles pagination, notices and keyboard shortcuts', () => {
    const onLoadMore = vi.fn()
    render(
      <SearchPagination
        response={response({
          pagination: {
            page: 1,
            limit: 1,
            estimatedTotalHits: 2,
            hasMore: true,
          },
        })}
        error="Could not load more"
        loading={false}
        onLoadMore={onLoadMore}
      />,
    )
    expect(screen.getByRole('alert').textContent).toBe('Could not load more')
    fireEvent.click(screen.getByRole('button', { name: 'Load more' }))
    expect(onLoadMore).toHaveBeenCalled()
    cleanup()
    render(
      <SearchNotices
        response={response({
          hits: [],
          groups: [],
          diagnostics: { judgmentSearchFailed: true },
        })}
      />,
    )
    expect(screen.getByRole('status').textContent).toContain(
      'results may be incomplete',
    )
    cleanup()
    const onClose = vi.fn()
    render(<SearchKeyboardShortcuts onClose={onClose} />)
    const dialog = screen.getByRole('dialog', { name: 'Keyboard Shortcuts' })
    expect(within(dialog).getByText('ArrowDown / j')).toBeTruthy()
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Close keyboard shortcuts' }),
    )
    expect(onClose).toHaveBeenCalled()
  })

  it('renders snippets and provenance links', () => {
    render(
      <SearchSnippet
        snippet={{
          paragraphNumber: 7,
          text: 'A duty of care applies.',
          matchedTerms: ['duty of care'],
        }}
      />,
    )
    expect(screen.getByText('duty of care').tagName).toBe('MARK')
    cleanup()
    render(<FindCaseLawNotices />)
    expect(
      screen
        .getByLabelText('Find Case Law licence notices')
        .hasAttribute('open'),
    ).toBe(true)
  })
})

describe('authority map and source actions', () => {
  it('opens the authority map dialog with ready, loading and error states', () => {
    const onRetry = vi.fn()
    const { rerender } = render(
      <AuthorityMapButton
        target={{ citation: '[2026] EWHC 114 (Synthetic)', title: 'Foxglove' }}
        state={{ status: 'ready', content: <p>Synthetic map graph</p> }}
        fullMapHref="#map"
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Authority map' }))
    const dialog = screen.getByRole('dialog', { name: 'Authority map' })
    expect(within(dialog).getByText('Synthetic map graph')).toBeTruthy()
    expect(
      within(dialog).getByText('Foxglove ([2026] EWHC 114 (Synthetic))'),
    ).toBeTruthy()
    expect(
      within(dialog)
        .getByRole('link', { name: 'Open full map' })
        .getAttribute('href'),
    ).toBe('#map')
    cleanup()
    render(
      <AuthorityMapButton
        target={{ title: 'Foxglove' }}
        defaultOpen
        state={{ status: 'error' }}
        onRetry={onRetry}
      />,
    )
    const errorDialog = screen.getByRole('dialog', { name: 'Authority map' })
    fireEvent.click(within(errorDialog).getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
    cleanup()
    render(<AuthorityMapButton target={{ title: 'Foxglove' }} defaultOpen />)
    expect(
      screen.getByText(
        'No verified authority map is recorded for this source yet.',
      ),
    ).toBeTruthy()
  })

  it('builds citations and explains read-only targets', () => {
    expect(
      sourceCitation({
        kind: 'legislation',
        sourceId: 'x',
        title: 'Synthetic Public Services Act 2026',
        citation: 's. 4',
        sourceUrl: null,
      }),
    ).toBe('Synthetic Public Services Act 2026, s. 4')
    expect(
      sourceCitation({
        kind: 'judgment',
        sourceId: 'x',
        title: 'Foxglove',
        citation: '[2026] EWHC 114 (Synthetic)',
        sourceUrl: null,
      }),
    ).toBe('Foxglove [2026] EWHC 114 (Synthetic)')
    expect(
      citationTargetRefusal({
        documentId: 'd1',
        filename: 'Statement.docx',
        matterName: 'Matter',
        canEdit: true,
        fileType: 'docx',
      }),
    ).toBeNull()
    expect(
      citationTargetRefusal({
        documentId: 'd2',
        filename: 'Bundle.pdf',
        matterName: 'Matter',
        canEdit: true,
        fileType: 'pdf',
      }),
    ).toBe('PDF documents open read-only')
    expect(
      citationTargetRefusal({
        documentId: 'd3',
        filename: 'Statement.docx',
        matterName: 'Matter',
        canEdit: false,
        fileType: 'docx',
      }),
    ).toBe('You have view-only access to this matter')
  })

  it('renders source links and copy/save actions', () => {
    const copy = vi.fn()
    const save = vi.fn()
    render(
      <>
        <SourcePageLinks
          sourceUrl="https://example.test/source"
          backHref="#search"
        />
        <SourceActions
          source={{
            kind: 'judgment',
            sourceId: 'j1',
            title: 'Foxglove',
            citation: '[2026] EWHC 114 (Synthetic)',
            sourceUrl: 'https://example.test/source',
          }}
          matters={[
            {
              id: 'm1',
              name: 'Foxglove Logistics Ltd',
              clientReference: 'FG-1042',
            },
          ]}
          targets={[
            {
              documentId: 'd1',
              filename: 'Statement.docx',
              matterName: 'Foxglove Logistics Ltd',
              canEdit: true,
              fileType: 'docx',
            },
          ]}
          onCopyCitation={copy}
          onSaveToMatter={save}
        />
      </>,
    )
    expect(
      screen.getByRole('link', { name: /Open original/ }).getAttribute('href'),
    ).toBe('https://example.test/source')
    expect(
      screen.getByRole('link', { name: 'Back to search' }).getAttribute('href'),
    ).toBe('#search')
    expect(screen.getByRole('button', { name: 'Save to matter' })).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'Cite in document' }),
    ).toBeTruthy()
  })
})

describe('judgment and legislation readers', () => {
  it('annotates judgment text, citations and footnotes', () => {
    render(
      <JudgmentPageText
        at={0}
        query="written reasons"
        text="A duty applies under section 4 of the synthetic Act."
        pages={[{ page: 1, paragraphNumber: 1, offset: 0, at: 0 }]}
        paragraph={{
          id: 'p1',
          paragraphNumber: 1,
          text: 'A duty applies under section 4 of the synthetic Act.',
          citations: [
            {
              offset: 21,
              length: 9,
              type: 'legislation',
              canonical: '2026 c. 12',
            },
          ],
          footnotes: [{ marker: '1', text: 'Synthetic footnote', offset: 0 }],
        }}
      />,
    )
    expect(screen.getByText('Page 1')).toBeTruthy()
    expect(
      screen.getByRole('link', { name: /section 4/ }).getAttribute('href'),
    ).toBe('/ln/ukpga/2026/12')
    expect(screen.getByLabelText('Footnote 1')).toBeTruthy()
    cleanup()
    render(
      <JudgmentPageText
        at={0}
        query="duty"
        text="A duty applies."
        pages={[]}
      />,
    )
    expect(screen.getByText('duty').tagName).toBe('MARK')
  })

  it('renders judgment structure, opinions and paragraph actions', () => {
    const paragraphs = [
      {
        id: 'p1',
        paragraphNumber: 1,
        level: 1,
        headings: [
          { kind: 'opinion' as const, text: 'MR JUSTICE FAIRWEATHER:' },
        ],
        text: 'First synthetic paragraph.',
      },
      {
        id: 'p2',
        paragraphNumber: 2,
        level: 1,
        text: 'Second synthetic paragraph.',
      },
    ]
    const opinions = opinionsOf(paragraphs)
    expect(opinions[0]?.name).toBe('Mr Justice Fairweather')
    render(
      <>
        <JudgmentCover
          cover={{
            lines: [
              { kind: 'term', text: 'IN THE COURT' },
              { kind: 'citation', text: '[2026] EWHC 114 (Synthetic)' },
              {
                kind: 'title',
                text: 'Foxglove v Harrowgate',
                parties: [{ name: 'FOXGLOVE', role: 'Claimant' }],
              },
              { kind: 'label', text: 'JUDGMENT' },
            ],
          }}
        />
        <OpinionsCard opinions={opinions} />
        <JudgmentEntry
          paragraph={paragraphs[0]!}
          previous={undefined}
          at={0}
          owner
          showNumbers
          showHeadings
          opinionId={opinions[0]?.id}
          courtText="First synthetic paragraph."
          pages={[]}
          query=""
          name="Foxglove v Harrowgate"
          citation="[2026] EWHC 114 (Synthetic)"
          paragraphHref={(number) => `#para-${number}`}
        />
      </>,
    )
    expect(screen.getByLabelText('Front page')).toBeTruthy()
    expect(
      screen.getByRole('heading', { name: 'Mr Justice Fairweather' }),
    ).toBeTruthy()
    expect(screen.getByText('[1]–[2]')).toBeTruthy()
    expect(screen.getByText('FOXGLOVE')).toBeTruthy()
    cleanup()
    render(
      <JudgmentParagraphActions
        number={7}
        text="Quoted text"
        name="Foxglove"
        citation="[2026] EWHC 114 (Synthetic)"
        paragraphHref="#para-7"
      />,
    )
    expect(
      screen.getByRole('button', { name: 'Paragraph 7 actions' }),
    ).toBeTruthy()
  })

  it('formats citations and resolves citation targets', () => {
    const formatted = formatJudgmentCitation(
      'Foxglove Logistics Ltd v Harrowgate HA',
      '[2026] EWHC 114 (Synthetic)',
      7,
    )
    expect(formatted.text).toBe(
      'Foxglove Logistics Ltd v Harrowgate HA [2026] EWHC 114 (Synthetic) [7]',
    )
    expect(formatted.html).toContain('<i>Foxglove')
    expect(
      judgmentCitationTarget({
        offset: 0,
        length: 1,
        type: 'legislation',
        canonical: '2026 c. 12',
      }),
    ).toBe('/ln/ukpga/2026/12')
    const externalCitation = judgmentCitationTarget(
      {
        offset: 0,
        length: 1,
        type: 'legislation',
        canonical: '2026 c. 12',
      },
      new Set(),
    )
    expect(externalCitation?.startsWith('https://')).toBe(true)
    expect(externalCitation).toContain('/ukpga/2026/12')
    expect(
      judgmentCitationTarget(
        {
          offset: 0,
          length: 1,
          type: 'legislation',
          canonical: '2026 c. 12',
        },
        new Set(['ukpga/2026/12']),
      ),
    ).toBe('/ln/ukpga/2026/12')
  })

  it('renders reader tools with go-to and quote controls', () => {
    render(
      <JudgmentReaderTools
        name="Foxglove"
        citation="[2026] EWHC 114 (Synthetic)"
        searchControl={<div>Search control</div>}
      >
        <p id="para-1" data-court-paragraph="1">
          Paragraph body
        </p>
      </JudgmentReaderTools>,
    )
    expect(screen.getByText('Search control')).toBeTruthy()
    fireEvent.change(screen.getByRole('textbox', { name: 'Go to paragraph' }), {
      target: { value: '99' },
    })
    fireEvent.submit(
      screen.getByRole('textbox', { name: 'Go to paragraph' }).closest('form')!,
    )
    expect(
      screen
        .getAllByRole('status')
        .some((node) => node.textContent?.includes('No paragraph 99')),
    ).toBe(true)
    expect(
      judgmentSections([
        { paragraph: { id: 'p', paragraphNumber: 1, text: '' } },
      ]),
    ).toHaveLength(1)
  })

  it('renders judgment preview states', () => {
    const { rerender } = render(
      <JudgmentPreviewDialog
        target={{
          authorityId: 'foxglove-2026',
          title: 'Foxglove Logistics Ltd v Harrowgate HA',
          neutralCitation: '[2026] EWHC 114 (Synthetic)',
          paragraphNumber: 1,
        }}
        open
        onOpenChange={() => {}}
        state={{ status: 'loading' }}
      />,
    )
    const dialog = screen.getByRole('dialog', {
      name: 'Foxglove Logistics Ltd v Harrowgate HA',
    })
    expect(dialog.getAttribute('aria-busy')).toBeNull()
    expect(within(dialog).getByText('Paragraph [1]')).toBeTruthy()
    rerender(
      <JudgmentPreviewDialog
        target={{
          authorityId: 'foxglove-2026',
          title: 'Foxglove Logistics Ltd v Harrowgate HA',
          neutralCitation: null,
          paragraphNumber: 1,
        }}
        open
        onOpenChange={() => {}}
        state={{
          status: 'loaded',
          data: {
            document: {
              id: 'foxglove-2026',
              title: 'Foxglove Logistics Ltd v Harrowgate HA',
              neutralCitation: '[2026] EWHC 114 (Synthetic)',
              court: 'ewhc/kb',
              dateDecided: '2026-11-18',
              sourceUrl: judgment.sourceUrl,
              paragraphs: [
                { id: 'p1', paragraphNumber: 1, text: 'Loaded paragraph.' },
              ],
            },
          },
        }}
      />,
    )
    expect(screen.getByText('Loaded paragraph.')).toBeTruthy()
    cleanup()
    const retry = vi.fn()
    render(
      <JudgmentPreviewDialog
        target={null}
        open
        onOpenChange={() => {}}
        state={{ status: 'error' }}
        onRetry={retry}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(retry).toHaveBeenCalled()
  })

  it('renders legislation provision body states', () => {
    const { rerender } = render(
      <LegislationProvisionBody
        provision={{
          legislationStatus: 'current',
          officialUrl: 'https://legislation.example/ukpga/2026/12/section/4',
          text: 'A public authority must give written reasons.',
        }}
        documentIdentity="ukpga/2026/12"
        provisionLabel="s. 4"
        title="Synthetic Public Services Act 2026"
        standalone
      />,
    )
    expect(screen.getByRole('document')).toBeTruthy()
    expect(
      screen.getByText('A public authority must give written reasons.'),
    ).toBeTruthy()
    rerender(
      <LegislationProvisionBody
        provision={{
          legislationStatus: 'amended_not_held',
          officialUrl: 'https://legislation.example/ukpga/2026/12/section/7',
          notice: 'Changes not yet applied.',
          text: 'Stored wording.',
          effectsCheckedAt: '2026-11-12T09:00:00Z',
        }}
        documentIdentity="ukpga/2026/12"
        provisionLabel="s. 7"
        title="Synthetic Public Services Act 2026"
      />,
    )
    expect(screen.getByRole('note').textContent).toContain(
      'May not be up to date',
    )
    expect(screen.getByText('Stored wording.')).toBeTruthy()
    rerender(
      <LegislationProvisionBody
        provision={{
          legislationStatus: 'repealed',
          repealedFrom: '2026-04-01',
          officialUrl: 'https://legislation.example/ukpga/2026/12/section/9',
          notice: 'Repealed by a later synthetic Act.',
        }}
        documentIdentity="ukpga/2026/12"
        provisionLabel="s. 9"
        title="Synthetic Public Services Act 2026"
      />,
    )
    expect(screen.getByRole('status').textContent).toContain(
      'Repealed from 1 Apr 2026',
    )
    expect(legislationStatusDisplay('amended_not_held').label).toBe(
      'May not be up to date',
    )
    expect(
      legislationCheckedLabel({
        effectsCheckedAt: '2026-11-12T09:00:00Z',
      }),
    ).toBe('Checked against legislation.gov.uk on 12 Nov 2026')
  })

  it('renders the synthetic provision page without real legislation links', () => {
    const { container } = render(<LegislationProvisionComposition />)
    const links = [...container.querySelectorAll('a[href]')].map(
      (link) => link.getAttribute('href') ?? '',
    )
    expect(links.some((href) => href.includes('legislation.example'))).toBe(
      true,
    )
    expect(links.some((href) => href.includes('legislation.gov.uk'))).toBe(
      false,
    )
    expect(
      links.some((href) => href.includes('caselaw.nationalarchives.gov.uk')),
    ).toBe(false)
  })

  it('renders the Act reader with contents and provision lookup', () => {
    const act: LegislationActDocument = {
      identity: 'ukpga/2026/12',
      title: 'Synthetic Public Services Act 2026',
      year: 2026,
      number: 12,
      chapter: '2026 c. 12',
      extent: 'E+W+S',
      officialUrl: 'https://legislation.example/ukpga/2026/12',
      sourceUrl: 'https://legislation.example/ukpga/2026/12',
      totalCount: 1,
      withheldCount: 0,
      contents: [
        {
          label: 'Part 1',
          labelPath: 'part/1',
          docOrder: 1,
          extent: 'E+W+S',
          withheld: false,
          kind: 'part',
          heading: 'Duties',
          children: [
            {
              label: 's. 4',
              labelPath: 'section/4',
              docOrder: 2,
              extent: 'E+W+S',
              withheld: false,
              kind: 'P1',
              heading: 'Duty to give reasons',
              children: [],
            },
          ],
        },
      ],
    }
    const onRetry = vi.fn()
    const { rerender } = render(
      <LegislationActReader
        act={act}
        hash="section-4"
        provisions={{
          'section/4': {
            legislationStatus: 'current',
            officialUrl: 'https://legislation.example/ukpga/2026/12/section/4',
            canonicalUrl: '#provision',
            text: 'Reasons must be given.',
          },
        }}
        linkHref={() => '#provision'}
      />,
    )
    const contents = screen.getByRole('navigation', { name: 'Act contents' })
    expect(
      within(contents).getByRole('link', { name: 'Part 1 · Duties' }),
    ).toBeTruthy()
    expect(
      within(contents).getByRole('link', {
        name: 's. 4 · Duty to give reasons',
      }),
    ).toBeTruthy()
    expect(screen.getByText('Reasons must be given.')).toBeTruthy()
    rerender(
      <LegislationActReader
        act={act}
        error="The Act could not be loaded."
        onRetry={onRetry}
      />,
    )
    expect(screen.getByRole('alert').textContent).toContain(
      'This part of the Act could not be loaded.',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
  })
})

describe('verification components', () => {
  it('formats verification copy and counts', () => {
    expect(
      verificationStateLabel({ type: 'quote_fidelity', state: 'clear' }),
    ).toBe('Quotation matches checked source')
    expect(
      verificationStateLabel({ type: 'citation_resolution', state: 'flagged' }),
    ).toBe('Flagged')
    const counts = verificationFindingCounts([
      finding,
      { ...finding, id: 'f2', state: 'review_required' },
      { ...finding, id: 'f3', state: 'not_checked' },
      { ...finding, id: 'f4', state: 'clear' },
    ])
    expect(counts).toEqual({
      flagged: 1,
      needsReview: 1,
      notChecked: 1,
      matched: 1,
      dismissed: 0,
      total: 4,
    })
    expect(verificationCountsLabel(counts)).toBe(
      'Checks · 1 flagged · 1 needs review · 1 not checked · 1 matches the checked source',
    )
    expect(
      verificationDismissalRecord(
        {
          reason: null,
          dismissedBy: 'another',
          dismissedByName: 'Samira Patel',
          dismissedByFormerMember: true,
          dismissedAt: '2026-11-20T11:20:00Z',
        },
        'user-alex',
      ),
    ).toContain('Samira Patel (former member)')
    expect(dedupeFindings([finding, finding])).toHaveLength(1)
  })

  it('computes word differences for quote evidence', () => {
    const diff = verificationWordDiff(
      'keep the road open at all times',
      'keep the road open during office hours',
    )
    expect(diff?.draft.some((word) => word.changed)).toBe(true)
    expect(diff?.source.some((word) => word.changed)).toBe(true)
  })

  it('renders a finding with evidence, dismissal and actions', () => {
    const onOpen = vi.fn()
    const onDismiss = vi.fn()
    render(
      <VerifyFinding
        finding={finding}
        checkedLabel="Checked 20 Nov 2026, 10:02"
        currentUserId="user-alex"
        onOpen={onOpen}
        onDismiss={onDismiss}
      />,
    )
    expect(screen.getByText('Flagged')).toBeTruthy()
    expect(screen.getByText(/The draft quotation adds words/)).toBeTruthy()
    expect(screen.getByText('Checked against')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Open judgment' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Open finding' }))
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss finding' }))
    expect(onOpen).toHaveBeenCalled()
    expect(onDismiss).toHaveBeenCalled()
    cleanup()
    const onUndismiss = vi.fn()
    render(
      <VerifyFinding
        finding={{
          ...finding,
          state: 'clear',
          dismissal: {
            reason: 'Direct quotation',
            dismissedBy: 'user-alex',
            dismissedByName: 'Alex Morgan',
            dismissedByFormerMember: false,
            dismissedAt: '2026-11-20T11:20:00Z',
          },
        }}
        checkedLabel="Checked 20 Nov 2026, 10:02"
        currentUserId="user-alex"
        onUndismiss={onUndismiss}
      />,
    )
    expect(screen.getByText('Dismissed')).toBeTruthy()
    expect(
      screen.getByText('Dismissed by you · 20 Nov 2026, 11:20'),
    ).toBeTruthy()
    expect(screen.getByText('Direct quotation')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Reopen finding' }))
    expect(onUndismiss).toHaveBeenCalled()
  })

  it('submits and validates the dismiss dialog', async () => {
    const onDismiss = vi.fn().mockResolvedValue(undefined)
    const onOpenChange = vi.fn()
    render(
      <VerifyDismissDialog
        finding={finding}
        documentLabel="Statement of case · version 3"
        open
        onOpenChange={onOpenChange}
        onDismiss={onDismiss}
      />,
    )
    const dialog = screen.getByRole('dialog', { name: 'Dismiss this finding?' })
    fireEvent.change(within(dialog).getByRole('textbox', { name: /Reason/ }), {
      target: { value: '  Direct quotation  ' },
    })
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Dismiss finding' }),
    )
    await Promise.resolve()
    expect(onDismiss).toHaveBeenCalledWith('Direct quotation')
    expect(onOpenChange).toHaveBeenCalledWith(false)
    cleanup()
    render(
      <VerifyDismissDialog
        finding={finding}
        documentLabel="Statement of case"
        open
        onOpenChange={() => {}}
        onDismiss={() => Promise.reject(new Error('Dismissal failed'))}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss finding' }))
    expect(await screen.findByRole('alert')).toBeTruthy()
  })

  it('renders source evidence states and diff highlighting', () => {
    const { rerender } = render(
      <VerificationSourceEvidence finding={finding} state="loading" />,
    )
    expect(screen.getByRole('status').textContent).toContain(
      'Loading the checked source passage',
    )
    rerender(
      <VerificationSourceEvidence
        finding={finding}
        state="ready"
        passages={[
          {
            evidenceId: 'evidence-1',
            text: 'The Authority must keep the road open during office hours.',
          },
        ]}
      />,
    )
    expect(screen.getByText('Draft quotation')).toBeTruthy()
    expect(
      document.querySelector('mark.ob-research-evidence__diff-mark'),
    ).toBeTruthy()
    rerender(
      <VerificationSourceEvidence
        finding={finding}
        state="error"
        errorMessage="No source."
      />,
    )
    expect(screen.getByRole('alert').textContent).toContain('No source.')
  })

  it('renders the evidence panel as a drawer', () => {
    const onClose = vi.fn()
    const onNext = vi.fn()
    render(
      <VerificationEvidencePanel
        open
        finding={finding}
        position="1 of 2"
        canGoNext
        onNext={onNext}
        onClose={onClose}
        placement="drawer"
        storedVersionNote="Checked version 3."
        runId="run-1"
        evidencePassages={[
          {
            evidenceId: 'evidence-1',
            text: 'The Authority must keep the road open during office hours.',
          },
        ]}
      />,
    )
    const dialog = screen.getByRole('dialog', {
      name: finding.authorityLabel,
    })
    expect(within(dialog).getByText('Flagged')).toBeTruthy()
    expect(within(dialog).getByText('1 of 2')).toBeTruthy()
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Next finding' }),
    )
    expect(onNext).toHaveBeenCalled()
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'View evidence' }),
    )
    expect(within(dialog).getByText('Draft quotation')).toBeTruthy()
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Close evidence' }),
    )
    expect(onClose).toHaveBeenCalled()
  })

  it('renders the verification dock in not checked, completed and failed states', () => {
    const onStart = vi.fn()
    const onOpenFinding = vi.fn()
    const { rerender } = render(
      <VerificationDock ready findings={[]} onStartRun={onStart} />,
    )
    expect(screen.getByText(/Verification has not been started/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Run Verify' }))
    expect(onStart).toHaveBeenCalled()
    const completedFindings = [
      finding,
      { ...finding, id: 'f2', state: 'review_required' as const },
      { ...finding, id: 'f3', state: 'clear' as const, dismissal: null },
    ]
    rerender(
      <VerificationDock
        ready
        run={run}
        findings={completedFindings}
        checkedVersionNumber={3}
        currentVersionNumber={3}
        onOpenFinding={onOpenFinding}
      />,
    )
    expect(screen.getByText('Checked · version 3')).toBeTruthy()
    expect(
      screen.getByText(
        'Checks · 1 flagged · 1 needs review · 1 matches the checked source',
      ),
    ).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Go to finding' }))
    expect(onOpenFinding).toHaveBeenCalledWith(finding.id)
    rerender(
      <VerificationDock
        ready
        run={{
          ...run,
          status: 'failed',
          failureCode: 'execution_failed',
          summary: {
            findingCount: 0,
            flaggedCount: 0,
            reviewRequiredCount: 0,
            notCheckedCount: 0,
            dismissedCount: 0,
          },
        }}
        findings={[]}
      />,
    )
    expect(screen.getByText('Run stopped')).toBeTruthy()
    expect(screen.getByText('The run stopped before it finished')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Retry Verify' })).toBeTruthy()
  })

  it('renders the findings index and marker layer', () => {
    const onOpenFinding = vi.fn()
    render(
      <>
        <VerificationFindingsIndex
          open
          onOpenChange={() => {}}
          run={run}
          findings={[finding]}
          checkedVersionNumber={3}
          onOpenFinding={onOpenFinding}
        />
      </>,
    )
    const dialog = screen.getByRole('dialog', { name: 'All findings' })
    expect(within(dialog).getByText('All findings')).toBeTruthy()
    expect(within(dialog).getByText('Flagged')).toBeTruthy()
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Open finding' }),
    )
    expect(onOpenFinding).toHaveBeenCalledWith(finding.id)
    cleanup()
    render(
      <VerificationMarkerLayer
        markers={[
          {
            id: 'marker-1',
            findingId: finding.id,
            state: 'flagged',
            label: `${finding.authorityLabel}: Flagged`,
            boxes: [{ left: 10, top: 20, width: 120, height: 20 }],
            marker: { left: 140, top: 16 },
          },
        ]}
        activeId={finding.id}
        panelOpen
        onOpenFinding={onOpenFinding}
        onClosePanel={() => {}}
      />,
    )
    const marker = screen.getByRole('button', {
      name: `${finding.authorityLabel}: Flagged`,
    })
    expect(marker.getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(marker)
    expect(onOpenFinding).toHaveBeenCalledWith(finding.id)
  })

  it('renders word add-in tabs with empty and populated states', () => {
    expect(RootVerifyTab).toBe(VerifyTab)
    expect(RootMatterArtefactsTab).toBe(MatterArtefactsTab)
    const onVerify = vi.fn()
    const { rerender } = render(<VerifyTab matterId="m1" onVerify={onVerify} />)
    fireEvent.click(
      screen.getByRole('button', { name: 'Verify document citations' }),
    )
    expect(onVerify).toHaveBeenCalled()
    rerender(
      <VerifyTab
        matterId="m1"
        findings={[
          {
            citation: '[2026] EWHC 114 (Synthetic)',
            status: 'verified',
            summary: 'Matches a stored source.',
          },
        ]}
        onJumpToCitation={() => {}}
      />,
    )
    expect(screen.getByText('Verified')).toBeTruthy()
    cleanup()
    const onDetect = vi.fn()
    render(<RedactTab matterId="m1" onDetect={onDetect} />)
    fireEvent.click(
      screen.getByRole('button', { name: 'Detect sensitive spans' }),
    )
    expect(onDetect).toHaveBeenCalled()
    cleanup()
    render(
      <MatterArtefactsTab
        documents={[
          {
            id: 'doc-1',
            name: 'Statement.docx',
            logicalKey: 'statement',
            currentVersion: { versionNumber: 2 },
          },
        ]}
      />,
    )
    expect(screen.getByText('Statement.docx')).toBeTruthy()
    expect(screen.getByText('v2')).toBeTruthy()
  })
})
