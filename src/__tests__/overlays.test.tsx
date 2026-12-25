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
  AgentPresence,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  DatePicker,
  Dialog,
  DialogContent,
  DialogTitle,
  DockedPanel,
  Input,
  ListRow,
  ObiterMark,
  PersonName,
  Popover,
  PopoverPopup,
  PopoverPositioner,
  PopoverPortal,
  PopoverTrigger,
  Select,
  SidePanel,
  Switch,
  TBody,
  TD,
  TH,
  THead,
  TR,
  Table,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ThemeToggle,
  ToastProvider,
  Toaster,
  clampPanelPosition,
  formerMemberName,
  formatDdMmYyyy,
  parseDdMmYyyy,
  useToast,
} from '../react'

afterEach(cleanup)

describe('forms', () => {
  it('renders labelled inputs with described error state', () => {
    render(
      <Input
        label="Matter name"
        error="Enter a name"
        trailing={<span>$</span>}
      />,
    )
    const input = screen.getByRole('textbox', { name: 'Matter name' })
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(
      (input as HTMLInputElement).getAttribute('aria-describedby'),
    ).toBeTruthy()
    expect(screen.getByText('Enter a name')).toBeDefined()
  })

  it('renders select options and compact size', () => {
    render(
      <Select
        ariaLabel="Filter by category"
        size="compact"
        value="all"
        onValueChange={() => {}}
        options={[
          { value: 'all', label: 'All categories' },
          { value: 'name', label: 'Person name' },
        ]}
      />,
    )
    const trigger = screen.getByRole('combobox', {
      name: 'Filter by category',
    })
    expect(trigger.textContent).toContain('All categories')
  })

  it('toggles switch state', () => {
    const onCheckedChange = vi.fn()
    function Harness() {
      const [checked, setChecked] = useState(true)
      return (
        <Switch
          label="Tag in original"
          checked={checked}
          onCheckedChange={(next) => {
            onCheckedChange(next)
            setChecked(next)
          }}
        >
          Tag in original
        </Switch>
      )
    }
    render(<Harness />)
    const toggle = screen.getByRole('switch', { name: 'Tag in original' })
    expect(toggle.getAttribute('aria-checked')).toBe('true')
    fireEvent.click(toggle)
    expect(onCheckedChange).toHaveBeenCalledWith(false)
    expect(toggle.getAttribute('aria-checked')).toBe('false')
  })

  it('parses and formats dd/mm/yyyy dates and picks days', () => {
    expect(parseDdMmYyyy('29/02/2024')).toBe('2024-02-29')
    expect(parseDdMmYyyy('31/04/2024')).toBeNull()
    expect(formatDdMmYyyy('2026-03-03')).toBe('03/03/2026')
    function Harness() {
      const [value, setValue] = useState('2026-03-03')
      return (
        <DatePicker
          label="Deadline"
          value={value}
          onChange={setValue}
          helperText="Stored as ISO date"
        />
      )
    }
    render(<Harness />)
    const input = screen.getByLabelText('Deadline')
    expect((input as HTMLInputElement).value).toBe('03/03/2026')
    fireEvent.click(
      screen.getByRole('button', { name: 'Choose Deadline date' }),
    )
    expect(
      screen.getByRole('group', { name: 'Deadline date calendar' }),
    ).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: '4 March 2026' }))
    expect((input as HTMLInputElement).value).toBe('04/03/2026')
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(
      screen.getByRole('group', { name: 'Deadline date calendar' }),
    ).toBeDefined()
  })
})

describe('tabs and overlays', () => {
  it('switches tabs', () => {
    render(
      <Tabs defaultValue="all">
        <TabsList aria-label="Filter items">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Needs review</TabsTrigger>
        </TabsList>
        <TabsContent value="all">All items</TabsContent>
        <TabsContent value="pending">Pending items</TabsContent>
      </Tabs>,
    )
    expect(screen.getByText('All items')).toBeDefined()
    fireEvent.click(screen.getByRole('tab', { name: 'Needs review' }))
    expect(screen.getByText('Pending items')).toBeDefined()
  })

  it('renders an open dialog with title and close button', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Export redacted copy</DialogTitle>
          <button type="button">Download</button>
        </DialogContent>
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('heading')).toBeDefined()
    expect(
      within(dialog).getByRole('button', { name: 'Download' }),
    ).toBeDefined()
  })

  it('renders a context menu and popover when open', () => {
    render(
      <>
        <ContextMenu open>
          <ContextMenuTrigger>Trigger</ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Open to the side</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
        <Popover open>
          <PopoverTrigger>More</PopoverTrigger>
          <PopoverPortal>
            <PopoverPositioner>
              <PopoverPopup>Popover content</PopoverPopup>
            </PopoverPositioner>
          </PopoverPortal>
        </Popover>
      </>,
    )
    expect(screen.getByRole('menu')).toBeDefined()
    expect(screen.getByText('Popover content')).toBeDefined()
  })

  it('renders a side panel with footer', () => {
    render(
      <SidePanel
        open
        onOpenChange={() => {}}
        title="Review details"
        footer={<p>Footer</p>}
      >
        <p>Panel body</p>
      </SidePanel>,
    )
    expect(screen.getByRole('dialog')).toBeDefined()
    expect(screen.getByText('Panel body')).toBeDefined()
    expect(screen.getByText('Footer')).toBeDefined()
  })

  it('renders a docked panel with close and clamping helper', () => {
    const onClose = vi.fn()
    render(
      <DockedPanel title="Audit details" onClose={onClose}>
        <p>Audit content</p>
      </DockedPanel>,
    )
    expect(
      screen.getByRole('complementary', { name: 'Audit details' }),
    ).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Close Audit details' }))
    expect(onClose).toHaveBeenCalled()
    expect(
      clampPanelPosition(
        { x: -20, y: 400 },
        { width: 1000, height: 700 },
        { width: 380, height: 480 },
      ),
    ).toEqual({ x: 8, y: 212 })
  })
})

describe('tables, toast, theme and identity', () => {
  it('renders table primitives and list rows', () => {
    render(
      <>
        <Table>
          <THead>
            <TR>
              <TH>File</TH>
              <TH align="end">Decisions</TH>
            </TR>
          </THead>
          <TBody>
            <TR>
              <TD>witness-statement.docx</TD>
              <TD>18 of 21</TD>
            </TR>
          </TBody>
        </Table>
        <ListRow leading={<span>•</span>} trailing={<span>v2</span>}>
          Witness statement
        </ListRow>
      </>,
    )
    expect(screen.getByRole('table')).toBeDefined()
    expect(screen.getByText('witness-statement.docx')).toBeDefined()
    expect(screen.getByText('Witness statement')).toBeDefined()
  })

  it('shows and dismisses a toast', () => {
    function Trigger() {
      const { toast } = useToast()
      return (
        <button
          type="button"
          onClick={() => toast({ title: 'Saved', tone: 'success', timeout: 0 })}
        >
          Toast
        </button>
      )
    }
    render(
      <ToastProvider>
        <Trigger />
        <Toaster />
      </ToastProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Toast' }))
    expect(screen.getByRole('status').textContent).toContain('Saved')
    fireEvent.click(
      screen.getByRole('button', { name: 'Dismiss notification' }),
    )
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('toggles the document theme and persists the choice', () => {
    document.documentElement.setAttribute('data-theme', 'light')
    render(<ThemeToggle />)
    fireEvent.click(
      screen.getByRole('button', { name: 'Switch to dark theme' }),
    )
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(window.localStorage.getItem('obiter.theme.v2')).toBe('dark')
    fireEvent.click(
      screen.getByRole('button', { name: 'Switch to light theme' }),
    )
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })

  it('renders brand, person name and agent presence', () => {
    render(
      <>
        <ObiterMark title="Obiter" />
        <PersonName person={{ name: 'Alex Morgan', formerMember: true }} />
        <AgentPresence state="working" />
      </>,
    )
    expect(screen.getByRole('img', { name: 'Obiter' })).toBeDefined()
    expect(screen.getByText('(former member)')).toBeDefined()
    expect(screen.getByText(/Alex Morgan/)).toBeDefined()
    expect(formerMemberName('Alex Morgan', true)).toBe(
      'Alex Morgan (former member)',
    )
    expect(screen.getByRole('img', { name: 'Heilbron, working' })).toBeDefined()
  })
})
