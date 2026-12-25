import type { ReactNode } from 'react'
import { GearSix } from '../icons'
import { ObiterMark } from '../primitives/obiter-mark'
import { Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip'
import { ThemeToggle } from '../theme-toggle'
import { cn } from '../lib/cn'
import { AccountMenu } from './account-menu'
import { RailItem, SidebarCollapseToggle } from './sidebar-rows'
import { moduleShortcut } from './shell-shortcuts'
import type {
  AccountUser,
  AppPlatform,
  ShellAccountActions,
  ShellModuleItem,
  ShellSection,
} from './types'

export interface SidebarRailProps {
  id?: string
  label?: string
  platform?: AppPlatform
  modules: readonly ShellModuleItem[]
  section?: ShellSection | null
  user?: AccountUser | null
  accountActions?: ShellAccountActions
  onExpand: () => void
  onHome?: () => void
  onOpenSettings?: () => void
  themeToggle?: boolean
  clearsTrafficLights?: boolean
  isMac?: boolean
  className?: string
}

function RailSlot({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return <div className={cn('ob-shell-rail__slot', className)}>{children}</div>
}

export function SidebarRail({
  id,
  label = 'Workspace',
  platform = 'web',
  modules,
  section,
  user,
  accountActions,
  onExpand,
  onHome,
  onOpenSettings,
  themeToggle = true,
  clearsTrafficLights = false,
  isMac,
  className,
}: SidebarRailProps) {
  const settingsCurrent = section === 'settings'
  return (
    <nav
      id={id}
      aria-label={label}
      className={cn(
        'ob-shell-rail',
        clearsTrafficLights && 'is-clear-traffic',
        className,
      )}
    >
      <a
        href="#home"
        aria-label="Obiter home"
        onClick={onHome}
        className="ob-shell-rail__home"
      >
        <ObiterMark className="ob-shell-rail__mark" title="" />
      </a>
      {modules.map((module) => (
        <RailItem
          key={module.id}
          label={module.label}
          href={module.href}
          icon={module.icon}
          count={module.count}
          alertTone={module.alertTone}
          current={section === module.id}
          shortcut={moduleShortcut(module.id)}
          onClick={module.onClick}
          isMac={isMac}
        />
      ))}
      <span className="ob-shell-rail__spacer" />
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              aria-label="Settings"
              aria-current={settingsCurrent ? 'page' : undefined}
              onClick={onOpenSettings}
              className="ob-shell-rail__settings"
            >
              <GearSix size={16} aria-hidden />
            </button>
          }
        />
        <TooltipContent side="right" className="ob-shell-rail-tooltip">
          Settings
        </TooltipContent>
      </Tooltip>
      {themeToggle ? (
        <RailSlot>
          <ThemeToggle />
        </RailSlot>
      ) : null}
      <RailSlot className="ob-shell-rail__slot--collapse">
        <SidebarCollapseToggle
          expanded={false}
          onToggle={onExpand}
          side="right"
          isMac={isMac}
        />
      </RailSlot>
      <RailSlot>
        <AccountMenu user={user} platform={platform} actions={accountActions} />
      </RailSlot>
    </nav>
  )
}
