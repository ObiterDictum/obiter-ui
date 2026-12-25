import { useState } from 'react'
import {
  Badge,
  Button,
  DocumentPageNumber,
  DocumentSheet,
  Notice,
  SegmentedControl,
  Skeleton,
} from '@obiter/ui'
import {
  BookOpen,
  ChatText,
  Clock,
  Feather,
  FileText,
  Folders,
  GearSix,
  GridNine,
  House,
  Lock,
  MagnifyingGlass,
  PencilSimple,
  ShareNetwork,
  ShieldCheck,
  User,
  Users,
} from '@obiter/ui/icons'
import {
  AccountMenu,
  CommandPaletteDialog,
  ContentsGroup,
  ContentsNote,
  ContentsPanel,
  ContentFrame,
  DocumentTabSaveIndicator,
  DocumentTrackChangesMark,
  ErrorReportingBoundary,
  MatterContents,
  MatterNewItemMenu,
  MatterSplitSide,
  MatterSwitcher,
  MattersListContents,
  MatterTabButton,
  MatterTabStrip,
  MatterTabsPane,
  PageScaffold,
  PaletteTrigger,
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
  ShellNotFound,
  ShellOfflineBanner,
  ShellPermissionDenied,
  ShellQueryError,
  Sidebar,
  SidebarRail,
  TitleBar,
  VerifyContents,
  RedactContents,
  type AccountUser,
  type ContentsListItem,
  type DocumentTabStatus,
  type MatterSummary,
  type MatterTab,
  type PaletteGroup,
  type RightSlotTab,
  type RightSlotTabId,
  type SaveStateLabel,
  type ShellLayout,
  type ShellModuleItem,
  type ShellSection,
} from '@obiter/ui/shell'

const user: AccountUser = {
  name: 'Alex Morgan',
  email: 'alex.morgan@obiter.example',
  role: 'owner',
  organisationName: 'Northgate Chambers LLP',
}

const matters: MatterSummary[] = [
  {
    id: 'm-1042',
    name: 'Foxglove Logistics Ltd',
    clientReference: 'FG-1042',
    updatedAt: '2026-12-18T10:15:00Z',
  },
  {
    id: 'm-1038',
    name: 'Harrowgate Housing Association',
    clientReference: 'HHA-221',
    updatedAt: '2026-12-17T09:30:00Z',
  },
  {
    id: 'm-1029',
    name: 'Meadowbank Foods Ltd',
    clientReference: 'MF-088',
    updatedAt: '2026-12-15T16:45:00Z',
  },
  {
    id: 'm-1017',
    name: 'Trellis & Co (Synthetic)',
    clientReference: 'TC-014',
    updatedAt: '2026-12-11T11:20:00Z',
  },
]

const modules: ShellModuleItem[] = [
  { id: 'home', label: 'Home', href: '#shell', icon: House },
  { id: 'matters', label: 'Matters', href: '#shell', icon: Folders, count: 3 },
  {
    id: 'search',
    label: 'Search',
    href: '#shell',
    icon: MagnifyingGlass,
  },
  { id: 'map', label: 'Map', href: '#shell', icon: ShareNetwork },
  {
    id: 'verify',
    label: 'Verify',
    href: '#shell',
    icon: ShieldCheck,
    count: 2,
    alertTone: 'warning',
  },
  {
    id: 'redact',
    label: 'Redact',
    href: '#shell',
    icon: PencilSimple,
    count: 1,
  },
  { id: 'playbooks', label: 'Playbooks', href: '#shell', icon: BookOpen },
  { id: 'agent', label: 'Agent', href: '#shell', icon: Feather },
]

const savedState: SaveStateLabel = {
  label: 'Saved',
  detail: 'Saved as version 4.',
  indicator: 'none',
  status: 'saved',
}

const unsavedState: SaveStateLabel = {
  label: 'Unsaved changes',
  detail: 'The work on screen is not in version 4 yet.',
  indicator: 'dot',
  status: 'unsaved',
}

const savingState: SaveStateLabel = {
  label: 'Saving…',
  detail: 'Saving the work on screen. Version 4 is the last saved version.',
  indicator: 'saving',
  status: 'saving',
}

const warningState: SaveStateLabel = {
  label: 'Saved, history needs a reload',
  detail:
    'The work is saved as version 4, but the edit history must be reloaded before the next save.',
  indicator: 'warning',
  status: 'blocked',
}

const dangerState: SaveStateLabel = {
  label: 'Save failed',
  detail:
    'The work on screen is not on the server. Version 4 is the last saved version.',
  indicator: 'danger',
  status: 'failed',
}

const initialTabs: MatterTab[] = [
  {
    id: 'overview',
    kind: 'overview',
    target: null,
    title: 'Overview',
    preview: false,
  },
  {
    id: 'document:doc-agreement',
    kind: 'document',
    target: 'doc-agreement',
    title: 'Service agreement — draft.docx',
    preview: false,
  },
  {
    id: 'document:doc-schedule',
    kind: 'document',
    target: 'doc-schedule',
    title: 'Witness statement — schedule.pdf',
    preview: true,
  },
  {
    id: 'document:doc-minutes',
    kind: 'document',
    target: 'doc-minutes',
    title: 'Board minutes — October.txt',
    preview: false,
  },
  {
    id: 'verify',
    kind: 'verify',
    target: null,
    title: 'Verify',
    preview: false,
  },
]

const initialStatuses: Record<string, DocumentTabStatus> = {
  'doc-agreement': { save: unsavedState, trackChanges: true },
  'doc-schedule': { save: warningState, trackChanges: false },
  'doc-minutes': { save: savingState, trackChanges: true },
}

const contentsDocuments: ContentsListItem[] = [
  {
    id: 'doc-agreement',
    label: 'Service agreement — draft.docx',
    href: '#shell',
  },
  {
    id: 'doc-schedule',
    label: 'Witness statement — schedule.pdf',
    href: '#shell',
  },
  {
    id: 'doc-minutes',
    label: 'Board minutes — October.txt',
    href: '#shell',
  },
]

const contentsChecks: ContentsListItem[] = [
  {
    id: 'check-verify',
    label: 'Verify · flagged',
    meta: '2',
    tone: 'warning',
    href: '#shell',
    icon: <ShieldCheck size={14} aria-hidden />,
  },
  {
    id: 'check-redact',
    label: 'Redact · witness statement.pdf',
    meta: 'Needs a decision',
    tone: 'info',
    wrap: true,
    href: '#shell',
    icon: <FileText size={14} aria-hidden />,
  },
]

const paletteGroups: PaletteGroup[] = [
  {
    id: 'recent',
    label: 'Recent matters',
    rows: [
      {
        id: 'matter-1042',
        label: 'Foxglove Logistics Ltd',
        hint: 'Matter · FG-1042',
        href: '#shell',
      },
      {
        id: 'matter-1038',
        label: 'Harrowgate Housing Association',
        hint: 'Matter · HHA-221',
        href: '#shell',
      },
    ],
  },
  {
    id: 'documents',
    label: 'Documents',
    rows: [
      {
        id: 'doc-agreement',
        label: 'Service agreement — draft.docx',
        hint: 'Foxglove Logistics Ltd · version 4',
        href: '#shell',
      },
      {
        id: 'doc-schedule',
        label: 'Witness statement — schedule.pdf',
        hint: 'Foxglove Logistics Ltd · version 2',
        href: '#shell',
      },
    ],
  },
  {
    id: 'commands',
    label: 'Commands',
    rows: [
      {
        id: 'toggle-nav',
        label: 'Toggle sidebar',
        hint: 'Show or hide the navigation',
        shortcut: 'Ctrl+\\',
      },
      {
        id: 'focus-mode',
        label: 'Focus mode',
        hint: 'Hide the sidebar, contents and panel',
        shortcut: 'Ctrl+.',
      },
      {
        id: 'toggle-theme',
        label: 'Switch to dark theme',
        hint: 'Change how Obiter looks',
      },
      {
        id: 'upload',
        label: 'Upload documents',
        hint: 'Add a document to this matter',
      },
    ],
  },
]

const rightTabs: RightSlotTab[] = [
  {
    id: 'agent',
    label: 'Agent',
    icon: Feather,
    content: (
      <div className="catalogue-shell-panel-copy">
        <p className="catalogue-shell-panel-title">Agent</p>
        <p>
          Ask about the drafted service agreement or check an authority. This
          invented panel shows the shared right-slot chrome.
        </p>
      </div>
    ),
  },
  {
    id: 'comments',
    label: 'Comments',
    icon: ChatText,
    content: (
      <div className="catalogue-shell-panel-copy">
        <p className="catalogue-shell-panel-title">Comments</p>
        <p>
          Priya Shah: “Please confirm the notice period in clause 4.” Synthetic
          comment only.
        </p>
      </div>
    ),
  },
  {
    id: 'checks',
    label: 'Checks',
    icon: ShieldCheck,
    content: (
      <div className="catalogue-shell-panel-copy">
        <p className="catalogue-shell-panel-title">Checks</p>
        <p>2 items need attention · 6 checks completed.</p>
      </div>
    ),
  },
  {
    id: 'history',
    label: 'History',
    icon: Clock,
    content: (
      <div className="catalogue-shell-panel-copy">
        <p className="catalogue-shell-panel-title">History</p>
        <p>Version 4 saved by Alex Morgan · 18 Dec 2026, 10:15.</p>
      </div>
    ),
  },
]

const settingsSections = [
  {
    id: 'account',
    label: 'Account',
    icon: <User size={16} aria-hidden />,
    href: '#shell',
  },
  {
    id: 'security',
    label: 'Security',
    icon: <Lock size={16} aria-hidden />,
    href: '#shell',
  },
  {
    id: 'preferences',
    label: 'Preferences',
    icon: <GearSix size={16} aria-hidden />,
    href: '#shell',
  },
  {
    id: 'activity',
    label: 'Activity',
    icon: <Clock size={16} aria-hidden />,
    href: '#shell',
  },
  {
    id: 'organisation',
    label: 'Organisation',
    icon: <Folders size={16} aria-hidden />,
    href: '#shell',
  },
  {
    id: 'members',
    label: 'Members',
    icon: <Users size={16} aria-hidden />,
    href: '#shell',
  },
  {
    id: 'modules',
    label: 'Modules',
    icon: <GridNine size={16} aria-hidden />,
    href: '#shell',
  },
  {
    id: 'audit-log',
    label: 'Audit log',
    icon: <ShieldCheck size={16} aria-hidden />,
    href: '#shell',
  },
  {
    id: 'integrations',
    label: 'Integrations',
    icon: <ShareNetwork size={16} aria-hidden />,
    href: '#shell',
  },
  {
    id: 'agent',
    label: 'Agent',
    icon: <Feather size={16} aria-hidden />,
    href: '#shell',
  },
]

const verifyGroups = [
  {
    id: 'attention',
    title: 'Needs attention',
    count: 2,
    rows: [
      {
        id: 'verify-1',
        label: 'Foxglove Logistics Ltd',
        meta: 'flagged',
        tone: 'danger' as const,
        href: '#shell',
      },
      {
        id: 'verify-2',
        label: 'Meadowbank Foods Ltd',
        meta: 'needs review',
        tone: 'warning' as const,
        href: '#shell',
      },
    ],
    more: '2 more',
  },
  {
    id: 'checked',
    title: 'Checked',
    count: 1,
    rows: [
      {
        id: 'verify-3',
        label: 'Harrowgate Housing Association',
        meta: 'matches',
        href: '#shell',
      },
    ],
  },
]

const redactGroups = [
  {
    id: 'attention',
    title: 'Needs a decision',
    count: 2,
    rows: [
      {
        id: 'redact-1',
        label: 'Witness statement — schedule.pdf',
        meta: 'Foxglove Logistics Ltd',
        wrap: true,
        href: '#shell',
      },
      {
        id: 'redact-2',
        label: 'Board minutes — October.txt',
        meta: 'Meadowbank Foods Ltd',
        wrap: true,
        href: '#shell',
      },
    ],
  },
  {
    id: 'done',
    title: 'Finalised',
    count: 1,
    rows: [
      {
        id: 'redact-3',
        label: 'Lease schedule — draft.txt',
        meta: 'Harrowgate Housing Association',
        wrap: true,
        href: '#shell',
      },
    ],
  },
]

const recentMattersContents = [
  { id: 'm-1042', label: 'Foxglove Logistics Ltd', meta: 'FG-1042' },
  { id: 'm-1038', label: 'Harrowgate Housing Association', meta: 'HHA-221' },
]

function ShellFrameDemo() {
  const [layout, setLayout] = useState<ShellLayout>('sidebar')
  const [focusMode, setFocusMode] = useState(false)
  const [rightSlotOpen, setRightSlotOpen] = useState(false)
  const [rightTab, setRightTab] = useState<RightSlotTabId>('agent')
  const [splitOpen, setSplitOpen] = useState(false)
  const [split, setSplit] = useState(50)
  const [tabs, setTabs] = useState(initialTabs)
  const [activeTabId, setActiveTabId] = useState('document:doc-agreement')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [filter, setFilter] = useState('active')

  return (
    <div className="catalogue-stack">
      <div className="catalogue-shell-controls">
        <SegmentedControl
          label="Shell layout"
          value={layout}
          onValueChange={(value) => setLayout(value as ShellLayout)}
          options={[
            { value: 'sidebar', label: 'Sidebar' },
            { value: 'tabs', label: 'Tabs' },
            { value: 'clean', label: 'Clean' },
          ]}
        />
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => setPaletteOpen(true)}
        >
          Command palette
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setFocusMode((current) => !current)}
        >
          {focusMode ? 'Exit focus mode' : 'Focus mode'}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setRightSlotOpen((current) => !current)}
        >
          {rightSlotOpen ? 'Hide right panel' : 'Show right panel'}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setSplitOpen((current) => !current)}
        >
          {splitOpen ? 'Close split' : 'Open split'}
        </Button>
      </div>

      <div className="catalogue-shell-demo">
        <ShellFrame
          platform="web"
          layout={layout}
          me={user}
          modules={modules}
          section="matters"
          trail={[
            { label: 'Matters', href: '#shell' },
            { label: 'Foxglove Logistics Ltd' },
          ]}
          matterName="Foxglove Logistics Ltd"
          currentMatterId="m-1042"
          matters={matters}
          recentMatters={matters.slice(0, 3)}
          contentsLabel="Matter contents"
          contentsTitle="Foxglove Logistics Ltd"
          contents={
            <MatterContents
              documents={contentsDocuments.map((item) => ({
                ...item,
                current: item.id === activeTabId.replace('document:', ''),
              }))}
              checks={contentsChecks}
              onSelectDocument={(id) => {
                setActiveTabId(`document:${id}`)
              }}
            />
          }
          focusMode={focusMode}
          onFocusModeChange={setFocusMode}
          rightSlotOpen={rightSlotOpen}
          onRightSlotOpenChange={setRightSlotOpen}
          rightSlot={
            <RightSlot
              tabs={rightTabs}
              tab={rightTab}
              onTabChange={setRightTab}
            />
          }
          onOpenPalette={() => setPaletteOpen(true)}
          onSelectMatter={() => {}}
          onHome={() => {}}
          onBack={() => {}}
          onForward={() => {}}
          accountActions={{
            onAccountSettings: () => {},
            onSendFeedback: () => {},
            onWelcomeGuide: () => {},
            onSignOut: () => {},
          }}
          sidebarLabel="Workspace shell demo"
          breadcrumbLabel="Breadcrumb shell demo"
          landmark={false}
        >
          <MatterTabsPane
            strip={
              <MatterTabStrip
                tabs={tabs}
                activeId={activeTabId}
                statuses={initialStatuses}
                canManageDocuments
                sideOpen={splitOpen}
                presence={
                  <span
                    className="catalogue-presence"
                    role="img"
                    aria-label="Alex Morgan, viewing"
                  >
                    AM
                  </span>
                }
                onSelectTab={setActiveTabId}
                onCloseTab={(id) => {
                  setTabs((current) => current.filter((tab) => tab.id !== id))
                }}
                onOpenToSide={() => setSplitOpen(true)}
                onCloseSide={() => setSplitOpen(false)}
                onDeleteDocument={() => {}}
                onNewDocument={() => {}}
                onUploadDocuments={() => {}}
                onVerify={() => {}}
                onRedact={() => {}}
                isMac={false}
              />
            }
            side={
              splitOpen ? (
                <MatterSplitSide
                  title="Witness statement — schedule.pdf"
                  versionLabel="version 2"
                  onClose={() => setSplitOpen(false)}
                  onSwap={() => {}}
                >
                  <DocumentSheet label="Split view document preview">
                    <h1>Witness statement</h1>
                    <p className="ob-document-sheet__mark">
                      Synthetic example · Foxglove Logistics Ltd
                    </p>
                    <p>
                      I, Priya Shah, of 1 Example Avenue, Exampleton, will say
                      as follows. This invented page demonstrates the read-only
                      split side.
                    </p>
                    <DocumentPageNumber page={1} total={2} />
                  </DocumentSheet>
                </MatterSplitSide>
              ) : undefined
            }
            split={split}
            onSplitChange={setSplit}
          >
            <PageScaffold
              compact
              title="Service agreement — draft"
              eyebrow="Matter M-1042 · Active"
              description="Synthetic matter fixture. Review the draft, check citations and share comments with the team."
              actions={
                <>
                  <Button type="button" size="sm" variant="secondary">
                    Share
                  </Button>
                  <Button type="button" size="sm">
                    Review draft
                  </Button>
                </>
              }
            >
              <div className="catalogue-shell-summary">
                <div>
                  <p className="catalogue-shell-summary__label">Documents</p>
                  <p className="catalogue-shell-summary__value">3</p>
                </div>
                <div>
                  <p className="catalogue-shell-summary__label">Open checks</p>
                  <p className="catalogue-shell-summary__value">2</p>
                </div>
                <div>
                  <p className="catalogue-shell-summary__label">Reviewers</p>
                  <p className="catalogue-shell-summary__value">2</p>
                </div>
              </div>
              <Notice tone="warning" title="Check the whole document">
                Detection finds candidates, not every sensitive item. Confirm
                the names, addresses and dates before sharing.
              </Notice>
              <div className="catalogue-shell-doc-list">
                {contentsDocuments.map((doc) => (
                  <div key={doc.id} className="catalogue-shell-doc-row">
                    <FileText size={16} aria-hidden />
                    <div className="catalogue-shell-doc-row__main">
                      <p className="catalogue-shell-doc-row__name">
                        {doc.label}
                      </p>
                      <p className="catalogue-shell-doc-row__meta">
                        Version 4 · Synthetic example
                      </p>
                    </div>
                    <Badge
                      tone={doc.id === 'doc-schedule' ? 'warning' : 'neutral'}
                    >
                      {doc.id === 'doc-schedule' ? 'Needs review' : 'Saved'}
                    </Badge>
                  </div>
                ))}
              </div>
            </PageScaffold>
          </MatterTabsPane>
        </ShellFrame>
      </div>

      {paletteOpen ? (
        <CommandPaletteDialog
          open
          onClose={() => setPaletteOpen(false)}
          groups={paletteGroups}
          placeholder="Search matters, documents and commands"
          isMac={false}
        />
      ) : null}
    </div>
  )
}

function SidebarDemo() {
  return (
    <div className="catalogue-shell-gallery">
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">Sidebar expanded</h2>
        <div className="catalogue-shell-sidebar-demo">
          <Sidebar
            id="catalogue-sidebar-expanded"
            label="Workspace expanded example"
            orgName="Northgate Chambers LLP"
            modules={modules}
            section="matters"
            recentMatters={matters.slice(0, 3)}
            currentMatterId="m-1042"
            user={user}
            onCollapse={() => {}}
            onOpenSettings={() => {}}
            onSelectMatter={() => {}}
            accountActions={{
              onAccountSettings: () => {},
              onSendFeedback: () => {},
              onWelcomeGuide: () => {},
              onSignOut: () => {},
            }}
          />
        </div>
      </div>
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">
          Sidebar rail and collapsed state
        </h2>
        <div className="catalogue-shell-sidebar-demo">
          <SidebarRail
            id="catalogue-sidebar-rail"
            label="Workspace rail example"
            modules={modules}
            section="matters"
            user={user}
            onExpand={() => {}}
            onHome={() => {}}
            onOpenSettings={() => {}}
            accountActions={{
              onAccountSettings: () => {},
              onSendFeedback: () => {},
              onWelcomeGuide: () => {},
              onSignOut: () => {},
            }}
            isMac={false}
          />
        </div>
      </div>
    </div>
  )
}

function TitleBarDemo() {
  const menu = (
    <ShellMenuButton
      modules={modules}
      section="matters"
      recentMatters={matters.slice(0, 3)}
      currentMatterId="m-1042"
      accountName={user.name}
      onSignOut={() => {}}
      themeToggle={false}
    />
  )
  return (
    <div className="catalogue-panel catalogue-shell-panel">
      <h2 className="catalogue-shell-panel__title">
        Title bar layouts and parts
      </h2>
      <div className="catalogue-shell-title-demos">
        <div className="catalogue-shell-title-demo">
          <p className="catalogue-small">Sidebar chrome</p>
          <TitleBar
            platform="web"
            chrome="sidebar"
            me={user}
            orgName="Northgate Chambers LLP"
            trail={[
              { label: 'Matters', href: '#shell' },
              { label: 'Foxglove Logistics Ltd' },
            ]}
            matterName="Foxglove Logistics Ltd"
            currentMatterId="m-1042"
            matters={matters}
            onSelectMatter={() => {}}
            onAllMatters={() => {}}
            onHome={() => {}}
            onBack={() => {}}
            onForward={() => {}}
            accountActions={{
              onAccountSettings: () => {},
              onSendFeedback: () => {},
              onWelcomeGuide: () => {},
              onSignOut: () => {},
            }}
            breadcrumbLabel="Breadcrumb sidebar example"
            isMac={false}
          />
        </div>
        <div className="catalogue-shell-title-demo">
          <p className="catalogue-small">Tabs chrome with module tabs</p>
          <TitleBar
            platform="web"
            chrome="tabs"
            me={user}
            section="matters"
            modules={modules}
            trail={[]}
            matterName="Foxglove Logistics Ltd"
            currentMatterId="m-1042"
            matters={matters}
            onSelectMatter={() => {}}
            onAllMatters={() => {}}
            onHome={() => {}}
            detail="FG-1042"
            detailModuleId="search"
            accountActions={{
              onAccountSettings: () => {},
              onSendFeedback: () => {},
              onWelcomeGuide: () => {},
              onSignOut: () => {},
            }}
            isMac={false}
          />
        </div>
        <div className="catalogue-shell-title-demo">
          <p className="catalogue-small">Clean chrome with menu button</p>
          <TitleBar
            platform="web"
            chrome="clean"
            me={user}
            orgName="Northgate Chambers LLP"
            trail={[
              { label: 'Matters', href: '#shell' },
              { label: 'Foxglove Logistics Ltd' },
            ]}
            menu={menu}
            onHome={() => {}}
            accountActions={{
              onAccountSettings: () => {},
              onSendFeedback: () => {},
              onWelcomeGuide: () => {},
              onSignOut: () => {},
            }}
            breadcrumbLabel="Breadcrumb clean example"
            isMac={false}
          />
        </div>
      </div>
    </div>
  )
}

function TabAndSplitDemo() {
  const [activeId, setActiveId] = useState('document:doc-agreement')
  const [tabs, setTabs] = useState(initialTabs)
  const [split, setSplit] = useState(50)
  return (
    <div className="catalogue-panel catalogue-shell-panel">
      <h2 className="catalogue-shell-panel__title">
        Matter tabs, new item menu and split view
      </h2>
      <div className="catalogue-shell-tab-demo">
        <MatterTabStrip
          tabs={tabs}
          activeId={activeId}
          statuses={initialStatuses}
          sideOpen={false}
          presence={
            <span
              className="catalogue-presence"
              role="img"
              aria-label="Priya Shah, editing"
            >
              PS
            </span>
          }
          onSelectTab={setActiveId}
          onCloseTab={(id) => {
            setTabs((current) => current.filter((tab) => tab.id !== id))
          }}
          onOpenToSide={() => {}}
          onCloseSide={() => {}}
          onDeleteDocument={() => {}}
          onNewDocument={() => {}}
          onUploadDocuments={() => {}}
          onVerify={() => {}}
          onRedact={() => {}}
          isMac={false}
        />
        <MatterTabStrip
          tabs={tabs}
          activeId={activeId}
          compact
          statuses={initialStatuses}
          onSelectTab={setActiveId}
          onCloseTab={(id) => {
            setTabs((current) => current.filter((tab) => tab.id !== id))
          }}
          onNewDocument={() => {}}
          onUploadDocuments={() => {}}
          onVerify={() => {}}
          onRedact={() => {}}
          isMac={false}
        />
      </div>
      <div className="catalogue-shell-split-frame">
        <MatterTabsPane
          strip={
            <MatterTabStrip
              tabs={tabs}
              activeId={activeId}
              compact
              statuses={initialStatuses}
              onSelectTab={setActiveId}
              onCloseTab={() => {}}
              onNewDocument={() => {}}
              onUploadDocuments={() => {}}
              isMac={false}
            />
          }
          side={
            <MatterSplitSide
              title="Witness statement — schedule.pdf"
              versionLabel="version 2"
              onClose={() => {}}
              onSwap={() => {}}
            >
              <DocumentSheet label="Split view document preview">
                <h1>Witness statement</h1>
                <p>I, Priya Shah, will say as follows. Synthetic preview.</p>
                <DocumentPageNumber page={1} total={2} />
              </DocumentSheet>
            </MatterSplitSide>
          }
          split={split}
          onSplitChange={setSplit}
        >
          <div className="catalogue-shell-split-pane">
            <h3>Service agreement — draft</h3>
            <p>
              Primary pane. Drag the divider or use the arrow keys, Home and End
              to resize between 30% and 72%.
            </p>
          </div>
        </MatterTabsPane>
      </div>
      <div className="catalogue-row">
        <MatterNewItemMenu
          activeDocumentName="Service agreement — draft.docx"
          onNewDocument={() => {}}
          onUploadDocuments={() => {}}
          onVerify={() => {}}
          onRedact={() => {}}
        />
        <MatterTabButton
          tab={tabs[1]!}
          active
          status={initialStatuses['doc-agreement']}
          onSelect={() => {}}
          onClose={() => {}}
          isMac={false}
        />
        <MatterTabButton
          tab={tabs[2]!}
          active={false}
          status={initialStatuses['doc-schedule']}
          onSelect={() => {}}
          onClose={() => {}}
          isMac={false}
        />
        <span className="catalogue-small">
          Tabs with preview, warning and close states
        </span>
      </div>
    </div>
  )
}

function ContentsDemo() {
  const [activeFilter, setActiveFilter] = useState('active')
  return (
    <div className="catalogue-shell-gallery catalogue-shell-gallery--three">
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">Matter contents panel</h2>
        <div className="catalogue-shell-contents-demo">
          <ContentsPanel
            id="catalogue-contents-matter"
            label="Matter contents example"
            title="Foxglove Logistics Ltd"
          >
            <MatterContents
              documents={contentsDocuments.map((item, index) => ({
                ...item,
                current: index === 0,
              }))}
              checks={contentsChecks}
              onSelectDocument={() => {}}
            />
          </ContentsPanel>
        </div>
      </div>
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">
          Matters list and filters
        </h2>
        <div className="catalogue-shell-contents-demo">
          <ContentsPanel
            id="catalogue-contents-matters"
            label="Matters contents example"
            title="Matters"
          >
            <MattersListContents
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              recent={recentMattersContents}
            />
          </ContentsPanel>
        </div>
      </div>
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">Settings sections</h2>
        <div className="catalogue-shell-contents-demo">
          <ContentsPanel
            id="catalogue-contents-settings"
            label="Settings contents example"
            title="Settings"
          >
            <SettingsContents
              sections={settingsSections}
              currentId="account"
              onSelectSection={() => {}}
            />
          </ContentsPanel>
        </div>
      </div>
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">Verify runs</h2>
        <div className="catalogue-shell-contents-demo">
          <ContentsPanel
            id="catalogue-contents-verify"
            label="Verify contents example"
            title="Verify runs"
          >
            <VerifyContents groups={verifyGroups} />
          </ContentsPanel>
        </div>
      </div>
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">Redaction runs</h2>
        <div className="catalogue-shell-contents-demo">
          <ContentsPanel
            id="catalogue-contents-redact"
            label="Redaction contents example"
            title="Redaction runs"
          >
            <RedactContents groups={redactGroups} />
          </ContentsPanel>
        </div>
      </div>
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">
          Recent searches and empty state
        </h2>
        <div className="catalogue-shell-contents-demo">
          <ContentsPanel
            id="catalogue-contents-search"
            label="Search contents example"
            title="Recent searches"
          >
            <SearchContents
              recent={['synthetic duty of care', 'limitation period']}
              onSelectSearch={() => {}}
            />
            <ContentsGroup title="No results">
              <ContentsNote>No recent searches.</ContentsNote>
            </ContentsGroup>
          </ContentsPanel>
        </div>
      </div>
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">
          Loading contents and skeletons
        </h2>
        <div className="catalogue-shell-contents-demo">
          <ContentsPanel
            id="catalogue-contents-loading"
            label="Loading contents example"
            title="Matter contents"
          >
            <MatterContents documentsLoading documents={[]} />
            <Skeleton className="catalogue-shell-inline-skeleton" />
          </ContentsPanel>
        </div>
      </div>
    </div>
  )
}

function PageAndStatesDemo() {
  const [failBoundary, setFailBoundary] = useState(false)
  return (
    <div className="catalogue-stack">
      <div className="catalogue-shell-gallery">
        <div className="catalogue-panel catalogue-shell-panel">
          <h2 className="catalogue-shell-panel__title">
            Page scaffold (default)
          </h2>
          <div className="catalogue-shell-page-demo">
            <PageScaffold
              title="Matters"
              eyebrow="Northgate Chambers LLP"
              description="Invented matters and documents for presentation only."
              actions={
                <Button type="button" size="sm">
                  New matter
                </Button>
              }
            >
              <p className="catalogue-small">
                Default page scaffold with page title, description and actions.
              </p>
            </PageScaffold>
          </div>
        </div>
        <div className="catalogue-panel catalogue-shell-panel">
          <h2 className="catalogue-shell-panel__title">
            Page scaffold (compact)
          </h2>
          <div className="catalogue-shell-page-demo">
            <PageScaffold
              compact
              title="Service agreement — draft"
              eyebrow="Matter M-1042 · Active"
              description="Compact scaffold for pane-width views."
              actions={
                <Button type="button" size="sm" variant="secondary">
                  Share
                </Button>
              }
            >
              <div className="catalogue-shell-summary">
                <div>
                  <p className="catalogue-shell-summary__label">Documents</p>
                  <p className="catalogue-shell-summary__value">3</p>
                </div>
                <div>
                  <p className="catalogue-shell-summary__label">Open checks</p>
                  <p className="catalogue-shell-summary__value">2</p>
                </div>
                <div>
                  <p className="catalogue-shell-summary__label">Reviewers</p>
                  <p className="catalogue-shell-summary__value">2</p>
                </div>
              </div>
            </PageScaffold>
          </div>
        </div>
      </div>

      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">Shell states</h2>
        <div className="catalogue-shell-state-grid">
          <div className="catalogue-shell-state-card">
            <p className="catalogue-small">Offline banner</p>
            <div className="catalogue-shell-state-frame catalogue-shell-state-frame--short">
              <ShellOfflineBanner offline />
            </div>
          </div>
          <div className="catalogue-shell-state-card">
            <p className="catalogue-small">Boot loading</p>
            <div className="catalogue-shell-state-frame catalogue-shell-state-frame--short">
              <ShellBootLoading />
            </div>
          </div>
          <div className="catalogue-shell-state-card">
            <p className="catalogue-small">Not found</p>
            <div className="catalogue-shell-state-frame">
              <ShellNotFound showMattersLink onHome={() => {}} />
            </div>
          </div>
          <div className="catalogue-shell-state-card">
            <p className="catalogue-small">Entity not found</p>
            <div className="catalogue-shell-state-frame">
              <ShellNotFound
                entity="matter"
                backLabel="Back to matters"
                onBack={() => {}}
                onHome={() => {}}
              />
            </div>
          </div>
          <div className="catalogue-shell-state-card">
            <p className="catalogue-small">Query error</p>
            <div className="catalogue-shell-state-frame">
              <ContentFrame className="catalogue-shell-query-state">
                <ShellQueryError
                  label="document"
                  failure="error"
                  message="The request failed. Try again in a moment."
                  backAction={
                    <Button type="button" size="sm" variant="secondary">
                      Go back
                    </Button>
                  }
                />
              </ContentFrame>
            </div>
          </div>
          <div className="catalogue-shell-state-card">
            <p className="catalogue-small">Permission denied</p>
            <div className="catalogue-shell-state-frame">
              <ShellPermissionDenied showMattersLink onHome={() => {}} />
            </div>
          </div>
          <div className="catalogue-shell-state-card">
            <p className="catalogue-small">Shell error</p>
            <div className="catalogue-shell-state-frame">
              <ShellError onRetry={() => {}} onHome={() => {}} />
            </div>
          </div>
          <div className="catalogue-shell-state-card">
            <p className="catalogue-small">Error boundary</p>
            <div className="catalogue-shell-state-frame catalogue-shell-state-frame--short">
              <ErrorReportingBoundary
                title="Something went wrong."
                description="Reload Obiter to try again."
              >
                {failBoundary ? (
                  <BrokenShellDemo />
                ) : (
                  <div className="catalogue-shell-boundary-ok">
                    <p>Protected shell content</p>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setFailBoundary(true)}
                    >
                      Trigger error boundary
                    </Button>
                  </div>
                )}
              </ErrorReportingBoundary>
            </div>
          </div>
        </div>
      </div>

      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">Save state indicators</h2>
        <div className="catalogue-shell-save-grid">
          {[
            ['Saved', savedState],
            ['Unsaved dot', unsavedState],
            ['Saving', savingState],
            ['Warning', warningState],
            ['Danger', dangerState],
          ].map(([label, state]) => (
            <div key={label as string} className="catalogue-shell-save-item">
              <span className="catalogue-small">{label as string}</span>
              <span className="catalogue-row">
                <SaveStateMark state={state as SaveStateLabel} />
                <DocumentTabSaveIndicator state={state as SaveStateLabel} />
                <span className="catalogue-small">
                  {(state as SaveStateLabel).label}
                </span>
              </span>
            </div>
          ))}
          <div className="catalogue-shell-save-item">
            <span className="catalogue-small">Track changes</span>
            <DocumentTrackChangesMark trackChanges />
          </div>
        </div>
      </div>
    </div>
  )
}

function BrokenShellDemo(): never {
  throw new Error('Synthetic catalogue error for the error boundary')
}

function MenusAndRightSlotDemo() {
  const [tab, setTab] = useState<RightSlotTabId>('comments')
  const [filter, setFilter] = useState('')
  return (
    <div className="catalogue-shell-gallery catalogue-shell-gallery--three">
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">
          Account menu and palette trigger
        </h2>
        <div className="catalogue-row">
          <AccountMenu
            user={user}
            platform="web"
            actions={{
              onAccountSettings: () => {},
              onSendFeedback: () => {},
              onWelcomeGuide: () => {},
              onSignOut: () => {},
            }}
          />
          <AccountMenu loading />
        </div>
        <div className="catalogue-shell-palette-trigger-demo">
          <PaletteTrigger variant="sidebar" onOpen={() => {}} isMac={false} />
          <PaletteTrigger variant="title-bar" onOpen={() => {}} isMac={false} />
        </div>
      </div>
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">Matter switcher</h2>
        <div className="catalogue-row">
          <MatterSwitcher
            matterId="m-1042"
            matterName="Foxglove Logistics Ltd"
            matters={matters}
            onSelectMatter={() => {}}
            onAllMatters={() => {}}
          />
        </div>
        <label className="catalogue-field">
          <span className="catalogue-field__label">
            Filter example (invented)
          </span>
          <input
            className="ob-input"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Filter matters"
          />
        </label>
        <p className="catalogue-small">
          Matching matters for “{filter || 'all'}”.
        </p>
      </div>
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">
          Right slot panel and outlet
        </h2>
        <div className="catalogue-shell-right-demo">
          <RightSlot tabs={rightTabs} tab={tab} onTabChange={setTab} />
        </div>
        <RightSlotPortalProvider>
          <div className="catalogue-shell-outlet-demo">
            <RightSlotOutlet tab="comments" />
            <RightSlotPortal tab="comments">
              <p className="catalogue-small">
                Portalled into the right slot outlet.
              </p>
            </RightSlotPortal>
          </div>
        </RightSlotPortalProvider>
      </div>
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">
          Window controls and links
        </h2>
        <div className="catalogue-shell-right-demo">
          <RightSlot
            tabs={[rightTabs[0]!]}
            tab="agent"
            onTabChange={() => {}}
          />
        </div>
        <p className="catalogue-small">
          Single-tab right slot hides the tab switcher.
        </p>
      </div>
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">
          Shell menu popup trigger
        </h2>
        <ShellMenuButton
          modules={modules}
          section="matters"
          recentMatters={matters.slice(0, 3)}
          currentMatterId="m-1042"
          accountName={user.name}
          onSignOut={() => {}}
          themeToggle={false}
        />
        <p className="catalogue-small">
          Opens the clean-layout Obiter menu with modules and recent matters.
        </p>
      </div>
      <div className="catalogue-panel catalogue-shell-panel">
        <h2 className="catalogue-shell-panel__title">
          Contents group and note primitives
        </h2>
        <ContentsGroup title="Example group" count={2}>
          <ContentsNote>Empty state note.</ContentsNote>
          <ContentsNote>Second invented note.</ContentsNote>
        </ContentsGroup>
      </div>
    </div>
  )
}

export function ShellCatalogue() {
  return (
    <div className="catalogue-stack catalogue-shell-catalogue">
      <ShellFrameDemo />
      <SidebarDemo />
      <TitleBarDemo />
      <TabAndSplitDemo />
      <ContentsDemo />
      <PageAndStatesDemo />
      <MenusAndRightSlotDemo />
    </div>
  )
}
