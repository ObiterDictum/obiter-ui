import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { CommandPaletteProvider } from './command-palette'
import { ContentsPanel } from './contents-panel'
import { cn } from '../lib/cn'
import { useMediaQuery } from '../lib/use-media-query'
import { PagePanelProvider, type PagePanel } from './page-panel'
import { RightSlotPortalProvider } from './right-slot-portal'
import { ShellMenuButton } from './shell-menu-popup'
import { ShellBootLoading } from './shell-states'
import { Sidebar } from './sidebar'
import { SidebarRail } from './sidebar-rail'
import { useShellShortcuts, useIsMacPlatform } from './shell-shortcuts'
import { TitleBar } from './title-bar'
import { ToastProvider, Toaster } from '../primitives/toast'
import type {
  AccountUser,
  AppPlatform,
  Crumb,
  MatterSummary,
  ShellAccountActions,
  ShellLayout,
  ShellModuleItem,
  ShellSection,
} from './types'

const NARROW_QUERY = '(max-width: 1023px)'
const BOTTOM_BAR_QUERY = '(max-width: 767px)'

function useToggleState(
  controlled: boolean | undefined,
  defaultValue: boolean,
  onChange?: (value: boolean) => void,
) {
  const [internal, setInternal] = useState(defaultValue)
  const value = controlled ?? internal
  function set(next: boolean) {
    if (controlled === undefined) setInternal(next)
    onChange?.(next)
  }
  return [value, set] as const
}

function focusSoon(element: HTMLElement | null) {
  if (!element) return
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => element.focus())
    return
  }
  setTimeout(() => element.focus(), 0)
}

export interface AppShellLayoutProps extends Omit<ShellFrameProps, 'children'> {
  children: ReactNode
  authRoute?: boolean
  loading?: boolean
  loadingLabel?: string
}

export function AppShellLayout({
  children,
  platform = 'web',
  loadedBuild = null,
  authRoute = false,
  loading = false,
  loadingLabel,
  ...shellProps
}: AppShellLayoutProps) {
  let body: ReactNode
  if (authRoute) body = children
  else if (loading) body = <ShellBootLoading label={loadingLabel} />
  else
    body = (
      <ShellFrame platform={platform} loadedBuild={loadedBuild} {...shellProps}>
        {children}
      </ShellFrame>
    )
  return (
    <ToastProvider>
      {body}
      <Toaster />
    </ToastProvider>
  )
}

export interface ShellFrameProps {
  children: ReactNode
  platform?: AppPlatform
  loadedBuild?: string | null
  layout?: ShellLayout
  me?: AccountUser | null
  orgName?: string | null
  modules: readonly ShellModuleItem[]
  section?: ShellSection | null
  trail?: readonly Crumb[]
  matterName?: string | null
  currentMatterId?: string | null
  matters?: readonly MatterSummary[]
  recentMatters?: readonly MatterSummary[]
  accountActions?: ShellAccountActions
  titleBarDetail?: ReactNode
  detailModuleId?: string
  showSearch?: boolean
  contents?: ReactNode
  contentsLabel?: string
  contentsTitle?: ReactNode
  sidebarCollapsed?: boolean
  defaultSidebarCollapsed?: boolean
  onSidebarCollapsedChange?: (collapsed: boolean) => void
  contentsHidden?: boolean
  defaultContentsHidden?: boolean
  onContentsHiddenChange?: (hidden: boolean) => void
  focusMode?: boolean
  defaultFocusMode?: boolean
  onFocusModeChange?: (focus: boolean) => void
  rightSlot?: ReactNode
  rightSlotOpen?: boolean
  defaultRightSlotOpen?: boolean
  onRightSlotOpenChange?: (open: boolean) => void
  onShowRightSlot?: (tab: 'comments' | 'checks' | 'history' | null) => void
  onOpenPalette?: (trigger: HTMLElement | null) => void
  onFeedback?: () => void
  onWelcomeGuide?: () => void
  onOpenSettings?: () => void
  settingsHref?: string
  onSelectMatter?: (matterId: string) => void
  onAllMatters?: () => void
  onHome?: () => void
  onBack?: () => void
  onForward?: () => void
  onNavigate?: (href: string) => void
  themeToggle?: boolean
  updateNotice?: ReactNode
  isMac?: boolean
  clearTrafficLights?: boolean
  className?: string
  paneClassName?: string
  contentClassName?: string
  sidebarId?: string
  sidebarLabel?: string
  breadcrumbLabel?: string
  landmark?: boolean
}

export function ShellFrame({
  children,
  platform = 'web',
  loadedBuild = null,
  layout = 'sidebar',
  me,
  orgName,
  modules = [],
  section,
  trail = [],
  matterName = null,
  currentMatterId = null,
  matters = [],
  recentMatters = [],
  accountActions,
  titleBarDetail,
  detailModuleId,
  showSearch = true,
  contents,
  contentsLabel = 'Contents',
  contentsTitle,
  sidebarCollapsed: sidebarCollapsedProp,
  defaultSidebarCollapsed = false,
  onSidebarCollapsedChange,
  contentsHidden: contentsHiddenProp,
  defaultContentsHidden = false,
  onContentsHiddenChange,
  focusMode: focusModeProp,
  defaultFocusMode = false,
  onFocusModeChange,
  rightSlot,
  rightSlotOpen: rightSlotOpenProp,
  defaultRightSlotOpen = false,
  onRightSlotOpenChange,
  onShowRightSlot,
  onOpenPalette,
  onFeedback,
  onWelcomeGuide,
  onOpenSettings,
  settingsHref,
  onSelectMatter,
  onAllMatters,
  onHome,
  onBack,
  onForward,
  onNavigate,
  themeToggle = true,
  updateNotice,
  isMac,
  clearTrafficLights,
  className,
  paneClassName,
  contentClassName,
  sidebarId,
  sidebarLabel,
  breadcrumbLabel,
  landmark = true,
}: ShellFrameProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const paneId = `${id}-pane`
  const contentsId = `${id}-contents`
  const rightSlotId = `${id}-right-slot`
  const sidebarElementId = sidebarId ?? `${id}-sidebar`
  const narrow = useMediaQuery(NARROW_QUERY)
  const bottomBar = useMediaQuery(BOTTOM_BAR_QUERY)
  const detectedMac = useIsMacPlatform()
  const mac = isMac ?? detectedMac
  const panelToggleRef = useRef<HTMLButtonElement>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useToggleState(
    sidebarCollapsedProp,
    defaultSidebarCollapsed,
    onSidebarCollapsedChange,
  )
  const [contentsHidden, setContentsHidden] = useToggleState(
    contentsHiddenProp,
    defaultContentsHidden,
    onContentsHiddenChange,
  )
  const [focusMode, setFocusMode] = useToggleState(
    focusModeProp,
    defaultFocusMode,
    onFocusModeChange,
  )
  const [rightSlotOpen, setRightSlotOpen] = useToggleState(
    rightSlotOpenProp,
    defaultRightSlotOpen,
    onRightSlotOpenChange,
  )
  const [contentsOpen, setContentsOpen] = useState(false)
  const chrome: ShellLayout =
    layout === 'tabs' && bottomBar ? 'sidebar' : layout
  const rail = bottomBar || sidebarCollapsed
  const hasContents = contents != null
  const contentsExpanded = narrow ? contentsOpen : !contentsHidden
  const contentsVisible = hasContents && !focusMode && contentsExpanded
  const sidebarClearsTraffic =
    clearTrafficLights ?? (platform === 'desktop' && mac)
  const titleClearsTraffic =
    clearTrafficLights ??
    (platform === 'desktop' && mac && (focusMode || chrome !== 'sidebar'))

  function toggleSidebar() {
    setSidebarCollapsed(!sidebarCollapsed)
  }

  function closeContentsOverlay() {
    setContentsOpen(false)
    focusSoon(panelToggleRef.current)
  }

  function toggleContents() {
    if (!hasContents) return
    if (!narrow) {
      setContentsHidden(!contentsHidden)
      return
    }
    if (contentsOpen) {
      closeContentsOverlay()
      return
    }
    setContentsOpen(true)
  }

  function leaveFocusMode() {
    setFocusMode(false)
    focusSoon(panelToggleRef.current)
  }

  function toggleRightSlot() {
    if (rightSlot == null) return
    setRightSlotOpen(!rightSlotOpen)
  }

  function toggleNav() {
    if (chrome === 'sidebar') {
      toggleSidebar()
      return
    }
    toggleContents()
  }

  function goToModule(moduleId: string) {
    const module = modules.find((item) => item.id === moduleId)
    if (!module) return
    if (onNavigate) onNavigate(module.href)
  }

  useShellShortcuts(
    {
      'toggle-nav': toggleNav,
      'toggle-right-slot': toggleRightSlot,
      'focus-mode': () => setFocusMode(!focusMode),
      'go-home': () => goToModule('home'),
      'go-matters': () => goToModule('matters'),
      'go-verify': () => goToModule('verify'),
      'go-redact': () => goToModule('redact'),
      'go-playbooks': () => goToModule('playbooks'),
      'go-search': () => goToModule('search'),
      'go-map': () => goToModule('map'),
      'go-agent': () => goToModule('agent'),
    },
    { isMac: mac },
  )

  useEffect(() => {
    if (!focusMode && !contentsOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      if (focusMode) {
        leaveFocusMode()
        return
      }
      closeContentsOverlay()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const pagePanel: PagePanel | null =
    hasContents && !focusMode
      ? {
          name: contentsLabel,
          expanded: contentsExpanded,
          controls: contentsId,
          toggle: toggleContents,
          buttonRef: panelToggleRef,
        }
      : null

  const menuButton =
    chrome === 'clean' ? (
      <ShellMenuButton
        modules={modules}
        section={section}
        recentMatters={recentMatters}
        currentMatterId={currentMatterId}
        accountName={me?.name}
        onSignOut={accountActions?.onSignOut}
        onOpenSettings={onOpenSettings}
        settingsHref={settingsHref ?? '#settings'}
        themeToggle={themeToggle}
      />
    ) : undefined

  return (
    <CommandPaletteProvider
      actions={{
        open: (trigger) => onOpenPalette?.(trigger ?? null),
        feedback: onFeedback ?? (() => {}),
        welcomeGuide: onWelcomeGuide ?? (() => {}),
      }}
    >
      <PagePanelProvider panel={pagePanel}>
        <RightSlotPortalProvider onShow={onShowRightSlot}>
          <div
            className={cn(
              'ob-shell',
              `ob-shell--${chrome}`,
              focusMode && 'is-focus-mode',
              className,
            )}
          >
            {focusMode || chrome !== 'sidebar' ? null : rail ? (
              <SidebarRail
                id={sidebarElementId}
                label={sidebarLabel}
                platform={platform}
                modules={modules}
                section={section}
                user={me}
                accountActions={accountActions}
                onExpand={toggleSidebar}
                onHome={onHome}
                onOpenSettings={onOpenSettings}
                themeToggle={themeToggle}
                clearsTrafficLights={sidebarClearsTraffic}
                isMac={mac}
              />
            ) : (
              <Sidebar
                id={sidebarElementId}
                label={sidebarLabel}
                orgName={orgName ?? me?.organisationName}
                platform={platform}
                modules={modules}
                section={section}
                recentMatters={recentMatters}
                currentMatterId={currentMatterId}
                user={me}
                accountActions={accountActions}
                onCollapse={toggleSidebar}
                onOpenPalette={onOpenPalette}
                onOpenSettings={onOpenSettings}
                onSelectMatter={onSelectMatter}
                themeToggle={themeToggle}
                clearsTrafficLights={sidebarClearsTraffic}
              />
            )}
            <div className="ob-shell__main">
              <TitleBar
                platform={platform}
                loadedBuild={loadedBuild}
                focusMode={focusMode}
                onExitFocusMode={leaveFocusMode}
                showSearch={showSearch}
                chrome={chrome}
                me={me}
                orgName={orgName ?? me?.organisationName}
                trail={trail}
                section={section}
                modules={modules}
                currentMatterId={currentMatterId}
                matterName={matterName}
                matters={matters}
                onSelectMatter={onSelectMatter}
                onAllMatters={onAllMatters}
                accountActions={accountActions}
                settingsHref={settingsHref}
                onOpenSettings={onOpenSettings}
                onOpenPalette={onOpenPalette}
                onBack={onBack}
                onForward={onForward}
                onHome={onHome}
                menu={menuButton}
                updateNotice={updateNotice}
                detail={titleBarDetail}
                detailModuleId={detailModuleId}
                clearsTrafficLights={titleClearsTraffic}
                isMac={mac}
                breadcrumbLabel={breadcrumbLabel}
              />
              <div className="ob-shell__body">
                <div
                  id={paneId}
                  className={cn('ob-shell__pane', paneClassName)}
                >
                  {contentsVisible && narrow ? (
                    <button
                      type="button"
                      aria-label="Close contents"
                      onClick={closeContentsOverlay}
                      className="ob-shell__scrim"
                    />
                  ) : null}
                  {contentsVisible ? (
                    <ContentsPanel
                      id={contentsId}
                      label={contentsLabel}
                      title={contentsTitle}
                      overlay={narrow}
                      onDismiss={closeContentsOverlay}
                    >
                      {contents}
                    </ContentsPanel>
                  ) : null}
                  {landmark ? (
                    <main className={cn('ob-shell__content', contentClassName)}>
                      <div className="ob-shell__page">{children}</div>
                    </main>
                  ) : (
                    <div className={cn('ob-shell__content', contentClassName)}>
                      <div className="ob-shell__page">{children}</div>
                    </div>
                  )}
                </div>
                {rightSlot != null && rightSlotOpen && !focusMode ? (
                  <div id={rightSlotId} className="ob-shell__right">
                    {rightSlot}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </RightSlotPortalProvider>
      </PagePanelProvider>
    </CommandPaletteProvider>
  )
}
