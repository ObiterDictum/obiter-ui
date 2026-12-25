import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import {
  ActionBar,
  DocumentCompare,
  DocumentMark,
  DocumentPageNumber,
  DocumentSheet,
  Notice,
  RedactionBar,
  ReviewList,
  ReviewListRow,
  SegmentedControl,
  SplitPane,
  UndoRedoControls,
  ZoomControls,
} from '../react'

afterEach(() => {
  cleanup()
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })
})

describe('ReviewListRow and ReviewList', () => {
  const rows = [
    {
      id: 'a',
      category: 'Person name',
      state: 'Redacted',
      tone: 'success' as const,
      text: 'Priya Shah',
    },
    {
      id: 'b',
      category: 'Address',
      state: 'Needs review',
      tone: 'warning' as const,
      text: '1 Example Avenue, Exampleton ZZ0 0ZZ',
    },
    {
      id: 'c',
      category: 'Phone number',
      state: 'Kept visible',
      tone: 'neutral' as const,
      text: '0116 496 0731',
    },
  ]

  it('renders review rows with state text and accessible selection', () => {
    const onClick = vi.fn()
    render(
      <ReviewListRow
        category="Person name"
        state="Needs review"
        tone="warning"
        text="Priya Shah"
        meta="Page 1"
        error="Could not save"
        selected
        onClick={onClick}
      />,
    )
    const row = screen.getByRole('button', { name: /Priya Shah/ })
    expect(row.getAttribute('aria-pressed')).toBe('true')
    expect(row.getAttribute('data-state')).toBe('warning')
    expect(within(row).getByRole('alert').textContent).toBe('Could not save')
    fireEvent.click(row)
    expect(onClick).toHaveBeenCalled()
  })

  it('supports listbox option rows and arrow-key navigation', () => {
    function Harness() {
      const [selected, setSelected] = useState('a')
      return (
        <ReviewList label="Detected items">
          {rows.map((row) => (
            <ReviewListRow
              key={row.id}
              role="option"
              category={row.category}
              state={row.state}
              tone={row.tone}
              text={row.text}
              selected={selected === row.id}
              onClick={() => setSelected(row.id)}
            />
          ))}
        </ReviewList>
      )
    }
    render(<Harness />)
    const list = screen.getByRole('listbox', { name: 'Detected items' })
    const first = screen.getByRole('option', { name: /Priya Shah/ })
    first.focus()
    fireEvent.keyDown(list, { key: 'ArrowDown' })
    const second = screen.getByRole('option', { name: /1 Example/ })
    expect(document.activeElement).toBe(second)
    expect(second.getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(list, { key: 'End' })
    const third = screen.getByRole('option', { name: /0116 496/ })
    expect(document.activeElement).toBe(third)
    fireEvent.keyDown(list, { key: 'Home' })
    expect(document.activeElement).toBe(first)
  })
})

describe('DocumentMark and paper surface', () => {
  it('exposes state in the accessible name without relying on colour', () => {
    render(
      <DocumentSheet label="Witness statement">
        <p>
          I,{' '}
          <DocumentMark
            category="Person name"
            state="pending"
            selected
            onClick={() => {}}
          >
            Priya Shah
          </DocumentMark>
          , will say as follows.
        </p>
        <DocumentPageNumber page={1} total={3} />
      </DocumentSheet>,
    )
    const sheet = screen.getByRole('article', { name: 'Witness statement' })
    expect(sheet.getAttribute('data-theme')).toBe('light')
    const mark = within(sheet).getByRole('button', {
      name: /Priya Shah, Person name, Needs review/,
    })
    expect(mark.getAttribute('aria-pressed')).toBe('true')
    expect(mark.getAttribute('data-state')).toBe('pending')
    expect(within(sheet).getByText('Page 1 of 3')).toBeDefined()
  })

  it('renders a sanitised redaction bar as an image with a label', () => {
    render(<RedactionBar label="Redacted address" />)
    expect(screen.getByRole('img', { name: 'Redacted address' })).toBeDefined()
  })
})

describe('UndoRedoControls', () => {
  it('wires undo and redo with disabled states', () => {
    const onUndo = vi.fn()
    const onRedo = vi.fn()
    const { rerender } = render(
      <UndoRedoControls
        canUndo
        canRedo={false}
        onUndo={onUndo}
        onRedo={onRedo}
        undoShortcut="Ctrl+Z"
        redoShortcut="Ctrl+Shift+Z"
      />,
    )
    const undo = screen.getByRole('button', { name: 'Undo' })
    const redo = screen.getByRole('button', { name: 'Redo' })
    expect((redo as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(undo)
    expect(onUndo).toHaveBeenCalledTimes(1)
    fireEvent.click(redo)
    expect(onRedo).not.toHaveBeenCalled()
    rerender(
      <UndoRedoControls
        canUndo={false}
        canRedo
        busy
        onUndo={onUndo}
        onRedo={onRedo}
      />,
    )
    expect(
      (screen.getByRole('button', { name: 'Redo' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true)
  })
})

describe('ZoomControls', () => {
  it('steps, clamps and resets zoom', () => {
    function Harness() {
      const [zoom, setZoom] = useState(100)
      return (
        <ZoomControls zoom={zoom} onZoomChange={setZoom} min={80} max={120} />
      )
    }
    render(<Harness />)
    const group = screen.getByRole('group', { name: 'Zoom' })
    const zoomIn = within(group).getByRole('button', { name: 'Zoom in' })
    const zoomOut = within(group).getByRole('button', { name: 'Zoom out' })
    const reset = within(group).getByRole('button', {
      name: 'Reset zoom to 100%',
    })
    fireEvent.click(zoomIn)
    expect(within(group).getByLabelText('Zoom level').textContent).toBe('110%')
    fireEvent.click(zoomIn)
    expect(within(group).getByLabelText('Zoom level').textContent).toBe('120%')
    expect((zoomIn as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(reset)
    expect(within(group).getByLabelText('Zoom level').textContent).toBe('100%')
    fireEvent.click(zoomOut)
    fireEvent.click(zoomOut)
    expect(within(group).getByLabelText('Zoom level').textContent).toBe('80%')
    expect((zoomOut as HTMLButtonElement).disabled).toBe(true)
  })

  it('supports fit width state', () => {
    const onFitWidth = vi.fn()
    render(
      <ZoomControls
        zoom={100}
        onZoomChange={() => {}}
        onFitWidth={onFitWidth}
        fitted
      />,
    )
    const fit = screen.getByRole('button', { name: 'Fit width' })
    expect(fit.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(fit)
    expect(onFitWidth).toHaveBeenCalled()
  })
})

describe('SplitPane', () => {
  it('resizes with pointer-free keyboard controls and resets on double click', () => {
    render(
      <SplitPane
        primaryLabel="Document"
        secondaryLabel="Review"
        primary={<p>Document text</p>}
        secondary={<p>Review panel</p>}
      />,
    )
    const divider = screen.getByRole('separator', {
      name: 'Resize split view',
    })
    expect(divider.getAttribute('aria-orientation')).toBe('vertical')
    expect(divider.getAttribute('aria-valuenow')).toBe('50')
    divider.focus()
    fireEvent.keyDown(divider, { key: 'ArrowRight' })
    expect(divider.getAttribute('aria-valuenow')).toBe('52')
    expect(document.activeElement).toBe(divider)
    fireEvent.keyDown(divider, { key: 'ArrowRight', shiftKey: true })
    expect(divider.getAttribute('aria-valuenow')).toBe('62')
    fireEvent.keyDown(divider, { key: 'Home' })
    expect(divider.getAttribute('aria-valuenow')).toBe('25')
    fireEvent.keyDown(divider, { key: 'End' })
    expect(divider.getAttribute('aria-valuenow')).toBe('75')
    fireEvent.keyDown(divider, { key: 'PageDown' })
    expect(divider.getAttribute('aria-valuenow')).toBe('65')
    fireEvent.doubleClick(divider)
    expect(divider.getAttribute('aria-valuenow')).toBe('50')
    expect(screen.getByRole('region', { name: 'Document' })).toBeDefined()
    expect(screen.getByRole('region', { name: 'Review' })).toBeDefined()
  })

  it('switches to a vertical stack in compact mode', () => {
    render(
      <SplitPane
        compact
        primary={<p>Document text</p>}
        secondary={<p>Review panel</p>}
      />,
    )
    const divider = screen.getByRole('separator', {
      name: 'Resize split view',
    })
    expect(divider.getAttribute('aria-orientation')).toBe('horizontal')
    divider.focus()
    fireEvent.keyDown(divider, { key: 'ArrowDown' })
    expect(divider.getAttribute('aria-valuenow')).toBe('52')
    fireEvent.keyDown(divider, { key: 'ArrowLeft' })
    expect(divider.getAttribute('aria-valuenow')).toBe('52')
  })

  it('supports controlled size and clamping', () => {
    const onSizeChange = vi.fn()
    render(
      <SplitPane
        size={90}
        minSize={20}
        maxSize={70}
        onSizeChange={onSizeChange}
        primary={<p>Document</p>}
        secondary={<p>Panel</p>}
      />,
    )
    const divider = screen.getByRole('separator', {
      name: 'Resize split view',
    })
    expect(divider.getAttribute('aria-valuenow')).toBe('70')
    fireEvent.keyDown(divider, { key: 'ArrowLeft' })
    expect(onSizeChange).toHaveBeenCalledWith(68)
  })
})

describe('DocumentCompare', () => {
  const original = <p>Original privileged text: Priya Shah</p>
  const redacted = <p>Redacted copy text</p>

  it('never renders the original when comparison is not allowed', () => {
    const { rerender } = render(
      <DocumentCompare
        original={original}
        redacted={redacted}
        canCompare={false}
        mode="compare"
      />,
    )
    expect(screen.queryByText(/Original privileged text/)).toBeNull()
    expect(screen.getByText('Redacted copy text')).toBeDefined()
    rerender(
      <DocumentCompare
        original={original}
        redacted={redacted}
        canCompare={false}
        mode="original"
      />,
    )
    expect(screen.queryByText(/Original privileged text/)).toBeNull()
  })

  it('shows clear labels and switches between single and compare views', () => {
    render(
      <DocumentCompare
        original={original}
        redacted={redacted}
        canCompare
        originalLabel="Original · v2"
        redactedLabel="Redacted copy"
        originalMeta="Authorised reviewers only"
        redactedMeta="Sanitised preview"
      />,
    )
    expect(screen.getByText('Redacted copy text')).toBeDefined()
    expect(screen.queryByText(/Original privileged text/)).toBeNull()
    expect(screen.getAllByText('Redacted copy').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('tab', { name: 'Original · v2' }))
    expect(screen.getByText(/Original privileged text/)).toBeDefined()
    expect(screen.queryByText('Redacted copy text')).toBeNull()
    expect(screen.getByText('Authorised reviewers only')).toBeDefined()
    fireEvent.click(screen.getByRole('tab', { name: 'Compare' }))
    expect(screen.getByText(/Original privileged text/)).toBeDefined()
    expect(screen.getByText('Redacted copy text')).toBeDefined()
    expect(screen.getAllByText('Original · v2').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Redacted copy').length).toBeGreaterThan(0)
  })

  it('syncs scroll position in compare mode', async () => {
    render(
      <DocumentCompare
        original={original}
        redacted={redacted}
        canCompare
        defaultMode="compare"
        originalLabel="Original"
        redactedLabel="Redacted copy"
      />,
    )
    const originalCanvas = screen.getByRole('region', {
      name: 'Original document',
    })
    const redactedCanvas = screen.getByRole('region', {
      name: 'Redacted copy document',
    })
    Object.defineProperty(originalCanvas, 'scrollHeight', {
      configurable: true,
      value: 1000,
    })
    Object.defineProperty(originalCanvas, 'clientHeight', {
      configurable: true,
      value: 200,
    })
    Object.defineProperty(redactedCanvas, 'scrollHeight', {
      configurable: true,
      value: 500,
    })
    Object.defineProperty(redactedCanvas, 'clientHeight', {
      configurable: true,
      value: 200,
    })
    originalCanvas.scrollTop = 400
    fireEvent.scroll(originalCanvas)
    expect(redactedCanvas.scrollTop).toBe(150)
    await new Promise((resolve) => setTimeout(resolve, 20))
    redactedCanvas.scrollTop = 75
    fireEvent.scroll(redactedCanvas)
    expect(originalCanvas.scrollTop).toBe(200)
  })

  it('uses a single-document toggle in compact mode and keeps zoom shared', () => {
    window.matchMedia = (query: string) => ({
      matches: query.includes('max-width: 1024px'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })
    render(
      <DocumentCompare
        original={original}
        redacted={redacted}
        canCompare
        defaultMode="compare"
        compactBreakpoint={1024}
      />,
    )
    expect(screen.getByText('Redacted copy text')).toBeDefined()
    expect(screen.queryByText(/Original privileged text/)).toBeNull()
    fireEvent.click(screen.getByRole('tab', { name: 'Original' }))
    expect(screen.getByText(/Original privileged text/)).toBeDefined()
    expect(screen.queryByText('Redacted copy text')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
    expect(screen.getByLabelText('Zoom level').textContent).toBe('110%')
    const content = document.querySelector('.ob-compare__content')
    expect((content as HTMLElement).style.zoom).toBe('1.1')
  })
})

describe('ActionBar and Notice', () => {
  it('groups context, secondary and primary actions in one labelled region', () => {
    render(
      <ActionBar
        label="Decision for selected item"
        context={<p>Priya Shah · Person name</p>}
        status="Needs review"
        navigation={<button type="button">Previous</button>}
        secondary={<button type="button">Keep visible</button>}
        primary={<button type="button">Redact</button>}
        warning={<Notice tone="warning">Check surrounding text.</Notice>}
      />,
    )
    const bar = screen.getByRole('region', {
      name: 'Decision for selected item',
    })
    expect(within(bar).getByText('Priya Shah · Person name')).toBeDefined()
    expect(within(bar).getByRole('button', { name: 'Redact' })).toBeDefined()
    expect(within(bar).getByRole('status').textContent).toContain(
      'Check surrounding text.',
    )
  })
})
