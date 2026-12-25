import type { ReactNode } from 'react'
import { GearSix } from '../icons'
import { ObiterMark } from '../primitives/obiter-mark'
import { ThemeToggle } from '../theme-toggle'
import { cn } from '../lib/cn'
import { AccountMenu } from './account-menu'
import { PaletteTrigger } from './palette-trigger'
import { MatterRow, ModuleRow, SidebarCollapseToggle } from './sidebar-rows'
import type {
  AccountUser,
  AppPlatform,
  MatterSummary,
  ShellAccountActions,
  ShellModuleItem,
  ShellSection,
} from './types'

export interface SidebarProps {
  id?: string
  label?: string
  orgName?: string | null
  platform?: AppPlatform
  modules: readonly ShellModuleItem[]
  section?: ShellSection | null
  recentMatters?: readonly MatterSummary[]
  currentMatterId?: string | null
  user?: AccountUser | null
  accountActions?: ShellAccountActions
  onCollapse: () => void
  onOpenPalette?: (trigger: HTMLElement | null) => void
  onOpenSettings?: () => void
  onSelectMatter?: (matterId: string) => void
  themeToggle?: boolean
  clearsTrafficLights?: boolean
  paletteTrigger?: ReactNode
  className?: string
}

export function Sidebar({
  id,
  label = 'Workspace',
  orgName,
  platform = 'web',
  modules,
  section,
  recentMatters = [],
  currentMatterId = null,
  user,
  accountActions,
  onCollapse,
  onOpenPalette,
  onOpenSettings,
  onSelectMatter,
  themeToggle = true,
  clearsTrafficLights = false,
  paletteTrigger,
  className,
}: SidebarProps) {
  const settingsCurrent = section === 'settings'
  return (
    <aside
      id={id}
      aria-label={label}
      className={cn(
        'ob-shell-sidebar',
        clearsTrafficLights && 'is-clear-traffic',
        className,
      )}
    >
      <div className="ob-shell-sidebar__brand">
        <ObiterMark className="ob-shell-sidebar__mark" title="" />
        <div className="ob-shell-sidebar__brand-text">
          <p className="ob-shell-sidebar__name">Obiter</p>
          {orgName ? <p className="ob-shell-sidebar__org">{orgName}</p> : null}
        </div>
      </div>

      {paletteTrigger ?? (
        <PaletteTrigger variant="sidebar" onOpen={onOpenPalette} />
      )}

      <nav aria-label={label} className="ob-shell-sidebar__nav">
        <ul className="ob-shell-sidebar__list">
          {modules.map((module) => (
            <li key={module.id}>
              <ModuleRow
                label={module.label}
                href={module.href}
                icon={module.icon}
                count={module.count}
                alertTone={module.alertTone}
                current={section === module.id}
                onClick={module.onClick}
              />
            </li>
          ))}
        </ul>

        {recentMatters.length > 0 ? (
          <div className="ob-shell-sidebar__recent">
            <p className="ob-shell-sidebar__recent-title">Recent matters</p>
            <ul className="ob-shell-sidebar__list">
              {recentMatters.map((matter) => (
                <li key={matter.id}>
                  <MatterRow
                    matter={matter}
                    current={matter.id === currentMatterId}
                    href={`#matter-${matter.id}`}
                    onClick={
                      onSelectMatter
                        ? () => onSelectMatter(matter.id)
                        : undefined
                    }
                  />
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </nav>

      <div className="ob-shell-sidebar__footer">
        <button
          type="button"
          aria-label="Settings"
          aria-current={settingsCurrent ? 'page' : undefined}
          onClick={onOpenSettings}
          className="ob-shell-sidebar__icon-link"
        >
          <GearSix size={16} aria-hidden />
        </button>
        {themeToggle ? <ThemeToggle /> : null}
        <SidebarCollapseToggle expanded onToggle={onCollapse} side="top" />
        <span className="ob-shell-sidebar__account">
          <AccountMenu
            user={user}
            platform={platform}
            actions={accountActions}
          />
        </span>
      </div>
    </aside>
  )
}
