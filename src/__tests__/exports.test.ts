import { execFileSync } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
} from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'bun:test'
import * as ui from '../react'
import * as icons from '../react/icons'
import * as shellIcons from '../react/icons/shell'
import * as settings from '../react/domains/settings'
import * as tables from '../react/tables'

const root = resolve(__dirname, '../..')
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
  name: string
  exports: Record<string, string | Record<string, string>>
  sideEffects: string[]
  dependencies: Record<string, string>
  peerDependencies: Record<string, string>
}

describe('package exports', () => {
  it('publishes the aligned package root, CSS, icon and compatibility subpaths', () => {
    expect(pkg.name).toBe('@obiter/ui')
    for (const key of [
      '.',
      './person-name',
      './brand/*',
      './agent-presence',
      './shell',
      './settings',
      './agent',
      './tables',
      './overlays',
      './documents',
      './research',
      './icons',
      './icons/shell',
      './tokens.css',
      './fonts.css',
      './styles.css',
      './tailwind.css',
      './testing/overflow-check',
    ]) {
      expect(pkg.exports[key]).toBeDefined()
    }
    expect(pkg.exports['.']).toBe('./src/react/index.ts')
    expect(pkg.exports['./icons']).toBe('./src/react/icons/index.ts')
    expect(pkg.exports['./shell']).toBe('./src/react/shell/index.ts')
    expect(pkg.exports['./settings']).toBe(
      './src/react/domains/settings/index.ts',
    )
    expect(pkg.exports['./agent']).toBe('./src/react/domains/agent/index.ts')
    expect(pkg.exports['./tables']).toBe('./src/react/tables/index.ts')
    expect(pkg.exports['./overlays']).toBe('./src/react/overlays/index.ts')
    expect(pkg.exports['./research']).toBe(
      './src/react/domains/research/index.ts',
    )
    expect(pkg.exports['./documents']).toBe(
      './src/react/domains/documents/index.ts',
    )
    expect(pkg.exports['./tokens.css']).toBe('./src/foundation/tokens.css')
    expect(pkg.exports['./fonts.css']).toBe('./src/foundation/fonts.css')
    expect(pkg.exports['./testing/overflow-check']).toEqual({
      types: './testing/overflow-check.d.ts',
      import: './testing/overflow-check.js',
      default: './testing/overflow-check.js',
    })
    for (const target of Object.values(pkg.exports)) {
      const paths =
        typeof target === 'string' ? [target] : Object.values(target)
      for (const path of paths) {
        if (path.includes('*')) continue
        expect(existsSync(resolve(root, path))).toBe(true)
      }
    }
    expect(pkg.sideEffects).toContain('**/*.css')
  })

  it('resolves overflow-check exports from tracked files only under Node', () => {
    const dir = resolve(root, `.tracked-export-check-${process.pid}`)
    rmSync(dir, { recursive: true, force: true })
    mkdirSync(resolve(dir, 'testing'), { recursive: true })
    copyFileSync(resolve(root, 'package.json'), resolve(dir, 'package.json'))
    copyFileSync(
      resolve(root, 'testing/overflow-check.js'),
      resolve(dir, 'testing/overflow-check.js'),
    )
    copyFileSync(
      resolve(root, 'testing/overflow-check.d.ts'),
      resolve(dir, 'testing/overflow-check.d.ts'),
    )
    try {
      const output = execFileSync(
        'node',
        [
          '--input-type=module',
          '-e',
          "const m = await import('@obiter/ui/testing/overflow-check'); console.log(JSON.stringify(Object.keys(m).sort()))",
        ],
        { cwd: dir, encoding: 'utf8' },
      )
      expect(JSON.parse(output)).toEqual([
        'OVERFLOW_VIEWPORTS',
        'expectNoOverflow',
        'findOverflow',
        'overflowReport',
      ])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('contains no unpublished @obiter dependencies or absolute checkout paths', () => {
    const dependencies = {
      ...pkg.dependencies,
      ...pkg.peerDependencies,
    }
    for (const name of Object.keys(dependencies)) {
      expect(name.startsWith('@obiter/')).toBe(false)
      expect(dependencies[name].startsWith('workspace:')).toBe(false)
      expect(dependencies[name].startsWith('file:')).toBe(false)
    }
    const source = readFileSync(resolve(root, 'src/react/index.ts'), 'utf8')
    expect(source).not.toContain('@obiter/contracts')
  })

  it('exposes the legacy and workflow component surface at the package root', () => {
    const expected = [
      'cn',
      'Card',
      'cardClassName',
      'PageContainer',
      'PageHeader',
      'FilterRow',
      'FilterOption',
      'ResponsiveTable',
      'StatusLabel',
      'AuthorityCard',
      'RelationshipConnectorLabel',
      'TreatmentStatusBadge',
      'CardHead',
      'CardBody',
      'CardFoot',
      'Button',
      'buttonClassName',
      'IconButton',
      'Input',
      'DatePicker',
      'formatDdMmYyyy',
      'parseDdMmYyyy',
      'Switch',
      'Select',
      'Dialog',
      'DialogTrigger',
      'DialogContent',
      'DialogTitle',
      'DialogDescription',
      'DialogClose',
      'DialogCloseButton',
      'DialogFooter',
      'Tabs',
      'TabsList',
      'TabsTrigger',
      'TabsContent',
      'Badge',
      'Tooltip',
      'TooltipTrigger',
      'TooltipContent',
      'Menu',
      'MenuTrigger',
      'MenuContent',
      'MenuItem',
      'MenuSeparator',
      'MenuRadioGroup',
      'MenuRadioItem',
      'MenuCheckboxItem',
      'ContextMenu',
      'ContextMenuTrigger',
      'ContextMenuContent',
      'ContextMenuItem',
      'ContextMenuSeparator',
      'Popover',
      'PopoverTrigger',
      'PopoverPortal',
      'PopoverPositioner',
      'PopoverPopup',
      'ToastProvider',
      'Toaster',
      'useToast',
      'EmptyState',
      'Skeleton',
      'ProgressBar',
      'Table',
      'THead',
      'TBody',
      'TR',
      'TH',
      'TD',
      'ListRow',
      'SidePanel',
      'DockedPanel',
      'clampPanelPosition',
      'StatusDot',
      'PersonName',
      'formerMemberName',
      'FORMER_MEMBER_MARKER',
      'KeyboardHint',
      'ObiterMark',
      'AgentPresence',
      'Toolbar',
      'ToolbarGroup',
      'ToolbarDivider',
      'ToolbarSpacer',
      'SegmentedControl',
      'ReviewList',
      'ReviewListRow',
      'SplitPane',
      'UndoRedoControls',
      'Notice',
      'ErrorNotice',
      'WarningNotice',
      'ActionBar',
      'Textarea',
      'FieldRow',
      'PasswordField',
      'ReadOnlyField',
      'SavedNotice',
      'SectionHeading',
      'DropZone',
      'MatterDropZone',
      'UploadButton',
      'MatterUploadButton',
      'NewDocumentButton',
      'LockBadge',
      'PolicySwitch',
      'WorkspaceHeader',
      'ZoomControls',
      'DocumentSheet',
      'DocumentPageNumber',
      'DocumentMark',
      'RedactionBar',
      'DocumentCompare',
      'ThemeToggle',
      'applyAppTheme',
      'setAppTheme',
      'setTheme',
      'THEME_STORAGE_KEY',
      'useAppTheme',
      'useTheme',
      'useThemeChoice',
      'useMediaQuery',
      'MatterArtefactsTab',
      'RedactTab',
      'VerifyTab',
    ]
    for (const name of expected) {
      expect(ui[name as keyof typeof ui], name).toBeDefined()
    }
  })

  it('exports every named icon and the shell subset', () => {
    expect(Object.keys(icons).length).toBeGreaterThanOrEqual(98)
    for (const name of [
      'ArrowClockwise',
      'ArrowCounterClockwise',
      'ArrowLeft',
      'CaretLeft',
      'CaretRight',
      'Check',
      'CircleNotch',
      'MagnifyingGlassMinus',
      'MagnifyingGlassPlus',
      'Moon',
      'Sun',
      'Warning',
      'X',
    ]) {
      expect(icons[name as keyof typeof icons], name).toBeDefined()
    }
    expect(Object.keys(shellIcons)).toContain('ShieldCheck')
    expect(Object.keys(shellIcons)).toContain('Feather')
    expect(Object.keys(shellIcons)).toContain('BookOpen')
    expect(Object.keys(shellIcons)).toContain('ShareNetwork')
  })

  it('exposes the Group 6 tables and review-grid surface', () => {
    const expected = [
      'SortableTH',
      'MatterTile',
      'MattersTable',
      'DocumentIcon',
      'MatterDocumentsTable',
      'MatterTabularReviewForm',
      'MatrixGrid',
      'MatterTabularReviewSection',
      'buildTabularRows',
      'AddChronologyEventForm',
      'AddMatterEntityForm',
      'MatterChronologySection',
      'AuditTimeline',
      'ExportManifestBar',
      'ExportCertificateBar',
      'ModelTraceInspector',
      'MatterModelTracesSection',
      'MatterProvenanceSection',
      'MatterTimeTrailSection',
      'CompilePlaybookForm',
      'PlaybookList',
      'PlaybookDetailPanel',
      'ReviewPanel',
      'ReviewSummaryRow',
      'Table',
      'ListRow',
      'PersonName',
      'ReviewList',
    ]
    for (const name of expected) {
      expect(tables[name as keyof typeof tables], name).toBeDefined()
    }
    expect(tables.TABULAR_REVIEW_PRESETS.length).toBeGreaterThan(0)
    expect(tables.PLAYBOOK_SEVERITY_ORDER).toEqual([
      'standard',
      'fallback',
      'unacceptable',
      'escalation',
    ])
  })

  it('resolves through the package name and CSS exports from a fresh import', async () => {
    const rootImport = await import('@obiter/ui')
    expect(rootImport.Button).toBe(ui.Button)
    expect(rootImport.DocumentCompare).toBeDefined()
    const iconsImport = await import('@obiter/ui/icons')
    expect(iconsImport.Check).toBe(icons.Check)
    const shellImport = await import('@obiter/ui/shell')
    expect(shellImport.ShellFrame).toBeDefined()
    const settingsImport = await import('@obiter/ui/settings')
    expect(settingsImport.SettingsRouteView).toBe(settings.SettingsRouteView)
    expect(settingsImport.IntegrationsSection).toBe(
      settings.IntegrationsSection,
    )
    expect(settingsImport.AuthLayout).toBe(settings.AuthLayout)
    expect(settingsImport.AgentSection).toBe(settings.AgentSection)
    expect(Object.keys(settingsImport)).not.toContain('AnswerActions')
    expect(Object.keys(settings)).not.toContain('AnswerActions')
    const agentImport = await import('@obiter/ui/agent')
    expect(agentImport.AgentTurn).toBeDefined()
    expect(agentImport.AgentComposer).toBeDefined()
    expect(agentImport.AgentPanel).toBeDefined()
    expect(agentImport.AgentRunView).toBeDefined()
    expect(agentImport.AgentContents).toBeDefined()
    expect(agentImport.AgentVerificationBanner).toBeDefined()
    expect('AnswerActions' in agentImport).toBe(false)
    const agentFiles = readdirSync(resolve(root, 'src/react/domains/agent'))
    expect(agentFiles.length).toBeGreaterThan(10)
    for (const file of agentFiles) {
      const source = readFileSync(
        resolve(root, 'src/react/domains/agent', file),
        'utf8',
      )
      expect(source).not.toContain('@obiter/contracts')
      expect(source).not.toContain('AnswerActions')
    }

    const documentsImport = await import('@obiter/ui/documents')
    expect(documentsImport.RedactionWorkspace).toBeDefined()
    expect(documentsImport.DocumentDesk).toBeDefined()
    expect(documentsImport.FinalizedOutput).toBeDefined()
    expect(documentsImport.RedactionRunsView).toBeDefined()
    expect(documentsImport.RedactionModelPicker).toBeDefined()
    const researchImport = await import('@obiter/ui/research')
    expect(researchImport.SearchCommandBar).toBeDefined()
    expect(researchImport.SearchResultList).toBeDefined()
    expect(researchImport.LegislationActReader).toBeDefined()
    expect(researchImport.VerificationDock).toBeDefined()
    const tablesImport = await import('@obiter/ui/tables')
    expect(tablesImport.MattersTable).toBeDefined()
    expect(tablesImport.ReviewPanel).toBeDefined()
    const overlaysImport = await import('@obiter/ui/overlays')
    expect(overlaysImport.ConflictCheckDialog).toBeDefined()
    expect(overlaysImport.PdfWorkspaceToolbar).toBeDefined()
    expect(overlaysImport.ContextualBar).toBeDefined()
    expect(overlaysImport.Dialog).toBeDefined()
    const tokens = readFileSync(
      resolve(root, 'src/foundation/tokens.css'),
      'utf8',
    )
    expect(tokens).toContain('--obiter-bg:')
    expect(tokens).toContain("[data-theme='dark']")
    const fonts = readFileSync(
      resolve(root, 'src/foundation/fonts.css'),
      'utf8',
    )
    expect(fonts).toContain('@fontsource-variable/inter')
    expect(fonts).toContain('@fontsource/ibm-plex-mono')
  })
})
