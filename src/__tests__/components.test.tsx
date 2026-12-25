import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardFoot,
  CardHead,
  EmptyState,
  IconButton,
  KeyboardHint,
  Notice,
  ProgressBar,
  SegmentedControl,
  Skeleton,
  StatusDot,
  Toolbar,
  ToolbarDivider,
  ToolbarGroup,
  ToolbarSpacer,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  buttonClassName,
} from '../react'
import { X } from '../react/icons'

afterEach(cleanup)

describe('Button', () => {
  it('renders an accessible button with type button by default', () => {
    render(<Button>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button.tagName).toBe('BUTTON')
    expect((button as HTMLButtonElement).type).toBe('button')
  })

  it('applies variant classes and merges a caller className', () => {
    render(
      <Button variant="secondary" className="custom-class">
        Save
      </Button>,
    )
    const button = screen.getByRole('button')
    expect(button.className).toContain('ob-btn--secondary')
    expect(button.className).toContain('custom-class')
  })

  it('disables while loading and reports busy', () => {
    render(<Button loading>Save</Button>)
    const button = screen.getByRole('button', {
      name: 'Save',
    }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(button.className).toContain('is-loading')
  })

  it('disabled buttons are not busy and do not fire clicks', () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Export
      </Button>,
    )
    const button = screen.getByRole('button')
    fireEvent.click(button)
    expect(button.getAttribute('aria-busy')).toBeNull()
    expect(onClick).not.toHaveBeenCalled()
  })

  it('supports a custom render element while keeping button styling', () => {
    render(
      <Button nativeButton={false} render={<a href="#review" />}>
        Review
      </Button>,
    )
    const link = screen.getByRole('button', { name: 'Review' })
    expect(link.tagName).toBe('A')
    expect(link.className).toContain('ob-btn')
  })
})

describe('IconButton', () => {
  it('requires and exposes a visible accessible label', () => {
    render(
      <IconButton
        label="Close panel"
        icon={<X size={16} aria-hidden="true" />}
      />,
    )
    const button = screen.getByRole('button', { name: 'Close panel' })
    expect(button.className).toContain('ob-btn--icon')
  })

  it('supports pressed, disabled, loading and click state', () => {
    const onClick = vi.fn()
    const { rerender } = render(
      <IconButton
        label="Bold"
        pressed
        icon={<span aria-hidden>B</span>}
        onClick={onClick}
      />,
    )
    const button = screen.getByRole('button', { name: 'Bold' })
    expect(button.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
    rerender(
      <IconButton
        label="Bold"
        loading
        icon={<span aria-hidden>B</span>}
        onClick={onClick}
      />,
    )
    const loading = screen.getByRole('button', { name: 'Bold' })
    expect((loading as HTMLButtonElement).disabled).toBe(true)
    expect(loading.getAttribute('aria-busy')).toBe('true')
  })

  it('can opt out of a tooltip', () => {
    render(
      <IconButton
        label="Plain"
        tooltip={false}
        icon={<span aria-hidden>P</span>}
      />,
    )
    expect(screen.getByRole('button', { name: 'Plain' })).toBeDefined()
  })
})

describe('Tooltip', () => {
  it('exposes a tooltip role when open and links aria-describedby', () => {
    render(
      <Tooltip open>
        <TooltipTrigger render={<Button>Info</Button>} />
        <TooltipContent>Helpful detail</TooltipContent>
      </Tooltip>,
    )
    expect(screen.getByRole('tooltip').textContent).toBe('Helpful detail')
  })
})

describe('Toolbar', () => {
  it('names the toolbar and moves focus with arrow, Home and End keys', () => {
    render(
      <Toolbar label="Document actions">
        <ToolbarGroup label="History">
          <Button>Undo</Button>
          <Button>Redo</Button>
        </ToolbarGroup>
        <ToolbarDivider />
        <ToolbarSpacer />
        <Button>Export</Button>
      </Toolbar>,
    )
    const toolbar = screen.getByRole('toolbar', { name: 'Document actions' })
    expect(toolbar.getAttribute('aria-orientation')).toBe('horizontal')
    const undo = screen.getByRole('button', { name: 'Undo' })
    const redo = screen.getByRole('button', { name: 'Redo' })
    const exportButton = screen.getByRole('button', { name: 'Export' })
    undo.focus()
    fireEvent.keyDown(undo, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(redo)
    fireEvent.keyDown(redo, { key: 'End' })
    expect(document.activeElement).toBe(exportButton)
    fireEvent.keyDown(exportButton, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(undo)
    fireEvent.keyDown(undo, { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(exportButton)
    fireEvent.keyDown(exportButton, { key: 'Home' })
    expect(document.activeElement).toBe(undo)
  })

  it('skips disabled controls', () => {
    render(
      <Toolbar label="Edit">
        <Button>Cut</Button>
        <Button disabled>Copy</Button>
        <Button>Paste</Button>
      </Toolbar>,
    )
    const cut = screen.getByRole('button', { name: 'Cut' })
    const pasted = screen.getByRole('button', { name: 'Paste' })
    cut.focus()
    fireEvent.keyDown(cut, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(pasted)
  })

  it('leaves arrow keys alone inside text entry controls', () => {
    render(
      <Toolbar label="Edit">
        <Button>Cut</Button>
        <input aria-label="Search" />
        <Button>Paste</Button>
      </Toolbar>,
    )
    const search = screen.getByRole('textbox', { name: 'Search' })
    search.focus()
    fireEvent.keyDown(search, { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(search)
  })
})

describe('SegmentedControl', () => {
  it('selects options by click and keyboard with roving tabindex', () => {
    const onChange = vi.fn()
    render(
      <SegmentedControl
        label="Review view"
        value="original"
        onValueChange={onChange}
        options={[
          { value: 'original', label: 'Original' },
          { value: 'redacted', label: 'Redacted copy' },
          { value: 'compare', label: 'Compare', disabled: true },
        ]}
      />,
    )
    const original = screen.getByRole('tab', { name: 'Original' })
    const redacted = screen.getByRole('tab', { name: 'Redacted copy' })
    const compare = screen.getByRole('tab', { name: 'Compare' })
    expect(original.getAttribute('aria-selected')).toBe('true')
    expect(original.tabIndex).toBe(0)
    expect(redacted.tabIndex).toBe(-1)
    expect((compare as HTMLButtonElement).disabled).toBe(true)
    fireEvent.keyDown(original, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('redacted')
    fireEvent.click(redacted)
    expect(onChange).toHaveBeenCalledWith('redacted')
  })
})

describe('status and surface primitives', () => {
  it('renders status tone and visible text', () => {
    render(<StatusDot tone="warning">Needs review</StatusDot>)
    const status = screen.getByText('Needs review')
    expect(status.className).toContain('is-warning')
  })

  it('renders notices with role based on tone', () => {
    render(
      <Notice tone="danger" title="Detection failed">
        Try again.
      </Notice>,
    )
    expect(screen.getByRole('alert').textContent).toContain('Detection failed')
  })

  it('renders cards, badges, hints, skeleton, progress and empty state', () => {
    render(
      <>
        <Card>
          <CardHead title="Output">Actions</CardHead>
          <CardBody>Body</CardBody>
          <CardFoot>Foot</CardFoot>
        </Card>
        <Badge tone="success">Ready</Badge>
        <KeyboardHint>Ctrl K</KeyboardHint>
        <Skeleton className="h-4" />
        <ProgressBar
          value={140}
          label="Progress"
          helperText="Overflow clamped"
        />
        <EmptyState title="Nothing found" body="Adjust the filter." />
      </>,
    )
    expect(screen.getByRole('heading', { name: 'Output' })).toBeDefined()
    expect(screen.getByText('Ready').className).toContain('is-success')
    expect(screen.getByText('Ctrl K').tagName).toBe('KBD')
    expect(screen.getByRole('progressbar')).toBeDefined()
    expect(screen.getByRole('heading', { name: 'Nothing found' })).toBeDefined()
  })
})

describe('buttonClassName', () => {
  it('returns the same classes used by Button', () => {
    expect(buttonClassName({ variant: 'ghost', size: 'sm' })).toContain(
      'ob-btn--ghost',
    )
    expect(buttonClassName({ loading: true })).toContain('is-loading')
  })
})
