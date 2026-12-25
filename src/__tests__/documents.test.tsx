import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import {
  ContextualBar,
  DecisionBar,
  DocumentAuthoritiesPanel,
  DocumentCompareDifferences,
  DocumentCompareRedline,
  DocumentDesk,
  DocumentHistoryTab,
  DocumentInfoPanel,
  DocxDesk,
  FinalizeDialog,
  FinalizedOutput,
  ImportedCommentCard,
  CommentCard,
  LegalChecksPanel,
  PdfDocumentPreview,
  PdfViewerShell,
  PresenceAvatars,
  RedactEmbed,
  RedactLanding,
  RedactModuleAdmin,
  RedactedMark,
  RedactionDocumentViewer,
  RedactionModelPicker,
  RedactionRunsRegion,
  RedactionRunsView,
  RedactionWorkspace,
  ReviewPanel,
  RunVersionSwitcher,
  TextDocumentPages,
  decisionCounts,
  mixedTextGroups,
  spanDecisionState,
  type Decisions,
  type RedactionSpan,
  type RunSummary,
} from '../react/domains/documents'

afterEach(cleanup)

const span = (
  id: string,
  text: string,
  extra: Partial<RedactionSpan> = {},
): RedactionSpan => ({
  id,
  start: 0,
  end: text.length,
  text,
  category: 'person_name',
  source: 'model',
  confidence: 'high',
  suggestion: 'redact',
  ...extra,
})

describe('document text pages and span states', () => {
  const text = 'Harriet Example lives in Bristol.'
  const spans = [
    span('name', 'Harriet', { start: 0, end: 7 }),
    span('surname', 'Example', { start: 8, end: 15 }),
  ]
  const decisions: Decisions = {
    name: { decision: 'accept' },
    surname: { decision: 'reject' },
  }

  it('renders every decision state with non-colour accessible names', () => {
    render(
      <TextDocumentPages
        text={text}
        spans={spans}
        decisions={decisions}
        mode="original"
      />,
    )
    const accepted = screen.getByRole('button', {
      name: /Redacted: Harriet\. Person name/,
    })
    const kept = screen.getByRole('button', {
      name: /Kept visible: Example\. Person name/,
    })
    expect(accepted.getAttribute('data-state')).toBe('accepted')
    expect(kept.getAttribute('data-state')).toBe('rejected')
  })

  it('replaces redacted text in preview and keeps visible text readable', () => {
    const { rerender } = render(
      <TextDocumentPages
        text={text}
        spans={spans}
        decisions={decisions}
        mode="preview"
      />,
    )
    expect(screen.getByText('[REDACTED]')).toBeDefined()
    expect(screen.getByText('Example')).toBeDefined()
    expect(screen.queryByText('Harriet')).toBeNull()

    rerender(
      <TextDocumentPages
        text={text}
        spans={spans}
        decisions={decisions}
        mode="exported"
      />,
    )
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('shows pseudonymised tokens in preview', () => {
    render(
      <TextDocumentPages
        text={text}
        spans={spans}
        decisions={{ name: { decision: 'pseudonymise' } }}
        mode="preview"
      />,
    )
    expect(screen.getByText('[Person name]')).toBeDefined()
  })
})

describe('PDF viewer shell and page overlays', () => {
  const pages = [{ index: 0, widthPt: 595.28, heightPt: 841.89 }]
  const spans = [
    span('name', 'Harriet Example', {
      rects: [
        { pageIndex: 0, rect: { x: 0.1, y: 0.2, width: 0.3, height: 0.04 } },
      ],
    }),
  ]

  it('renders original marks and selects them', () => {
    const onSelect = vi.fn()
    render(
      <PdfViewerShell
        pages={pages}
        scale={0.8}
        view="original"
        spans={spans}
        decisions={{ name: { decision: 'accept' } }}
        onSelect={onSelect}
      />,
    )
    const mark = screen.getByRole('button', {
      name: /Redacted: Harriet Example\. Person name, Page 1 of 1/,
    })
    expect(mark.getAttribute('data-state')).toBe('accepted')
    expect(mark.style.left).toBe('10%')
    fireEvent.click(mark)
    expect(onSelect).toHaveBeenCalledWith('name', 'span')
  })

  it('shows redaction bars and pseudonymised tokens in preview', () => {
    const { rerender } = render(
      <PdfViewerShell
        pages={pages}
        scale={0.8}
        view="preview"
        spans={spans}
        decisions={{ name: { decision: 'accept' } }}
        onSelect={() => {}}
      />,
    )
    expect(
      screen.getByRole('button', { name: /Marked for redaction/ }),
    ).toBeDefined()
    rerender(
      <PdfViewerShell
        pages={pages}
        scale={0.8}
        view="preview"
        spans={spans}
        decisions={{ name: { decision: 'pseudonymise' } }}
        onSelect={() => {}}
      />,
    )
    expect(screen.getByText('Person name')).toBeDefined()
  })

  it('renders the finalised PDF preview states', () => {
    const { rerender } = render(
      <PdfDocumentPreview status={{ kind: 'loading' }} />,
    )
    expect(screen.getByRole('status').textContent).toContain(
      'Loading the finalised PDF',
    )
    rerender(<PdfDocumentPreview status={{ kind: 'error', message: 'No' }} />)
    expect(screen.getByRole('alert').textContent).toContain('No')
    rerender(
      <PdfDocumentPreview
        status={{ kind: 'ready', pageCount: 2 }}
        renderPage={(index) => <p>{`Page content ${index + 1}`}</p>}
      />,
    )
    expect(screen.getByText('Page content 1')).toBeDefined()
    expect(screen.getByText('Page 2 of 2')).toBeDefined()
  })
})

describe('DecisionBar and keyboard shortcuts', () => {
  const item = span('name', 'Harriet Example')
  const baseProps = {
    span: item,
    position: 1,
    total: 3,
    decisions: {},
    occurrences: 2,
    canPrevious: true,
    canNext: true,
    onPrevious: () => {},
    onNext: () => {},
  }

  it('decides by keyboard and exposes shortcut hints', () => {
    const onDecide = vi.fn()
    render(<DecisionBar {...baseProps} onDecide={onDecide} />)
    fireEvent.keyDown(window, { key: 'r' })
    expect(onDecide).toHaveBeenLastCalledWith('reject')
    fireEvent.keyDown(window, { key: 'p' })
    expect(onDecide).toHaveBeenLastCalledWith('pseudonymise')
    fireEvent.keyDown(window, { key: 'Enter' })
    expect(onDecide).toHaveBeenLastCalledWith('accept')
    fireEvent.click(screen.getByRole('button', { name: /Keep visible/ }))
    expect(onDecide).toHaveBeenLastCalledWith('reject')
    fireEvent.click(screen.getByRole('button', { name: /^Redact/ }))
    expect(onDecide).toHaveBeenLastCalledWith('accept')
  })

  it('offers apply-to-all only when there are repeated occurrences', () => {
    const onApplyToAll = vi.fn()
    render(
      <DecisionBar
        {...baseProps}
        decisions={{ name: { decision: 'accept' } }}
        onDecide={() => {}}
        onApplyToAll={onApplyToAll}
      />,
    )
    fireEvent.click(
      screen.getByRole('button', { name: /Apply to all 2 occurrences/ }),
    )
    expect(onApplyToAll).toHaveBeenCalledWith('accept')
  })
})

describe('ReviewPanel and span review list', () => {
  const spans = [
    span('a', 'Harriet Example'),
    span('b', '07700 900 482', { category: 'phone' }),
    span('c', 'Foxglove Logistics Ltd', { category: 'organisation_name' }),
  ]
  const decisions: Decisions = {
    a: { decision: 'accept' },
    b: { decision: 'reject' },
  }

  it('filters spans and moves selection with arrow keys', () => {
    const onSelect = vi.fn()
    render(
      <ReviewPanel
        spans={spans}
        decisions={decisions}
        counts={decisionCounts(spans, decisions)}
        filter="all"
        onFilterChange={() => {}}
        category="all"
        onCategoryChange={() => {}}
        source="all"
        onSourceChange={() => {}}
        categories={['person_name', 'phone', 'organisation_name']}
        selectedId="a"
        onSelect={onSelect}
      />,
    )
    const list = screen.getByRole('listbox', { name: 'Detected items' })
    const first = screen.getByRole('option', { name: /Harriet Example/ })
    first.focus()
    fireEvent.keyDown(list, { key: 'ArrowDown' })
    expect(onSelect).toHaveBeenCalledWith('b')
    expect(document.activeElement).toBe(
      screen.getByRole('option', { name: /07700 900 482/ }),
    )
    expect(first.getAttribute('aria-selected')).toBe('true')
  })

  it('shows decision records and missing-from-page warnings', () => {
    render(
      <ReviewPanel
        spans={[
          span('a', 'Harriet Example', {
            source: 'manual',
          }),
        ]}
        decisions={{
          a: {
            decision: 'accept',
            decidedBy: 'Alex Morgan',
            decidedAt: '2026-12-21T10:00:00Z',
          },
        }}
        counts={decisionCounts([span('a', 'Harriet Example')], {
          a: { decision: 'accept' },
        })}
        filter="all"
        onFilterChange={() => {}}
        category="all"
        onCategoryChange={() => {}}
        source="all"
        onSourceChange={() => {}}
        categories={['person_name']}
        selectedId={null}
        onSelect={() => {}}
        missingFromPage={() => true}
      />,
    )
    expect(screen.getByText('Not shown on the page')).toBeDefined()
    expect(screen.getByText(/Redacted by Alex Morgan/)).toBeDefined()
  })
})

describe('ContextualBar and mixed text helpers', () => {
  it('offers direct decisions with keyboard hints and remove for manual marks', () => {
    const onConfirm = vi.fn()
    const onKeep = vi.fn()
    const onRemoveArea = vi.fn()
    const item = span('name', 'Harriet Example', { suggestion: 'redact' })
    const { rerender } = render(
      <ContextualBar
        document={{
          name: 'doc.pdf',
          kind: 'pdf',
          pageCount: 2,
        }}
        spans={[item]}
        decisions={{}}
        selectedId="name"
        selectedKind="span"
        onConfirm={onConfirm}
        onKeep={onKeep}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: /Redact/ }))
    expect(onConfirm).toHaveBeenCalledWith('name')
    fireEvent.click(screen.getByRole('button', { name: /Keep visible/ }))
    expect(onKeep).toHaveBeenCalledWith('name')

    rerender(
      <ContextualBar
        document={{ name: 'doc.pdf', kind: 'pdf', pageCount: 2 }}
        spans={[]}
        areas={[
          {
            id: 'area-1',
            pageIndex: 0,
            rect: { x: 0.1, y: 0.1, width: 0.2, height: 0.1 },
          },
        ]}
        decisions={{}}
        selectedId="area-1"
        selectedKind="area"
        onConfirm={onConfirm}
        onKeep={onKeep}
        onRemoveArea={onRemoveArea}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Remove area' }))
    expect(onRemoveArea).toHaveBeenCalledWith('area-1')
  })

  it('finds repeated text with conflicting decisions', () => {
    const spans = [span('a', 'Harriet Example'), span('b', 'Harriet Example')]
    const decisions: Decisions = {
      a: { decision: 'accept' },
      b: { decision: 'reject' },
    }
    expect(mixedTextGroups(spans, decisions)).toHaveLength(1)
    expect(spanDecisionState('pseudonymise')).toBe('pseudonymised')
  })
})

describe('FinalizeDialog', () => {
  const item = span('name', 'Harriet Example')

  it('blocks finalisation until every item is decided and pages are checked', async () => {
    const onFinalize = vi.fn()
    const onShowSpan = vi.fn()
    render(
      <FinalizeDialog
        filename="doc.pdf"
        spans={[item]}
        decisions={{}}
        onShowSpan={onShowSpan}
        onFinalize={onFinalize}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Finalise' }))
    const dialog = await screen.findByRole('dialog', {
      name: 'Finalise this redaction?',
    })
    expect(
      within(dialog).getByText(/1 detected item has no decision yet/),
    ).toBeDefined()
    const submit = within(dialog).getByRole('button', {
      name: /Finalise redacted PDF/,
    }) as HTMLButtonElement
    expect(submit.disabled).toBe(true)
    fireEvent.click(within(dialog).getByRole('button', { name: 'Show them' }))
    expect(onShowSpan).toHaveBeenCalledWith('name')
  })

  it('requires limited-mode acknowledgement and passes the chosen mode', async () => {
    const onFinalize = vi.fn()
    render(
      <FinalizeDialog
        filename="doc.pdf"
        spans={[item]}
        decisions={{ name: { decision: 'accept' } }}
        detectionMode="heuristics+supplement"
        onFinalize={onFinalize}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Finalise' }))
    const dialog = await screen.findByRole('dialog', {
      name: 'Finalise this redaction?',
    })
    const submit = within(dialog).getByRole('button', {
      name: /Finalise redacted PDF/,
    }) as HTMLButtonElement
    expect(submit.disabled).toBe(true)
    fireEvent.click(
      within(dialog).getByRole('radio', { name: /Pseudonymised Word/ }),
    )
    fireEvent.click(
      within(dialog).getByRole('checkbox', {
        name: /I acknowledge that model detection did not run/,
      }),
    )
    fireEvent.click(
      within(dialog).getByRole('checkbox', {
        name: /I have reviewed every page/,
      }),
    )
    expect(submit.disabled).toBe(false)
    fireEvent.click(
      within(dialog).getByRole('button', {
        name: /Finalise pseudonymised copy/,
      }),
    )
    await waitFor(() =>
      expect(onFinalize).toHaveBeenCalledWith({
        outputMode: 'pseudonymised',
        degradedDetectionAcknowledged: true,
        pagesReviewed: true,
      }),
    )
  })
})

describe('FinalizedOutput disclosure copy', () => {
  const baseProps = {
    filename: 'foxglove-delivery-note.pdf',
    outputFilename: 'foxglove-delivery-note-redacted.pdf',
    outputMimeType: 'application/pdf' as const,
    counts: { accepted: 2, rejected: 1, pseudonymised: 1 },
    totalItems: 4,
    reviewedItems: 4,
    pageCount: 2,
    previewStatus: { kind: 'ready' as const, pageCount: 2 },
    matters: [{ value: 'm1', label: 'Foxglove Logistics Ltd' }],
  }

  it('renders disclosure copy controls for print, download, share and schedule', async () => {
    const onPrint = vi.fn()
    const onDownload = vi.fn()
    const onExportSchedule = vi.fn()
    render(
      <FinalizedOutput
        {...baseProps}
        onPrint={onPrint}
        onDownload={onDownload}
        onExportSchedule={onExportSchedule}
        onSaveToMatter={() => {}}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Print PDF' }))
    expect(onPrint).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Download PDF' }))
    expect(onDownload).toHaveBeenCalled()
    fireEvent.click(
      screen.getByRole('button', { name: 'Export shareable JSON' }),
    )
    expect(onExportSchedule).toHaveBeenCalledWith('json')
    fireEvent.click(screen.getByRole('button', { name: 'Share' }))
    expect(
      await screen.findByText(/Sharing is not available in this browser/),
    ).toBeDefined()
    expect(screen.getByText('Redaction schedule')).toBeDefined()
  })

  it('shows an error state with retry and hides download until fixed', () => {
    const onRetryOutput = vi.fn()
    render(
      <FinalizedOutput
        {...baseProps}
        outputError="The copy could not be loaded."
        onRetryOutput={onRetryOutput}
      />,
    )
    expect(screen.getByRole('alert').textContent).toContain(
      'The copy could not be loaded.',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetryOutput).toHaveBeenCalled()
    expect(
      (
        screen.getByRole('button', {
          name: 'Download PDF',
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true)
  })
})

describe('runs, versions and model picker', () => {
  const runs: RunSummary[] = [
    {
      id: 'run-1',
      sourceFilename: 'foxglove-delivery-note.pdf',
      status: 'reviewing',
      reviewedCount: 4,
      totalSpans: 7,
      createdAt: '2026-12-21T10:02:00Z',
      documentVersion: 2,
      matterName: 'Foxglove Logistics Ltd — Supplier claim',
    },
    {
      id: 'run-2',
      sourceFilename: 'foxglove-delivery-note.pdf',
      status: 'finalized',
      reviewedCount: 7,
      totalSpans: 7,
      createdAt: '2026-12-18T09:30:00Z',
      documentVersion: 1,
    },
  ]

  it('moves through the model radiogroup with arrow keys', () => {
    const onChange = vi.fn()
    render(<RedactionModelPicker value="litura-17m" onChange={onChange} />)
    const first = screen.getByRole('radio', { name: /Litura 17M/ })
    const second = screen.getByRole('radio', { name: /Litura 32M/ })
    expect(first.getAttribute('aria-checked')).toBe('true')
    expect(first.tabIndex).toBe(0)
    expect(second.tabIndex).toBe(-1)
    fireEvent.keyDown(first, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('litura-32m')
  })

  it('switches runs and versions with status and counts', () => {
    const onChange = vi.fn()
    render(<RunVersionSwitcher runs={runs} value="run-1" onChange={onChange} />)
    expect(screen.getByText(/4 of 7 decided/)).toBeDefined()
    expect(screen.getByLabelText('Run and version')).toBeDefined()
  })

  it('renders runs view, recent runs and opens a run', () => {
    const onOpenRun = vi.fn()
    render(
      <RedactionRunsView
        runs={runs}
        onOpenRun={onOpenRun}
        onPaste={() => {}}
      />,
    )
    const continueButton = screen.getAllByRole('button', {
      name: 'Continue',
    })[0]
    if (!continueButton) throw new Error('Continue button missing')
    fireEvent.click(continueButton)
    expect(onOpenRun).toHaveBeenCalledWith('run-1')
    expect(
      screen.getByRole('heading', { name: 'Start a redaction' }),
    ).toBeDefined()
  })

  it('renders a compact runs region for a document', () => {
    const onStartRun = vi.fn()
    render(
      <RedactionRunsRegion
        runs={runs}
        documentReady
        onStartRun={onStartRun}
        onOpenRun={() => {}}
      />,
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Redact this document' }),
    )
    expect(onStartRun).toHaveBeenCalled()
    expect(screen.getByText(/2 runs for this document/)).toBeDefined()
  })
})

describe('document desk, panels and comments', () => {
  it('renders PDF/Word desk states and page content', () => {
    const { rerender } = render(
      <DocumentDesk
        title="foxglove-delivery-note.pdf"
        status="loading"
        loadingLabel="Reading the document…"
      />,
    )
    expect(screen.getByRole('status').textContent).toContain(
      'Reading the document',
    )
    rerender(
      <DocumentDesk
        title="foxglove-delivery-note.pdf"
        status="error"
        error="Could not load."
      />,
    )
    expect(screen.getByRole('alert').textContent).toContain('Could not load.')
    rerender(
      <DocxDesk
        title="Foxglove delivery note"
        fileName="foxglove-delivery-note.docx"
        versionLabel="Version 2 of 3"
        presence={
          <PresenceAvatars
            people={[{ id: 'am', name: 'Alex Morgan', initials: 'AM' }]}
          />
        }
        pages={[
          {
            id: 'p1',
            label: 'Page 1 of 1',
            children: <p>Delivery note body.</p>,
          },
        ]}
      />,
    )
    expect(
      screen.getByRole('article', {
        name: 'Foxglove delivery note — Page 1 of 1',
      }),
    ).toBeDefined()
    expect(screen.getByRole('img', { name: 'Alex Morgan' })).toBeDefined()
  })

  it('renders information, history, checks and authority panels', () => {
    render(
      <div>
        <DocumentInfoPanel
          file={{
            name: 'doc.docx',
            kind: 'Word document',
            version: 'v2',
            pages: 2,
          }}
        />
        <DocumentHistoryTab
          versions={[
            { id: 'v1', label: 'Version 1', time: '18 Dec 2026' },
            {
              id: 'v2',
              label: 'Version 2',
              time: '21 Dec 2026',
              current: true,
            },
          ]}
          onRestore={() => {}}
        />
        <LegalChecksPanel
          checks={[
            {
              id: 'c1',
              label: 'Parties match',
              detail: 'Synthetic check',
              status: 'warning',
            },
          ]}
          onRunCheck={() => {}}
        />
        <DocumentAuthoritiesPanel
          authorities={[
            {
              id: 'a1',
              citation: 'Supply Agreement 2025',
              title: 'Variations in writing',
            },
          ]}
          onOpen={() => {}}
        />
        <DocumentCompareDifferences
          differences={[
            {
              id: 'd1',
              kind: 'removed',
              label: 'Email',
              before: 'harriet.example@foxglove.example',
              after: '[REDACTED]',
            },
          ]}
        />
        <DocumentCompareRedline
          segments={[
            { id: 's1', text: 'Same ', change: 'same' },
            { id: 's2', text: 'removed', change: 'removed' },
            { id: 's3', text: ' added', change: 'added' },
          ]}
        />
      </div>,
    )
    expect(screen.getByText('Version 2')).toBeDefined()
    expect(screen.getByText('Synthetic check')).toBeDefined()
    expect(screen.getByText('Supply Agreement 2025')).toBeDefined()
    expect(document.body.textContent).toContain(
      '0 added · 1 removed · 0 changed',
    )
    expect(document.body.textContent).toContain('1 added · 1 removed')
  })

  it('renders comment cards, replies and imported comments', () => {
    const onResolve = vi.fn()
    render(
      <div>
        <CommentCard
          author="Priya Shah"
          time="21 Dec 2026, 10:22"
          body="Check the customer name."
          active
          replies={[
            {
              id: 'r1',
              author: 'Alex Morgan',
              time: '21 Dec 2026, 10:26',
              body: 'Confirmed with the lead.',
            },
          ]}
          onResolve={onResolve}
        />
        <ImportedCommentCard
          author="Alex Morgan"
          time="20 Dec 2026, 16:08"
          body="Imported from Word."
          resolved
        />
      </div>,
    )
    expect(screen.getByText('Check the customer name.')).toBeDefined()
    expect(screen.getByText('Confirmed with the lead.')).toBeDefined()
    expect(screen.getByText('Imported from Word')).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Resolve' }))
    expect(onResolve).toHaveBeenCalled()
  })
})

describe('RedactionWorkspace and viewer', () => {
  const text = 'Harriet Example lives in Bristol.'
  const spans = [
    span('name', 'Harriet', { start: 0, end: 7, suggestion: 'redact' }),
  ]

  it('renders the document-first workspace and applies decisions', () => {
    const onConfirm = vi.fn()
    render(
      <RedactionWorkspace
        document={{
          name: 'synthetic.txt',
          kind: 'text',
          pageCount: 1,
          text,
        }}
        spans={spans}
        decisions={{}}
        detection={{ status: 'complete', mode: 'model+supplement' }}
        selectedId="name"
        selectedKind="span"
        onConfirm={onConfirm}
        onKeep={() => {}}
        onFinalize={() => {}}
        onExport={() => {}}
        titleAs="p"
      />,
    )
    expect(screen.getByText('synthetic.txt')).toBeDefined()
    const bar = screen.getByRole('region', {
      name: 'Selected redaction item',
    })
    fireEvent.click(within(bar).getByRole('button', { name: /Redact/ }))
    expect(onConfirm).toHaveBeenCalledWith('name')
  })

  it('opens details with the keyboard and guards print in review', () => {
    const { container } = render(
      <RedactionWorkspace
        document={{
          name: 'synthetic.txt',
          kind: 'text',
          pageCount: 1,
          text,
        }}
        spans={spans}
        decisions={{}}
        detection={{ status: 'complete', mode: 'model+supplement' }}
        selectedId={null}
        selectedKind={null}
        onConfirm={() => {}}
        onKeep={() => {}}
        titleAs="p"
      />,
    )
    expect(container.querySelector('[data-print-guard="true"]')).not.toBeNull()
    expect(container.querySelector('.rd-print-guard')?.textContent).toContain(
      'Printing is unavailable while reviewing original text',
    )
    fireEvent.keyDown(window, { key: '?' })
    expect(screen.getByRole('heading', { name: 'Details' })).toBeDefined()
  })

  it('shows the exported copy when an export is available', async () => {
    render(
      <RedactionWorkspace
        document={{
          name: 'synthetic.txt',
          kind: 'text',
          pageCount: 1,
          text,
        }}
        spans={spans}
        decisions={{ name: { decision: 'accept' } }}
        detection={{ status: 'complete', mode: 'model+supplement' }}
        exportedOutput={{
          filename: 'synthetic.txt',
          outputFilename: 'synthetic-redacted.pdf',
          outputMimeType: 'application/pdf',
          counts: { accepted: 1, rejected: 0 },
          totalItems: 1,
          reviewedItems: 1,
          pageCount: 1,
          previewStatus: { kind: 'ready', pageCount: 1 },
        }}
        onConfirm={() => {}}
        onKeep={() => {}}
        titleAs="p"
      />,
    )
    expect(await screen.findByText('Redaction finalised')).toBeDefined()
    expect(screen.getByText('synthetic-redacted.pdf')).toBeDefined()
  })

  it('renders comparison panes with unique labels and marks', () => {
    render(
      <RedactionDocumentViewer
        document={{
          name: 'synthetic.txt',
          kind: 'text',
          pageCount: 1,
          text,
        }}
        spans={spans}
        decisions={{ name: { decision: 'accept' } }}
        view="compare"
        selectedId={null}
        onSelect={() => {}}
      />,
    )
    expect(
      screen.getByRole('region', { name: 'Original document under review' }),
    ).toBeDefined()
    expect(
      screen.getByRole('region', { name: 'Redacted preview document' }),
    ).toBeDefined()
    expect(screen.getByText('[REDACTED]')).toBeDefined()
  })
})

describe('landing, embed and module admin', () => {
  it('renders landing states and the desktop variant', () => {
    const onFileSelected = vi.fn()
    const { rerender } = render(
      <RedactLanding onFileSelected={onFileSelected} />,
    )
    expect(
      screen.getByRole('heading', {
        name: 'Redact a document before it leaves your desk',
      }),
    ).toBeDefined()
    const input = screen.getByLabelText('Open a PDF or text file')
    const file = new File(['synthetic'], 'note.txt', { type: 'text/plain' })
    fireEvent.change(input, { target: { files: [file] } })
    expect(onFileSelected).toHaveBeenCalledWith(file)
    rerender(
      <RedactLanding
        variant="desktop"
        state="error"
        errorMessage="Could not open."
      />,
    )
    expect(screen.getByRole('alert').textContent).toContain('Could not open.')
    expect(screen.getByText('Redact desktop')).toBeDefined()
    rerender(
      <RedactLanding
        state="loading"
        fileName="note.pdf"
        total={2}
        completed={1}
      />,
    )
    expect(screen.getByText(/Reading page 1 of 2/)).toBeDefined()
  })

  it('renders embed states, shared copies and module controls', () => {
    const onOpenDocument = vi.fn()
    const { rerender } = render(
      <RedactEmbed
        phase="ready"
        organisationName="Foxglove Logistics Ltd"
        documents={[
          {
            id: 'd1',
            label: 'foxglove-delivery-note.pdf',
            kind: 'pdf',
            pageCount: 2,
            sizeBytes: 412000,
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
            id: 'd2',
            label: 'shared-redacted.pdf',
            kind: 'pdf',
            pageCount: 2,
            sizeBytes: 398000,
            derivativeCount: 1,
            hasOriginalAccess: false,
            latestDerivative: {
              id: 'deriv-2',
              version: 1,
              mimeType: 'application/pdf',
              createdAt: '2026-12-18T10:05:00Z',
            },
          },
        ]}
        onOpenDocument={onOpenDocument}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open for redaction' }))
    expect(onOpenDocument).toHaveBeenCalledWith('d1')
    expect(
      screen.getByRole('region', {
        name: 'Redacted copies shared with you',
      }),
    ).toBeDefined()
    rerender(
      <RedactEmbed
        phase="ready"
        organisationName="Foxglove Logistics Ltd"
        moduleEnabled={false}
      />,
    )
    expect(screen.getByText(/Redact is turned off for Foxglove/)).toBeDefined()
    rerender(<RedactEmbed phase="error" />)
    expect(screen.getByRole('alert').textContent).toContain(
      'Redact is unavailable',
    )

    const onToggle = vi.fn()
    render(
      <RedactModuleAdmin
        organisationName="Foxglove Logistics Ltd"
        moduleEnabled
        onToggle={onToggle}
      />,
    )
    fireEvent.click(
      screen.getByRole('switch', {
        name: 'Redact module for Foxglove Logistics Ltd',
      }),
    )
    expect(onToggle).toHaveBeenCalledWith(false)
  })

  it('renders a standalone redacted mark', () => {
    render(<RedactedMark label="Redacted address" length="long" />)
    expect(screen.getByRole('img', { name: 'Redacted address' })).toBeDefined()
  })
})
