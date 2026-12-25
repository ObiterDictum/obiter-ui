import { ArrowsInSimple } from '../icons'
import { ArrowLeft, ArrowRight } from '../icons/shell'
import { cn } from '../lib/cn'
import { MatterSwitcher } from './matter-switcher'
import { CleanTitleBar, TabsTitleBar } from './title-bar-layouts'
import { BreadcrumbNav, TitleBarActions, TitleButton } from './title-bar-parts'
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
import type { ReactNode } from 'react'

export interface TitleBarProps {
  platform?: AppPlatform
  loadedBuild?: string | null
  focusMode?: boolean
  onExitFocusMode?: () => void
  showSearch?: boolean
  chrome?: ShellLayout
  me?: AccountUser | null
  orgName?: string | null
  trail?: readonly Crumb[]
  section?: ShellSection | null
  modules?: readonly ShellModuleItem[]
  currentMatterId?: string | null
  matterName?: string | null
  matters?: readonly MatterSummary[]
  onSelectMatter?: (matterId: string) => void
  onAllMatters?: () => void
  accountActions?: ShellAccountActions
  settingsHref?: string
  onOpenSettings?: () => void
  onOpenPalette?: (trigger: HTMLElement | null) => void
  onBack?: () => void
  onForward?: () => void
  onHome?: () => void
  menu?: ReactNode
  updateNotice?: ReactNode
  detail?: ReactNode
  detailModuleId?: string
  clearsTrafficLights?: boolean
  isMac?: boolean
  breadcrumbLabel?: string
  className?: string
}

export function TitleBar({
  platform = 'web',
  loadedBuild,
  focusMode = false,
  onExitFocusMode,
  showSearch = true,
  chrome = 'sidebar',
  me,
  orgName,
  trail = [],
  section,
  modules = [],
  currentMatterId = null,
  matterName = null,
  matters = [],
  onSelectMatter,
  onAllMatters,
  accountActions,
  settingsHref,
  onOpenSettings,
  onOpenPalette,
  onBack,
  onForward,
  onHome,
  menu,
  updateNotice,
  detail,
  detailModuleId,
  clearsTrafficLights = false,
  isMac,
  breadcrumbLabel,
  className,
}: TitleBarProps) {
  const variant = focusMode ? 'sidebar' : chrome
  const switcher =
    currentMatterId && matterName ? (
      <MatterSwitcher
        matterId={currentMatterId}
        matterName={matterName}
        matters={matters}
        onSelectMatter={onSelectMatter}
        onAllMatters={onAllMatters}
      />
    ) : undefined
  const trailWithSwitcher = trail

  if (variant === 'tabs') {
    return (
      <TabsTitleBar
        platform={platform}
        loadedBuild={loadedBuild}
        me={me}
        section={section}
        clearsTrafficLights={clearsTrafficLights}
        accountActions={accountActions}
        onOpenSettings={onOpenSettings}
        settingsHref={settingsHref}
        onOpenPalette={onOpenPalette}
        updateNotice={updateNotice}
        isMac={isMac}
        modules={modules}
        matterSwitcher={switcher}
        detail={detail}
        detailModuleId={detailModuleId}
        homeHref="#home"
        onHome={onHome}
      />
    )
  }

  if (variant === 'clean') {
    return (
      <CleanTitleBar
        platform={platform}
        loadedBuild={loadedBuild}
        me={me}
        section={section}
        clearsTrafficLights={clearsTrafficLights}
        accountActions={accountActions}
        onOpenSettings={onOpenSettings}
        settingsHref={settingsHref}
        onOpenPalette={onOpenPalette}
        updateNotice={updateNotice}
        isMac={isMac}
        trail={trailWithSwitcher}
        orgName={orgName}
        menu={menu}
        onHome={onHome}
        breadcrumbLabel={breadcrumbLabel}
      />
    )
  }

  return (
    <header
      className={cn(
        'ob-titlebar',
        clearsTrafficLights && 'is-clear-traffic',
        platform === 'desktop' && 'is-drag',
        className,
      )}
    >
      <div className="ob-titlebar__leading is-no-drag">
        {focusMode ? (
          <TitleButton
            label="Leave focus mode"
            onClick={() => onExitFocusMode?.()}
          >
            <ArrowsInSimple size={16} aria-hidden />
          </TitleButton>
        ) : null}
        <TitleButton
          label="Back"
          onClick={
            onBack ??
            (() => {
              if (typeof window !== 'undefined') window.history.back()
            })
          }
        >
          <ArrowLeft size={16} aria-hidden />
        </TitleButton>
        <TitleButton
          label="Forward"
          onClick={
            onForward ??
            (() => {
              if (typeof window !== 'undefined') window.history.forward()
            })
          }
        >
          <ArrowRight size={16} aria-hidden />
        </TitleButton>
      </div>

      <BreadcrumbNav
        trail={trail}
        orgName={orgName}
        lastCrumbSlot={switcher && trail.length > 0 ? switcher : undefined}
        onHome={onHome}
        label={breadcrumbLabel}
      />

      <TitleBarActions
        showSearch={showSearch}
        updateNotice={updateNotice}
        onOpenPalette={onOpenPalette}
        isMac={isMac}
      />
    </header>
  )
}
