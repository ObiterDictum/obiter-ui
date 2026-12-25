import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import {
  AuthorityCard,
  Button,
  Card,
  FilterOption,
  FilterRow,
  PageContainer,
  PageHeader,
  RelationshipConnectorLabel,
  ResponsiveTable,
  StatusLabel,
  TreatmentStatusBadge,
  cardClassName,
  type ResponsiveTableColumn,
  type StatusTone,
} from '../react'

afterEach(cleanup)

describe('PageContainer and PageHeader', () => {
  it('wraps content in the 960px page container', () => {
    render(
      <PageContainer data-testid="page-container">
        <p>Page content</p>
      </PageContainer>,
    )
    const container = screen.getByTestId('page-container')
    expect(container.className.split(' ')).toContain('ob-page-container')
    expect(screen.getByText('Page content')).toBeTruthy()
  })

  it('names the page with one level-one heading and puts the primary action last', () => {
    render(
      <PageHeader
        title="Invented Holdings v Example Ltd"
        titleId="matter-title"
        subtitle="Commercial contracts"
        meta={<span>EX-001</span>}
        primaryAction={<Button>Add document</Button>}
        secondaryActions={<Button variant="secondary">Share</Button>}
      />,
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 }).id).toBe('matter-title')
    expect(
      screen.getAllByRole('button').map((button) => button.textContent),
    ).toEqual(['Share', 'Add document'])
    expect(screen.getByText('EX-001')).toBeTruthy()
  })
})

describe('Card', () => {
  it('uses the neutral card class on every edge and marks selection separately', () => {
    render(<Card aria-label="Summary">Content</Card>)
    const card = screen.getByRole('region', { name: 'Summary' })
    expect(card.className.split(' ')).toContain('ob-card')
    expect(card.className).not.toContain('ob-card--selected')
    expect(cardClassName()).toBe('ob-card')
    expect(cardClassName({ interactive: true })).toContain(
      'ob-card--interactive',
    )
    expect(cardClassName({ selected: true })).toContain('ob-card--selected')
  })
})

describe('StatusLabel', () => {
  const tones: StatusTone[] = [
    'neutral',
    'info',
    'success',
    'warning',
    'danger',
  ]

  it('states every tone in text and hides the colour dot from assistive technology', () => {
    for (const tone of tones) {
      const { container, unmount } = render(
        <StatusLabel tone={tone}>Needs review</StatusLabel>,
      )
      expect(container.textContent).toBe('Needs review')
      expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(1)
      expect(container.firstElementChild?.className.split(' ')).toContain(
        `is-${tone}`,
      )
      unmount()
    }
  })

  it('renders an opaque tag variant with tone text', () => {
    for (const tone of tones) {
      const { container, unmount } = render(
        <StatusLabel tone={tone} variant="tag">
          distinguishes
        </StatusLabel>,
      )
      const tag = container.firstElementChild as HTMLElement
      expect(tag.className.split(' ')).toContain('ob-status-label--tag')
      expect(tag.className.split(' ')).toContain(`is-${tone}`)
      unmount()
    }
  })
})

describe('FilterRow', () => {
  it('announces the group, the active option and its count, and reports a choice', () => {
    const choose = vi.fn()
    render(
      <FilterRow label="Filter findings">
        <FilterOption active count={6}>
          All
        </FilterOption>
        <FilterOption active={false} count={0} onClick={choose}>
          Flagged
        </FilterOption>
      </FilterRow>,
    )
    const group = within(screen.getByRole('group', { name: 'Filter findings' }))
    expect(
      group.getByRole('button', { name: 'All 6' }).getAttribute('aria-pressed'),
    ).toBe('true')
    const flagged = group.getByRole('button', { name: 'Flagged 0' })
    expect(flagged.getAttribute('aria-pressed')).toBe('false')
    flagged.click()
    expect(choose).toHaveBeenCalledTimes(1)
  })

  it('uses a single-line horizontally scrollable row', () => {
    render(
      <FilterRow label="Filter findings">
        <FilterOption active>All</FilterOption>
      </FilterRow>,
    )
    const row = screen.getByRole('group')
    expect(row.className.split(' ')).toContain('ob-filter-row')
    expect(row.hasAttribute('data-scroll-x')).toBe(true)
  })
})

describe('ResponsiveTable', () => {
  interface Row {
    id: string
    name: string
    verify: string
  }
  const columns: ResponsiveTableColumn<Row>[] = [
    { id: 'name', header: 'Name', cell: (row) => row.name },
    {
      id: 'verify',
      header: 'Verify',
      cell: (row) => <StatusLabel>{row.verify}</StatusLabel>,
      widthClassName: 'ob-responsive-table__column',
      stacked: 'labelled',
    },
  ]
  const rows: Row[] = [
    { id: 'a', name: 'invented-claim.pdf', verify: 'Not run' },
    { id: 'b', name: 'invented-note.docx', verify: 'Finalised' },
  ]

  it('keeps explicit table roles so the stacked layout is still announced as a table', () => {
    render(
      <ResponsiveTable
        label="Documents"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    )
    const table = screen.getByRole('table', { name: 'Documents' })
    for (const [selector, role] of [
      ['thead, tbody', 'rowgroup'],
      ['tr', 'row'],
      ['th', 'columnheader'],
      ['td', 'cell'],
    ] as const)
      for (const element of table.querySelectorAll(selector))
        expect(element.getAttribute('role')).toBe(role)
    expect(within(table).getAllByRole('row')).toHaveLength(3)
  })

  it('names a stacked value visually without announcing its column header twice', () => {
    render(
      <ResponsiveTable
        label="Documents"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    )
    const labels = screen.getAllByText('Verify:')
    expect(labels).toHaveLength(rows.length)
    for (const label of labels)
      expect(label.getAttribute('aria-hidden')).toBe('true')
  })

  it('keeps column headers for assistive technology when the header is hidden', () => {
    render(
      <ResponsiveTable
        label="Findings"
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        hideHeader
      />,
    )
    expect(
      screen.getAllByRole('columnheader').map((header) => header.textContent),
    ).toEqual(['Name', 'Verify'])
  })
})

describe('Authority map primitives', () => {
  it('labels relationships in text with neutral, amber and red tones', () => {
    const { unmount } = render(<RelationshipConnectorLabel />)
    const cites = screen.getByText('cites')
    expect(cites.className.split(' ')).toEqual(
      expect.arrayContaining(['ob-status-label--tag', 'is-neutral']),
    )
    expect(cites.getAttribute('data-relation')).toBe('cites')
    unmount()

    render(
      <>
        <RelationshipConnectorLabel relation="distinguishes" />
        <RelationshipConnectorLabel relation="doubts" />
        <RelationshipConnectorLabel relation="overrules" />
      </>,
    )
    expect(screen.getByText('distinguishes').className.split(' ')).toContain(
      'is-warning',
    )
    expect(screen.getByText('doubts').className.split(' ')).toContain(
      'is-danger',
    )
    expect(screen.getByText('overrules').className.split(' ')).toContain(
      'is-danger',
    )
  })

  it('maps typed treatment statuses to labels and hides not-checked by default', () => {
    const { container, rerender } = render(<TreatmentStatusBadge />)
    expect(container.textContent).toBe('')
    rerender(
      <TreatmentStatusBadge
        status="not_checked"
        notCheckedLabel="Not checked"
      />,
    )
    expect(screen.getByText('Not checked')).toBeTruthy()
    rerender(<TreatmentStatusBadge status="no_adverse" />)
    expect(screen.getByText('No adverse treatment found')).toBeTruthy()
    rerender(<TreatmentStatusBadge status="qualified" />)
    expect(screen.getByText('Qualified treatment')).toBeTruthy()
    rerender(<TreatmentStatusBadge status="overruled" />)
    expect(screen.getByText('Overruled')).toBeTruthy()
    rerender(<TreatmentStatusBadge status="adverse" />)
    expect(screen.getByText('Adverse treatment found')).toBeTruthy()
  })

  it('never shows no-adverse treatment for adverse, overruled or doubted statuses', () => {
    for (const status of ['adverse', 'overruled', 'doubted'] as const) {
      const { container, unmount } = render(
        <TreatmentStatusBadge status={status} />,
      )
      expect(container.textContent?.trim().length).toBeGreaterThan(0)
      expect(screen.queryByText('No adverse treatment found')).toBeNull()
      unmount()
    }
  })

  it('composes relationship, treatment and metadata on the shared Card', () => {
    const onSelect = vi.fn()
    render(
      <AuthorityCard
        title="Invented Holdings Ltd v Example Publishing Ltd"
        citation="[2026] EWHC 114 (Synthetic)"
        court="Example High Court"
        date="18 November 2026"
        relationship="distinguishes"
        treatmentStatus="no_adverse"
        selected
        onSelect={onSelect}
      >
        Synthetic authority card body.
      </AuthorityCard>,
    )
    const card = screen.getByRole('button', {
      name: /Invented Holdings Ltd v Example Publishing Ltd/,
    })
    expect(card.className.split(' ')).toEqual(
      expect.arrayContaining([
        'ob-card',
        'ob-card--interactive',
        'ob-card--selected',
        'ob-authority-card',
      ]),
    )
    expect(screen.getByText('distinguishes')).toBeTruthy()
    expect(screen.getByText('No adverse treatment found')).toBeTruthy()
    expect(screen.getByText(/Example High Court/)).toBeTruthy()
    expect(card.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(card)
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('renders a static authority card without an action', () => {
    render(
      <AuthorityCard
        title="Invented Statute (Synthetic)"
        citation="Example Act 2026, s 4"
        relationship="cites"
        treatmentStatus="not_checked"
      />,
    )
    expect(screen.getByText('Invented Statute (Synthetic)')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.queryByText('No adverse treatment found')).toBeNull()
  })

  it('preserves interactive and selected classes when no onSelect is supplied', () => {
    render(
      <AuthorityCard
        title="Invented Interactive Card"
        interactive
        selected
        treatmentStatus="no_adverse"
      />,
    )
    const card = screen
      .getByText('Invented Interactive Card')
      .closest('.ob-card')
    expect(card).toBeTruthy()
    expect(card?.className.split(' ')).toEqual(
      expect.arrayContaining(['ob-card--interactive', 'ob-card--selected']),
    )
    expect(card?.getAttribute('aria-pressed')).toBe('true')
  })

  it('sets aria-pressed false for an unselected selectable card', () => {
    render(
      <AuthorityCard title="Invented Selectable Card" onSelect={() => {}} />,
    )
    const card = screen.getByRole('button', {
      name: 'Invented Selectable Card',
    })
    expect(card.getAttribute('aria-pressed')).toBe('false')
  })
})
