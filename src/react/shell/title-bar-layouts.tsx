import type { ReactNode } from 'react'
import { GearSix } from '../icons'
import { ObiterMark } from '../primitives/obiter-mark'
import { ThemeToggle } from '../theme-toggle'
import { cn } from '../lib/cn'
import { AccountMenu } from './account-menu'
import { ModuleTabs } from './module-tabs'
import {
  BreadcrumbNav,
  TitleBarActions,
  titleIconClass,
} from './title-bar-parts'
import type {
  AccountUser,
  AppPlatform,
  Crumb,
  ShellAccountActions,
  ShellModuleItem,
  ShellSection,
} from './types'

export interface TitleBarLayoutProps {
  platform?: AppPlatform
  loadedBuild?: string | null
  me?: AccountUser | null
  section?: ShellSection | null
  clearsTrafficLights?: boolean
  accountActions?: ShellAccountActions
  onOpenSettings?: () => void
  settingsHref?: string
  onOpenPalette?: (trigger: HTMLElement | null) => void
  updateNotice?: ReactNode
  isMac?: boolean
  showSearch?: boolean
  breadcrumbLabel?: string
}

export interface TabsTitleBarProps extends TitleBarLayoutProps {
  modules: readonly ShellModuleItem[]
  matterSwitcher?: ReactNode
  detail?: ReactNode
  detailModuleId?: string
  homeHref?: string
  onHome?: () => void
}

export function TabsTitleBar({
  platform = 'web',
  me,
  section,
  clearsTrafficLights = false,
  accountActions,
  onOpenSettings,
  settingsHref = '#settings',
  onOpenPalette,
  updateNotice,
  isMac,
  modules,
  matterSwitcher,
  detail,
  detailModuleId,
  homeHref = '#home',
  onHome,
}: TabsTitleBarProps) {
  const settingsCurrent = section === 'settings'
  return (
    <header
      className={cn(
        'ob-titlebar',
        'ob-titlebar--tabs',
        clearsTrafficLights && 'is-clear-traffic',
        platform === 'desktop' && 'is-drag',
      )}
    >
      <div className="ob-titlebar__leading is-no-drag">
        <a
          href={homeHref}
          onClick={onHome}
          aria-label="Obiter home"
          className="ob-shell-title-home"
        >
          <ObiterMark className="ob-shell-title-home__mark" title="" />
        </a>
        <ModuleTabs
          modules={modules}
          section={section}
          matterSwitcher={matterSwitcher}
          detail={detail}
          detailModuleId={detailModuleId}
        />
      </div>
      <div className="ob-titlebar__actions is-no-drag">
        <TitleBarActions
          showSearch
          updateNotice={updateNotice}
          onOpenPalette={onOpenPalette}
          isMac={isMac}
        />
        <button
          type="button"
          aria-label="Settings"
          aria-current={settingsCurrent ? 'page' : undefined}
          onClick={onOpenSettings}
          className={titleIconClass}
        >
          <GearSix size={16} aria-hidden />
        </button>
        <ThemeToggle />
        <AccountMenu user={me} platform={platform} actions={accountActions} />
      </div>
    </header>
  )
}

export interface CleanTitleBarProps extends TitleBarLayoutProps {
  trail: readonly Crumb[]
  orgName?: string | null
  menu?: ReactNode
  homeHref?: string
  onHome?: () => void
}

export function CleanTitleBar({
  platform = 'web',
  clearsTrafficLights = false,
  onOpenPalette,
  updateNotice,
  isMac,
  trail,
  orgName,
  menu,
  homeHref,
  onHome,
  breadcrumbLabel,
}: CleanTitleBarProps) {
  return (
    <header
      className={cn(
        'ob-titlebar',
        'ob-titlebar--clean',
        clearsTrafficLights && 'is-clear-traffic',
        platform === 'desktop' && 'is-drag',
      )}
    >
      <div className="ob-titlebar__leading is-no-drag">
        {menu}
        <BreadcrumbNav
          trail={trail}
          orgName={orgName}
          homeHref={homeHref}
          onHome={onHome}
          label={breadcrumbLabel}
        />
      </div>
      <TitleBarActions
        showSearch
        updateNotice={updateNotice}
        onOpenPalette={onOpenPalette}
        isMac={isMac}
      />
    </header>
  )
}
