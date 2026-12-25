import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { useState, type ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import {
  BookOpen,
  Feather,
  FileText,
  Folders,
  House,
  MagnifyingGlass,
  PencilSimple,
  ShareNetwork,
  ShieldCheck,
  User,
} from '../react/icons'
import {
  AccountMenu,
  AppShellLayout,
  BreadcrumbNav,
  CommandPaletteDialog,
  CommandPaletteProvider,
  ContentsFilter,
  ContentsGroup,
  ContentsNote,
  ContentsPanel,
  ContentsRow,
  ContentFrame,
  DocumentTabSaveIndicator,
  DocumentTrackChangesMark,
  ErrorReportingBoundary,
  MatterContents,
  MatterNewItemMenu,
  MatterRow,
  MatterSplitSide,
  MatterSwitcher,
  MattersListContents,
  MatterTabButton,
  MatterTabStrip,
  MatterTabsPane,
  ModuleRow,
  ModuleTabs,
  PagePanelProvider,
  PagePanelToggle,
  PageScaffold,
  PaletteTrigger,
  RedactContents,
  RightSlot,
  RightSlotOutlet,
  RightSlotPortal,
  RightSlotPortalProvider,
  SaveStateMark,
  SearchContents,
  SettingsContents,
  ShellBootLoading,
  ShellError,
  ShellFrame,
  ShellMenuButton,
  ShellMenuPopup,
  ShellNotFound,
  ShellOfflineBanner,
  ShellPermissionDenied,
  ShellQueryError,
  ShortcutHint,
  Sidebar,
  SidebarCollapseToggle,
  SidebarRail,
  TitleBar,
  TitleButton,
  VerifyContents,
  countNote,
  countToneClass,
  formatShortcut,
  initialsOf,
  isTypingTarget,
  matchShellKey,
  matterChoices,
  matterInitials,
  tabAccessibleName,
  useCommandPalette,
  usePaletteActions,
  useShellShortcuts,
  type AccountUser,
  type MatterSummary,
  type MatterTab,
  type PaletteGroup,
  type RightSlotTab,
  type SaveStateLabel,
  type ShellModuleItem,
} from '../react/shell'
import {
  Popover,
  PopoverTrigger,
  PopoverPortal,
} from '../react/primitives/popover'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const user: AccountUser = {
  name: 'Alex Morgan',
  email: 'alex.morgan@obiter.example',
  role: 'owner',
  organisationName: 'Northgate Chambers LLP',
}

const matters: MatterSummary[] = [
  {
    id: 'm1',
    name: 'Foxglove Logistics Ltd',
    clientReference: 'FG-1042',
    updatedAt: '2026-12-18T10:00:00Z',
  },
  {
    id: 'm2',
    name: 'Harrowgate Housing Association',
    clientReference: 'HHA-221',
    updatedAt: '2026-12-17T10:00:00Z',
  },
  {
    id: 'm3',
    name: 'Meadowbank Foods Ltd',
    clientReference: 'MF-088',
    updatedAt: '2026-12-16T10:00:00Z',
  },
]

const modules: ShellModuleItem[] = [
  { id: 'home', label: 'Home', href: '#home', icon: House },
  {
    id: 'matters',
    label: 'Matters',
    href: '#matters',
    icon: Folders,
    count: 3,
  },
  { id: 'search', label: 'Search', href: '#search', icon: MagnifyingGlass },
  { id: 'map', label: 'Map', href: '#map', icon: ShareNetwork },
  {
    id: 'verify',
    label: 'Verify',
    href: '#verify',
    icon: ShieldCheck,
    count: 2,
    alertTone: 'warning',
  },
  {
    id: 'redact',
    label: 'Redact',
    href: '#redact',
    icon: PencilSimple,
    count: 1,
  },
  { id: 'playbooks', label: 'Playbooks', href: '#playbooks', icon: BookOpen },
  { id: 'agent', label: 'Agent', href: '#agent', icon: Feather },
]

const saved: SaveStateLabel = {
  label: 'Saved',
  detail: 'Saved as version 4.',
  indicator: 'none',
  status: 'saved',
}

const unsaved: SaveStateLabel = {
  label: 'Unsaved changes',
  detail: 'The work on screen is not in version 4 yet.',
  indicator: 'dot',
  status: 'unsaved',
}

const warning: SaveStateLabel = {
  label: 'Saved, history needs a reload',
  detail: 'Reload before the next save.',
  indicator: 'warning',
  status: 'blocked',
}

const danger: SaveStateLabel = {
  label: 'Save failed',
  detail: 'Not on the server.',
  indicator: 'danger',
  status: 'failed',
}

const tabs: MatterTab[] = [
  {
    id: 'overview',
    kind: 'overview',
    target: null,
    title: 'Overview',
    preview: false,
  },
  {
    id: 'document:doc-1',
    kind: 'document',
    target: 'doc-1',
    title: 'Service agreement.docx',
    preview: false,
  },
  {
    id: 'document:doc-2',
    kind: 'document',
    target: 'doc-2',
    title: 'Witness statement.pdf',
    preview: true,
  },
  {
    id: 'verify',
    kind: 'verify',
    target: null,
    title: 'Verify',
    preview: false,
  },
]

const statuses = {
  'doc-1': { save: unsaved, trackChanges: true },
  'doc-2': { save: warning, trackChanges: false },
}

const paletteGroups: PaletteGroup[] = [
  {
    id: 'matters',
    label: 'Recent matters',
    rows: [
      {
        id: 'm1',
        label: 'Foxglove Logistics Ltd',
        hint: 'Matter · FG-1042',
        href: '#m1',
      },
      { id: 'm2', label: 'Harrowgate Housing Association', hint: 'Matter' },
    ],
  },
  {
    id: 'commands',
    label: 'Commands',
    rows: [
      { id: 'toggle', label: 'Toggle sidebar', shortcut: 'Ctrl+\\' },
      { id: 'disabled', label: 'Disabled command', disabled: true },
    ],
  },
]

function shellActions(overrides = {}) {
  return {
    onAccountSettings: vi.fn(),
    onSendFeedback: vi.fn(),
    onWelcomeGuide: vi.fn(),
    onSignOut: vi.fn(),
    ...overrides,
  }
}

describe('ContentFrame, PageScaffold and PagePanel', () => {
  it('renders default and compact page scaffolds with actions', () => {
    const { rerender } = render(
      <PageScaffold
        title="Matters"
        eyebrow="Northgate Chambers LLP"
        description="Invented matters only."
        actions={<button type="button">New matter</button>}
      >
        <p>Body content</p>
      </PageScaffold>,
    )
    expect(
      screen.getByRole('heading', { level: 1, name: 'Matters' }),
    ).toBeDefined()
    expect(screen.getByText('Northgate Chambers LLP')).toBeDefined()
    expect(screen.getByText('Invented matters only.')).toBeDefined()
    expect(screen.getByRole('button', { name: 'New matter' })).toBeDefined()

    rerender(
      <PageScaffold compact title="Service agreement" eyebrow="Matter M-1">
        <p>Compact body</p>
      </PageScaffold>,
    )
    expect(
      screen.getByRole('heading', { level: 1, name: 'Service agreement' }),
    ).toBeDefined()
    expect(screen.getByText('Matter M-1')).toBeDefined()
  })

  it('renders ContentFrame children', () => {
    render(<ContentFrame>Framed</ContentFrame>)
    expect(screen.getByText('Framed').className).toBe('ob-content-frame')
  })

  it('toggles the page panel through provider state', () => {
    const toggle = vi.fn()
    const { rerender } = render(
      <PagePanelProvider
        panel={{
          name: 'contents',
          expanded: true,
          controls: 'contents-id',
          toggle,
        }}
      >
        <PagePanelToggle />
        <PagePanelToggle site="panel" />
      </PagePanelProvider>,
    )
    const hide = screen.getByRole('button', { name: 'Hide contents' })
    expect(hide.getAttribute('aria-controls')).toBe('contents-id')
    expect(hide.getAttribute('aria-expanded')).toBe('true')
    expect(
      screen.getAllByRole('button', { name: 'Hide contents' }),
    ).toHaveLength(1)
    fireEvent.click(hide)
    expect(toggle).toHaveBeenCalledTimes(1)

    rerender(
      <PagePanelProvider
        panel={{
          name: 'contents',
          expanded: false,
          controls: 'contents-id',
          toggle,
        }}
      >
        <PagePanelToggle />
        <PagePanelToggle site="panel" />
      </PagePanelProvider>,
    )
    expect(screen.getByRole('button', { name: 'Show contents' })).toBeDefined()
    expect(
      screen.getAllByRole('button', { name: 'Show contents' }),
    ).toHaveLength(1)
  })
})

describe('Sidebar, rail and rows', () => {
  it('renders expanded and rail navigation with current state', () => {
    const onCollapse = vi.fn()
    const onExpand = vi.fn()
    render(
      <>
        <Sidebar
          id="sidebar"
          label="Workspace test"
          orgName="Northgate Chambers LLP"
          modules={modules}
          section="matters"
          recentMatters={matters}
          currentMatterId="m1"
          user={user}
          accountActions={shellActions()}
          onCollapse={onCollapse}
          onOpenSettings={() => {}}
          onSelectMatter={() => {}}
        />
        <SidebarRail
          id="rail"
          label="Workspace rail test"
          modules={modules}
          section="verify"
          user={user}
          accountActions={shellActions()}
          onExpand={onExpand}
          onHome={() => {}}
          onOpenSettings={() => {}}
          isMac={false}
        />
      </>,
    )
    const sidebar = screen.getByRole('complementary', {
      name: 'Workspace test',
    })
    expect(within(sidebar).getByText('Northgate Chambers LLP')).toBeDefined()
    const current = within(sidebar).getByRole('link', { name: /Matters/ })
    expect(current.getAttribute('aria-current')).toBe('page')
    expect(current.getAttribute('title')).toBe('3 active')
    expect(
      within(sidebar)
        .getByRole('link', {
          name: /Foxglove Logistics Ltd/,
        })
        .getAttribute('aria-current'),
    ).toBe('page')
    fireEvent.click(within(sidebar).getByLabelText('Collapse sidebar'))
    expect(onCollapse).toHaveBeenCalledTimes(1)

    const rail = screen.getByRole('navigation', {
      name: 'Workspace rail test',
    })
    expect(
      within(rail)
        .getByRole('link', { name: /Verify/ })
        .getAttribute('aria-current'),
    ).toBe('page')
    fireEvent.click(within(rail).getByLabelText('Expand sidebar'))
    expect(onExpand).toHaveBeenCalledTimes(1)
  })

  it('renders rail actions as buttons with expanded and controls state', () => {
    const onClick = vi.fn()
    render(
      <SidebarCollapseToggle
        expanded={false}
        onToggle={onClick}
        side="right"
      />,
    )
    const toggle = screen.getByRole('button', { name: 'Expand sidebar' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(toggle)
    expect(onClick).toHaveBeenCalled()
  })

  it('formats counts, tones, initials and matter rows', () => {
    expect(countNote('Matters', 2)).toBe('2 active')
    expect(countNote('Verify', 1)).toBe('1 unresolved finding')
    expect(countNote('Redact', 2)).toBe('2 waiting')
    expect(countNote('Search', 0)).toBeNull()
    expect(countToneClass('Verify', 'warning')).toBe('is-warning')
    expect(countToneClass('Redact')).toBe('is-info')
    expect(initialsOf('Alex Morgan')).toBe('AM')
    expect(matterInitials(matters[0]!)).toBe('FG')
    render(
      <>
        <ModuleRow
          label="Matters"
          href="#matters"
          icon={Folders}
          count={3}
          current
        />
        <MatterRow matter={matters[0]!} current href="#m1" onClick={() => {}} />
      </>,
    )
    const moduleRow = screen.getByRole('link', { name: /Matters/ })
    expect(moduleRow.textContent).toContain('3')
    expect(
      screen.getByRole('link', { name: /Foxglove Logistics Ltd/ }).textContent,
    ).toContain('FG-1042')
  })
})

describe('Title bar, module tabs and matter switcher', () => {
  it('renders sidebar chrome with back, forward, focus and breadcrumb', () => {
    const onBack = vi.fn()
    const onForward = vi.fn()
    const onExit = vi.fn()
    render(
      <TitleBar
        platform="web"
        chrome="sidebar"
        focusMode
        onExitFocusMode={onExit}
        onBack={onBack}
        onForward={onForward}
        orgName="Northgate Chambers LLP"
        trail={[
          { label: 'Matters', href: '#matters' },
          { label: 'Foxglove Logistics Ltd' },
        ]}
        showSearch={false}
        isMac={false}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Leave focus mode' }))
    expect(onExit).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(onBack).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Forward' }))
    expect(onForward).toHaveBeenCalled()
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    expect(
      within(nav).getByRole('link', { name: 'Northgate Chambers LLP' }),
    ).toBeDefined()
    expect(within(nav).getByRole('link', { name: 'Matters' })).toBeDefined()
    expect(within(nav).getByText('Foxglove Logistics Ltd')).toBeDefined()
    expect(screen.queryByRole('button', { name: /Search Obiter/ })).toBeNull()
  })

  it('renders tabs and clean title bars with menus and actions', () => {
    const onSelectMatter = vi.fn()
    render(
      <>
        <TitleBar
          platform="web"
          chrome="tabs"
          me={user}
          section="matters"
          modules={modules}
          matterName="Foxglove Logistics Ltd"
          currentMatterId="m1"
          matters={matters}
          onSelectMatter={onSelectMatter}
          onAllMatters={() => {}}
          detail="FG-1042"
          detailModuleId="matters"
          onOpenPalette={() => {}}
          accountActions={shellActions()}
          isMac={false}
        />
        <TitleBar
          platform="web"
          chrome="clean"
          me={user}
          orgName="Northgate Chambers LLP"
          trail={[
            { label: 'Matters', href: '#matters' },
            { label: 'Foxglove Logistics Ltd' },
          ]}
          menu={
            <ShellMenuButton
              modules={modules}
              section="matters"
              recentMatters={matters.slice(0, 2)}
              currentMatterId="m1"
              accountName={user.name}
              onSignOut={() => {}}
              themeToggle={false}
            />
          }
          breadcrumbLabel="Clean breadcrumb"
          onOpenPalette={() => {}}
          isMac={false}
        />
      </>,
    )
    const tabsNav = screen.getByRole('navigation', { name: 'Modules' })
    expect(
      within(tabsNav)
        .getByRole('link', { name: /Matters/ })
        .getAttribute('aria-current'),
    ).toBe('page')
    expect(within(tabsNav).getByText('FG-1042')).toBeDefined()
    expect(
      screen.getByRole('button', {
        name: 'Switch matter, current matter Foxglove Logistics Ltd',
      }),
    ).toBeDefined()
    expect(
      screen.getByRole('navigation', { name: 'Clean breadcrumb' }),
    ).toBeDefined()
    expect(
      screen.getByRole('button', { name: 'Open Obiter menu' }),
    ).toBeDefined()
  })

  it('renders standalone ModuleTabs and BreadcrumbNav', () => {
    render(
      <>
        <ModuleTabs
          label="Test modules"
          modules={modules}
          section="verify"
          detail="Source title"
          detailModuleId="verify"
        />
        <BreadcrumbNav
          label="Test breadcrumb"
          orgName="Northgate Chambers LLP"
          trail={[{ label: 'Home' }]}
        />
      </>,
    )
    const nav = screen.getByRole('navigation', { name: 'Test modules' })
    expect(
      within(nav)
        .getByRole('link', { name: /Verify/ })
        .getAttribute('aria-current'),
    ).toBe('page')
    expect(within(nav).getByText('Source title')).toBeDefined()
    expect(
      screen.getByRole('navigation', { name: 'Test breadcrumb' }),
    ).toBeDefined()
  })

  it('filters matter choices and switches matters', () => {
    expect(matterChoices(matters, '', 'm1').map((m) => m.id)).toEqual([
      'm1',
      'm2',
      'm3',
    ])
    expect(matterChoices(matters, 'harrow', 'm1').map((m) => m.id)).toEqual([
      'm2',
    ])
    expect(matterChoices(matters, 'foxglove', 'm1')).toEqual([])
    const onSelect = vi.fn()
    render(
      <MatterSwitcher
        matterId="m1"
        matterName="Foxglove Logistics Ltd"
        matters={matters}
        onSelectMatter={onSelect}
        onAllMatters={() => {}}
      />,
    )
    const trigger = screen.getByRole('button', {
      name: 'Switch matter, current matter Foxglove Logistics Ltd',
    })
    fireEvent.click(trigger)
    const filter = screen.getByRole('textbox', { name: 'Filter matters' })
    fireEvent.change(filter, { target: { value: 'harrow' } })
    expect(screen.getByRole('menuitem', { name: /Harrowgate/ })).toBeDefined()
    fireEvent.click(screen.getByRole('menuitem', { name: /Harrowgate/ }))
    expect(onSelect).toHaveBeenCalledWith('m2')
  })
})

describe('Contents panel and sections', () => {
  it('renders contents panel and invokes overlay dismiss when a link is clicked', () => {
    const onDismiss = vi.fn()
    render(
      <ContentsPanel
        id="contents"
        label="Matter contents"
        title="Foxglove Logistics Ltd"
        overlay
        onDismiss={onDismiss}
      >
        <a href="#document">Document link</a>
      </ContentsPanel>,
    )
    const aside = screen.getByRole('complementary', { name: 'Matter contents' })
    expect(within(aside).getByText('Foxglove Logistics Ltd')).toBeDefined()
    fireEvent.click(within(aside).getByRole('link', { name: 'Document link' }))
    expect(onDismiss).toHaveBeenCalled()
  })

  it('renders filters, rows, groups and notes', () => {
    const onChange = vi.fn()
    render(
      <>
        <ContentsFilter
          label="Filter matters"
          options={[
            { id: 'active', label: 'Active' },
            { id: 'all', label: 'All' },
          ]}
          value="active"
          onChange={onChange}
        />
        <ContentsGroup title="Group" count={2}>
          <ContentsRow label="Document" href="#doc" current />
          <ContentsRow label="Button row" onClick={() => {}} />
          <ContentsNote>No documents yet.</ContentsNote>
        </ContentsGroup>
      </>,
    )
    const group = screen.getByRole('group', { name: 'Filter matters' })
    expect(
      within(group)
        .getByRole('button', { name: 'Active' })
        .getAttribute('aria-pressed'),
    ).toBe('true')
    fireEvent.click(within(group).getByRole('button', { name: 'All' }))
    expect(onChange).toHaveBeenCalledWith('all')
    expect(
      screen
        .getByRole('link', { name: 'Document' })
        .getAttribute('aria-current'),
    ).toBe('page')
    expect(screen.getByRole('button', { name: 'Button row' })).toBeDefined()
    expect(screen.getByText('No documents yet.')).toBeDefined()
  })

  it('renders matters list, matter contents and section lists', () => {
    const onFilter = vi.fn()
    const onSelect = vi.fn()
    render(
      <>
        <MattersListContents
          activeFilter="active"
          onFilterChange={onFilter}
          recent={[
            {
              id: 'm1',
              label: 'Foxglove Logistics Ltd',
              meta: 'FG-1042',
              href: '#m1',
            },
          ]}
          onSelectMatter={onSelect}
        />
        <MatterContents
          documents={[
            {
              id: 'd1',
              label: 'Service agreement.docx',
              href: '#d1',
              current: true,
            },
          ]}
          checks={[
            {
              id: 'c1',
              label: 'Verify · flagged',
              meta: '2',
              tone: 'warning',
              href: '#c1',
            },
          ]}
        />
        <VerifyContents
          groups={[
            {
              id: 'v1',
              title: 'Needs attention',
              count: 1,
              rows: [
                {
                  id: 'r1',
                  label: 'Matter',
                  meta: 'flagged',
                  tone: 'danger',
                  href: '#v1',
                },
              ],
              more: '1 more',
            },
          ]}
        />
        <RedactContents groups={[]} empty />
        <SearchContents recent={['duty of care']} onSelectSearch={onSelect} />
        <SettingsContents
          sections={[
            {
              id: 'account',
              label: 'Account',
              icon: <User size={16} aria-hidden />,
              href: '#account',
            },
          ]}
          currentId="account"
          onSelectSection={onSelect}
        />
        <MatterContents documentsLoading documents={[]} />
      </>,
    )
    expect(screen.getByText('FG-1042')).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'All' }))
    expect(onFilter).toHaveBeenCalledWith('all')
    expect(
      screen.getByRole('link', { name: 'Service agreement.docx' }),
    ).toBeDefined()
    expect(screen.getByText('Verify · flagged')).toBeDefined()
    expect(screen.getByText('1 more')).toBeDefined()
    expect(screen.getByText('No redaction runs yet.')).toBeDefined()
    expect(screen.getByRole('link', { name: 'duty of care' })).toBeDefined()
    const settings = screen.getByRole('navigation', {
      name: 'Settings sections',
    })
    expect(
      within(settings)
        .getByRole('link', { name: 'Account' })
        .getAttribute('aria-current'),
    ).toBe('page')
  })

  it('shows loading, error and empty states for verify and redact contents', () => {
    const { rerender } = render(<VerifyContents groups={[]} loading />)
    expect(document.querySelector('.ob-skeleton')).not.toBeNull()
    rerender(<VerifyContents groups={[]} error="Failed" />)
    expect(
      screen.getByText('Verify runs could not be loaded. Try again.'),
    ).toBeDefined()
    rerender(<VerifyContents groups={[]} />)
    expect(screen.getByText('No Verify runs yet.')).toBeDefined()
    rerender(<RedactContents groups={[]} error="Failed" />)
    expect(
      screen.getByText('Redaction runs could not be loaded. Try again.'),
    ).toBeDefined()
  })
})

describe('Document tabs, save indicators and splits', () => {
  it('renders tab names, previews, save states and track changes', () => {
    expect(tabAccessibleName(tabs[1]!, statuses['doc-1']!)).toBe(
      'Service agreement.docx, Unsaved changes',
    )
    expect(tabAccessibleName(tabs[1]!, null)).toBe('Service agreement.docx')
    render(
      <>
        <MatterTabButton
          tab={tabs[0]!}
          active={false}
          status={null}
          onSelect={() => {}}
          isMac={false}
        />
        <MatterTabButton
          tab={tabs[1]!}
          active
          status={statuses['doc-1']}
          onSelect={() => {}}
          onClose={() => {}}
          isMac={false}
        />
        <MatterTabButton
          tab={tabs[2]!}
          active={false}
          status={statuses['doc-2']}
          onSelect={() => {}}
          onClose={() => {}}
          isMac={false}
        />
      </>,
    )
    expect(screen.getByRole('button', { name: /Overview/ })).toBeDefined()
    const active = screen.getByRole('button', {
      name: 'Service agreement.docx, Unsaved changes',
    })
    expect(active.getAttribute('aria-current')).toBe('page')
    expect(
      screen.getByRole('button', { name: 'Close Service agreement.docx' }),
    ).toBeDefined()
    expect(screen.getByRole('img', { name: 'Unsaved changes' })).toBeDefined()
    expect(
      screen.getByRole('img', { name: 'Saved, history needs a reload' }),
    ).toBeDefined()
  })

  it('renders save state marks and track changes mark', () => {
    render(
      <>
        <SaveStateMark state={saved} />
        <SaveStateMark state={unsaved} />
        <SaveStateMark state={warning} />
        <SaveStateMark state={danger} />
        <DocumentTabSaveIndicator state={unsaved} />
        <DocumentTabSaveIndicator state={saved} />
        <DocumentTrackChangesMark trackChanges />
      </>,
    )
    expect(screen.getByRole('img', { name: 'Unsaved changes' })).toBeDefined()
    expect(screen.getByText('Track changes on')).toBeDefined()
    expect(
      document.querySelector('[data-save-indicator="warning"]'),
    ).not.toBeNull()
    expect(
      document.querySelector('[data-save-indicator="danger"]'),
    ).not.toBeNull()
  })

  it('renders the matter tab strip with statuses, presence, compact mode and split controls', () => {
    const onSelect = vi.fn()
    const onClose = vi.fn()
    const onOpenToSide = vi.fn()
    const onCloseSide = vi.fn()
    render(
      <>
        <MatterTabStrip
          tabs={tabs}
          activeId="document:doc-1"
          statuses={statuses}
          canManageDocuments
          presence={
            <span role="img" aria-label="Alex Morgan, viewing">
              AM
            </span>
          }
          onSelectTab={onSelect}
          onCloseTab={onClose}
          onOpenToSide={onOpenToSide}
          onCloseSide={onCloseSide}
          onDeleteDocument={() => {}}
          onNewDocument={() => {}}
          onUploadDocuments={() => {}}
          onVerify={() => {}}
          onRedact={() => {}}
          isMac={false}
        />
        <MatterTabStrip
          tabs={tabs}
          activeId="document:doc-1"
          statuses={statuses}
          compact
          onSelectTab={onSelect}
          onCloseTab={onClose}
          onNewDocument={() => {}}
          onUploadDocuments={() => {}}
          onVerify={() => {}}
          onRedact={() => {}}
          isMac={false}
        />
      </>,
    )
    expect(screen.getAllByText('Track changes on').length).toBeGreaterThan(0)
    expect(
      screen.getByRole('img', { name: 'Alex Morgan, viewing' }),
    ).toBeDefined()
    const group = screen.getByRole('group', { name: 'Open in this matter' })
    fireEvent.click(
      within(group).getByRole('button', {
        name: 'Close Witness statement.pdf',
      }),
    )
    expect(onClose).toHaveBeenCalledWith('document:doc-2')
    fireEvent.click(
      screen.getByRole('button', { name: 'Open a document to the side' }),
    )
    expect(onOpenToSide).toHaveBeenCalledWith('document:doc-2')
    expect(screen.getByRole('button', { name: /4 open/ })).toBeDefined()
    expect(
      screen.getAllByRole('button', { name: 'New in this matter' }).length,
    ).toBeGreaterThan(0)
  })

  it('offers new item actions from the menu and keyboard accelerators', () => {
    const onNewDocument = vi.fn()
    const onVerify = vi.fn()
    render(
      <MatterNewItemMenu
        activeDocumentName="Service agreement.docx"
        onNewDocument={onNewDocument}
        onUploadDocuments={() => {}}
        onVerify={onVerify}
        onRedact={() => {}}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'New in this matter' }))
    expect(
      screen.getByRole('menuitem', { name: /Blank document/ }),
    ).toBeDefined()
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'v' })
    expect(onVerify).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'New in this matter' }))
    fireEvent.click(screen.getByRole('menuitem', { name: /Blank document/ }))
    expect(onNewDocument).toHaveBeenCalled()
  })

  it('renders split pane with divider keyboard, side header and drop target', () => {
    const onClose = vi.fn()
    const onSwap = vi.fn()
    const onSplitChange = vi.fn()
    const onDrop = vi.fn()
    render(
      <>
        <MatterTabsPane
          strip={<div>Tab strip</div>}
          side={
            <MatterSplitSide
              title="Witness statement.pdf"
              versionLabel="version 2"
              onClose={onClose}
              onSwap={onSwap}
            >
              <p>Read only document body</p>
            </MatterSplitSide>
          }
          split={50}
          onSplitChange={onSplitChange}
          dropActive
          onDrop={onDrop}
        >
          <p>Primary document body</p>
        </MatterTabsPane>
      </>,
    )
    expect(screen.getByText('Tab strip')).toBeDefined()
    expect(screen.getByText('Read only document body')).toBeDefined()
    const separator = screen.getByRole('separator', {
      name: 'Resize split view',
    })
    separator.focus()
    fireEvent.keyDown(separator, { key: 'ArrowRight' })
    expect(onSplitChange).toHaveBeenCalledWith(52)
    fireEvent.click(screen.getByRole('button', { name: 'Swap sides' }))
    expect(onSwap).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Close split view' }))
    expect(onClose).toHaveBeenCalled()
    const drop = screen.getByRole('button', { name: 'Open to the side' })
    fireEvent.drop(drop)
    expect(onDrop).toHaveBeenCalled()
  })

  it('renders split side loading and empty states', () => {
    const { rerender } = render(
      <MatterSplitSide
        title="Document"
        versionLabel="version 1"
        onClose={() => {}}
        loading
      />,
    )
    expect(document.querySelector('.ob-skeleton')).not.toBeNull()
    rerender(
      <MatterSplitSide
        title="Document"
        versionLabel="version 1"
        onClose={() => {}}
      />,
    )
    expect(
      screen.getByText('Open a document to the side to compare it here.'),
    ).toBeDefined()
  })
})

describe('Command palette, menus, account and right slot', () => {
  it('filters, navigates and selects palette rows by keyboard', () => {
    const onClose = vi.fn()
    const onSelect = vi.fn()
    render(
      <CommandPaletteDialog
        open
        groups={paletteGroups}
        onClose={onClose}
        onSelect={onSelect}
        isMac={false}
      />,
    )
    const input = screen.getByRole('combobox', { name: 'Search Obiter' })
    expect(input.getAttribute('aria-expanded')).toBe('true')
    expect(
      screen.getByRole('option', { name: /Foxglove Logistics Ltd/ }),
    ).toBeDefined()
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(input.getAttribute('aria-activedescendant')).toContain('m2')
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(input.getAttribute('aria-activedescendant')).toContain('toggle')
    fireEvent.keyDown(input, { key: 'ArrowUp' })
    expect(input.getAttribute('aria-activedescendant')).toContain('m2')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'm2' }))
    expect(onClose).toHaveBeenCalled()

    fireEvent.change(input, { target: { value: 'no such result' } })
    expect(screen.getByText('No matches for “no such result”.')).toBeDefined()
  })

  it('honours disabled rows and external query control', () => {
    const onSelect = vi.fn()
    function Controlled() {
      const [query, setQuery] = useState('disabled')
      return (
        <CommandPaletteDialog
          open
          groups={paletteGroups}
          query={query}
          onQueryChange={setQuery}
          onClose={() => {}}
          onSelect={onSelect}
        />
      )
    }
    render(<Controlled />)
    const input = screen.getByRole('combobox', { name: 'Search Obiter' })
    const option = screen.getByRole('option', { name: /Disabled command/ })
    expect(option.getAttribute('aria-disabled')).toBe('true')
    fireEvent.click(option)
    expect(onSelect).not.toHaveBeenCalled()
    fireEvent.change(input, { target: { value: 'toggle' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'toggle' }),
    )
  })

  it('provides palette actions through context and opens from the trigger', () => {
    const open = vi.fn()
    const feedback = vi.fn()
    const welcomeGuide = vi.fn()
    function Harness() {
      const actions = usePaletteActions()
      const openPalette = useCommandPalette()
      return (
        <>
          <PaletteTrigger variant="sidebar" isMac={false} />
          <button type="button" onClick={() => actions.feedback()}>
            Feedback
          </button>
          <button type="button" onClick={() => actions.welcomeGuide()}>
            Guide
          </button>
          <button type="button" onClick={() => openPalette(null)}>
            Open
          </button>
        </>
      )
    }
    render(
      <CommandPaletteProvider actions={{ open, feedback, welcomeGuide }}>
        <Harness />
      </CommandPaletteProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: /Search Obiter/ }))
    expect(open).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: 'Feedback' }))
    fireEvent.click(screen.getByRole('button', { name: 'Guide' }))
    fireEvent.click(screen.getByRole('button', { name: 'Open' }))
    expect(feedback).toHaveBeenCalled()
    expect(welcomeGuide).toHaveBeenCalled()
    expect(open).toHaveBeenCalledTimes(2)
  })

  it('falls back to onOpen when no palette provider wraps the trigger', () => {
    const onOpen = vi.fn()
    render(<PaletteTrigger variant="title-bar" isMac={false} onOpen={onOpen} />)
    fireEvent.click(screen.getByRole('button', { name: /Search Obiter/ }))
    expect(onOpen).toHaveBeenCalled()
  })

  it('renders account menu trigger, loading skeleton and menu actions', () => {
    const actions = shellActions()
    const { rerender } = render(<AccountMenu loading />)
    expect(document.querySelector('.ob-skeleton')).not.toBeNull()
    rerender(<AccountMenu user={user} platform="desktop" actions={actions} />)
    const trigger = screen.getByRole('button', {
      name: 'Account menu, AM (Alex Morgan)',
    })
    fireEvent.click(trigger)
    const accountMenu = screen.getByRole('menu')
    expect(within(accountMenu).getByText('Obiter · Desktop')).toBeDefined()
    fireEvent.click(
      within(accountMenu).getByRole('menuitem', { name: 'Send feedback' }),
    )
    expect(actions.onSendFeedback).toHaveBeenCalled()
  })

  it('renders shell menu popup content and menu button', () => {
    const onSignOut = vi.fn()
    render(
      <Popover open>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverPortal>
          <ShellMenuPopup
            modules={modules}
            section="matters"
            recentMatters={matters.slice(0, 2)}
            currentMatterId="m1"
            accountName={user.name}
            onSignOut={onSignOut}
            themeToggle={false}
          />
        </PopoverPortal>
      </Popover>,
    )
    expect(screen.getByRole('dialog', { name: 'Obiter menu' })).toBeDefined()
    expect(
      screen.getAllByRole('link', { name: /Matters/ }).length,
    ).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(onSignOut).toHaveBeenCalled()
    cleanup()
    render(
      <ShellMenuButton
        modules={modules}
        section="matters"
        recentMatters={matters.slice(0, 2)}
        accountName={user.name}
        onSignOut={onSignOut}
        themeToggle={false}
      />,
    )
    expect(
      screen.getByRole('button', { name: 'Open Obiter menu' }),
    ).toBeDefined()
  })

  it('renders right slot tabs, single-tab panel and portal outlet', () => {
    const onTabChange = vi.fn()
    const rightTabs: RightSlotTab[] = [
      {
        id: 'agent',
        label: 'Agent',
        icon: Feather,
        content: <p>Agent content</p>,
      },
      {
        id: 'comments',
        label: 'Comments',
        icon: FileText,
        content: <p>Comments content</p>,
      },
    ]
    const { rerender } = render(
      <RightSlot tabs={rightTabs} tab="agent" onTabChange={onTabChange} />,
    )
    expect(
      screen.getByRole('complementary', { name: 'Agent panel' }),
    ).toBeDefined()
    expect(screen.getByText('Agent content')).toBeDefined()
    fireEvent.click(screen.getByRole('tab', { name: 'Comments' }))
    expect(onTabChange).toHaveBeenCalledWith('comments')

    rerender(
      <RightSlot
        tabs={[rightTabs[0]!]}
        tab="agent"
        onTabChange={onTabChange}
      />,
    )
    expect(screen.queryByRole('tab')).toBeNull()
    expect(screen.getByText('Agent content')).toBeDefined()

    render(
      <RightSlotPortalProvider>
        <RightSlotOutlet tab="comments" />
        <RightSlotPortal tab="comments">
          <p>Portalled comment</p>
        </RightSlotPortal>
      </RightSlotPortalProvider>,
    )
    expect(screen.getByText('Portalled comment')).toBeDefined()
    expect(screen.getByText('Opening the document…')).toBeDefined()
  })
})

describe('Shell frame, states and error boundary', () => {
  it('renders ShellFrame shell chrome and toggles with keyboard shortcuts', () => {
    const onOpenPalette = vi.fn()
    const onNavigate = vi.fn()
    const onOpenSettings = vi.fn()
    render(
      <ShellFrame
        platform="web"
        me={user}
        modules={modules}
        section="matters"
        trail={[
          { label: 'Matters', href: '#matters' },
          { label: 'Foxglove Logistics Ltd' },
        ]}
        matterName="Foxglove Logistics Ltd"
        currentMatterId="m1"
        matters={matters}
        recentMatters={matters}
        contentsLabel="Matter contents"
        contentsTitle="Foxglove Logistics Ltd"
        contents={<p>Contents body</p>}
        rightSlot={<p>Right panel body</p>}
        onNavigate={onNavigate}
        onOpenPalette={onOpenPalette}
        onOpenSettings={onOpenSettings}
        accountActions={shellActions()}
        sidebarLabel="Workspace frame test"
        breadcrumbLabel="Frame breadcrumb"
        landmark={false}
        isMac={false}
      >
        <div>
          <PageScaffold compact title="Page title">
            <p>Page body</p>
          </PageScaffold>
        </div>
      </ShellFrame>,
    )
    expect(
      screen.getByRole('complementary', { name: 'Workspace frame test' }),
    ).toBeDefined()
    expect(
      screen.getByRole('complementary', { name: 'Matter contents' }),
    ).toBeDefined()
    expect(screen.getByText('Contents body')).toBeDefined()
    expect(screen.getByText('Page body')).toBeDefined()
    expect(screen.queryByRole('main')).toBeNull()
    const frameSidebar = screen.getByRole('complementary', {
      name: 'Workspace frame test',
    })
    fireEvent.click(
      within(frameSidebar).getByRole('button', { name: /Search Obiter/ }),
    )
    expect(onOpenPalette).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(window, { key: '\\', ctrlKey: true })
    expect(
      screen.queryByRole('complementary', { name: 'Workspace frame test' }),
    ).toBeNull()
    expect(
      screen.getByRole('navigation', { name: 'Workspace frame test' }),
    ).toBeDefined()
    fireEvent.keyDown(window, { key: '\\', ctrlKey: true })
    expect(
      screen.getByRole('complementary', { name: 'Workspace frame test' }),
    ).toBeDefined()

    fireEvent.keyDown(window, { key: '.', ctrlKey: true })
    expect(
      screen.getByRole('button', { name: 'Leave focus mode' }),
    ).toBeDefined()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(
      screen.queryByRole('button', { name: 'Leave focus mode' }),
    ).toBeNull()

    fireEvent.keyDown(window, { key: 'j', ctrlKey: true })
    expect(screen.getByText('Right panel body')).toBeDefined()
    fireEvent.keyDown(window, { key: 'j', ctrlKey: true })
    expect(screen.queryByText('Right panel body')).toBeNull()

    fireEvent.keyDown(window, { key: 'g' })
    fireEvent.keyDown(window, { key: 'm' })
    expect(onNavigate).toHaveBeenCalledWith('#matters')
  })

  it('shows contents overlay on narrow screens and restores focus on Escape', async () => {
    const original = window.matchMedia
    window.matchMedia = (query: string) =>
      ({
        matches: query.includes('1023'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList
    try {
      render(
        <ShellFrame
          modules={modules}
          me={user}
          contentsLabel="Matter contents"
          contents={<p>Overlay contents</p>}
          sidebarLabel="Workspace narrow test"
          landmark={false}
        >
          <PageScaffold compact title="Narrow page">
            <p>Narrow body</p>
          </PageScaffold>
        </ShellFrame>,
      )
      expect(
        screen.queryByRole('complementary', { name: 'Matter contents' }),
      ).toBeNull()
      const show = screen.getByRole('button', { name: 'Show Matter contents' })
      fireEvent.click(show)
      const panel = screen.getByRole('complementary', {
        name: 'Matter contents',
      })
      expect(panel.className).toContain('ob-shell-contents--overlay')
      expect(
        screen.getByRole('button', { name: 'Close contents' }),
      ).toBeDefined()
      await act(async () => {
        fireEvent.keyDown(window, { key: 'Escape' })
      })
      expect(
        screen.queryByRole('complementary', { name: 'Matter contents' }),
      ).toBeNull()
    } finally {
      window.matchMedia = original
    }
  })

  it('renders AppShellLayout loading, auth routes and shell frame', () => {
    const { rerender } = render(
      <AppShellLayout loading modules={modules}>
        <p>Child</p>
      </AppShellLayout>,
    )
    expect(screen.getByText('Checking your session…')).toBeDefined()
    expect(screen.queryByText('Child')).toBeNull()
    rerender(
      <AppShellLayout authRoute modules={modules}>
        <p>Auth child</p>
      </AppShellLayout>,
    )
    expect(screen.getByText('Auth child')).toBeDefined()
    rerender(
      <AppShellLayout modules={modules} me={user} sidebarLabel="App shell test">
        <p>Shell child</p>
      </AppShellLayout>,
    )
    expect(screen.getByRole('main')).toBeDefined()
    expect(screen.getByText('Shell child')).toBeDefined()
  })

  it('renders shell states, retry actions and error boundary', () => {
    const onRetry = vi.fn()
    const { rerender } = render(<ShellOfflineBanner offline />)
    expect(screen.getByRole('status').textContent).toContain('You are offline')
    rerender(<ShellOfflineBanner offline={false} />)
    expect(screen.queryByRole('status')).toBeNull()

    rerender(<ShellBootLoading />)
    expect(screen.getByRole('status').textContent).toContain(
      'Checking your session',
    )

    rerender(<ShellNotFound showMattersLink />)
    expect(
      screen.getByRole('heading', { name: 'We cannot find that page' }),
    ).toBeDefined()
    expect(
      screen.getByRole('link', { name: 'Open your matters' }),
    ).toBeDefined()

    rerender(<ShellNotFound entity="matter" />)
    expect(
      screen.getByRole('heading', { name: 'This matter does not exist' }),
    ).toBeDefined()

    rerender(
      <ShellQueryError
        label="document"
        message="Request failed."
        backAction={<button type="button">Go back</button>}
      />,
    )
    expect(
      screen.getByRole('heading', {
        name: 'This document could not be loaded',
      }),
    ).toBeDefined()
    expect(screen.getByRole('button', { name: 'Go back' })).toBeDefined()

    rerender(<ShellPermissionDenied showMattersLink />)
    expect(
      screen.getByRole('heading', {
        name: 'You do not have access to this page',
      }),
    ).toBeDefined()

    rerender(<ShellError onRetry={onRetry} />)
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalled()
    rerender(<ShellError failure="not-found" />)
    expect(
      screen.getByRole('heading', { name: 'We cannot find that page' }),
    ).toBeDefined()
    rerender(<ShellError failure="forbidden" />)
    expect(
      screen.getByRole('heading', {
        name: 'You do not have access to this page',
      }),
    ).toBeDefined()

    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const onError = vi.fn()
    function Broken(): ReactNode {
      throw new Error('Synthetic failure')
    }
    rerender(
      <ErrorReportingBoundary onError={onError} title="Boundary failed">
        <Broken />
      </ErrorReportingBoundary>,
    )
    expect(screen.getByRole('alert').textContent).toContain('Boundary failed')
    expect(onError).toHaveBeenCalled()
    consoleError.mockRestore()
  })
})

describe('shell keyboard helpers', () => {
  it('maps shortcuts and ignores typing targets', () => {
    expect(formatShortcut(['primary', 'K'], false)).toBe('Ctrl+K')
    expect(formatShortcut(['primary', 'K'], true)).toBe('⌘K')
    expect(
      matchShellKey(
        {
          key: 'k',
          metaKey: false,
          ctrlKey: true,
          altKey: false,
          defaultPrevented: false,
          target: null,
        },
        false,
        false,
      ),
    ).toEqual({ kind: 'command', command: 'open-palette' })
    expect(
      matchShellKey(
        {
          key: 'g',
          metaKey: false,
          ctrlKey: false,
          altKey: false,
          defaultPrevented: false,
          target: null,
        },
        false,
        false,
      ),
    ).toEqual({ kind: 'sequence-start' })
    expect(
      matchShellKey(
        {
          key: 'm',
          metaKey: false,
          ctrlKey: false,
          altKey: false,
          defaultPrevented: false,
          target: null,
        },
        true,
        false,
      ),
    ).toEqual({ kind: 'command', command: 'go-matters' })
    const input = document.createElement('input')
    expect(isTypingTarget(input)).toBe(true)
    expect(isTypingTarget(document.createElement('div'))).toBe(false)
  })

  it('renders shortcut hints and wires useShellShortcuts', () => {
    const action = vi.fn()
    function Harness() {
      useShellShortcuts({ 'toggle-nav': action }, { isMac: false })
      return <ShortcutHint command="toggle-nav" isMac={false} />
    }
    render(<Harness />)
    expect(screen.getByText('Ctrl')).toBeDefined()
    fireEvent.keyDown(document.body, { key: '\\', ctrlKey: true })
    expect(action).toHaveBeenCalled()
  })
})
