import { useState } from 'react'
import { ThemeToggle } from '../theme-toggle'
import {
  Popover,
  PopoverPortal,
  PopoverPositioner,
  PopoverPopup,
  PopoverTrigger,
} from '../primitives/popover'
import { ObiterMark } from '../primitives/obiter-mark'
import { GearSix } from '../icons'
import { cn } from '../lib/cn'
import { MatterRow, ModuleRow } from './sidebar-rows'
import type { MatterSummary, ShellModuleItem, ShellSection } from './types'

export interface ShellMenuPopupProps {
  modules: readonly ShellModuleItem[]
  section?: ShellSection | null
  recentMatters?: readonly MatterSummary[]
  currentMatterId?: string | null
  accountName?: string | null
  onClose?: () => void
  onSignOut?: () => void
  onOpenSettings?: () => void
  settingsHref?: string
  themeToggle?: boolean
  label?: string
}

export function ShellMenuPopup({
  modules,
  section,
  recentMatters = [],
  currentMatterId = null,
  accountName,
  onClose,
  onSignOut,
  onOpenSettings,
  settingsHref = '#settings',
  themeToggle = true,
  label = 'Obiter menu',
}: ShellMenuPopupProps) {
  return (
    <PopoverPositioner side="bottom" align="start" sideOffset={6}>
      <PopoverPopup aria-label={label} className="ob-shell-menu-popup">
        <nav aria-label="Modules" className="ob-shell-menu-popup__nav">
          {modules.map((module) => (
            <ModuleRow
              key={module.id}
              label={module.label}
              href={module.href}
              icon={module.icon}
              count={module.count}
              alertTone={module.alertTone}
              current={section === module.id}
              onClick={onClose}
            />
          ))}
        </nav>

        {recentMatters.length > 0 ? (
          <div className="ob-shell-menu-popup__recent">
            <p className="ob-shell-menu-popup__recent-title">Recent matters</p>
            <ul className="ob-shell-menu-popup__list">
              {recentMatters.map((matter) => (
                <li key={matter.id}>
                  <MatterRow
                    matter={matter}
                    current={matter.id === currentMatterId}
                    href={`#matter-${matter.id}`}
                    onClick={onClose}
                  />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="ob-shell-menu-popup__foot">
          <a
            href={settingsHref}
            onClick={() => {
              onClose?.()
              onOpenSettings?.()
            }}
            aria-label="Settings"
            aria-current={section === 'settings' ? 'page' : undefined}
            className={cn(
              'ob-shell-menu-popup__settings',
              section === 'settings' && 'is-current',
            )}
          >
            <GearSix size={16} aria-hidden />
          </a>
          {themeToggle ? <ThemeToggle /> : null}
          <span className="ob-shell-menu-popup__name">{accountName}</span>
          <button
            type="button"
            onClick={onSignOut}
            className="ob-shell-menu-popup__signout"
          >
            Sign out
          </button>
        </div>
      </PopoverPopup>
    </PopoverPositioner>
  )
}

export interface ShellMenuButtonProps extends ShellMenuPopupProps {
  triggerClassName?: string
}

export function ShellMenuButton({
  triggerClassName,
  onClose,
  ...popupProps
}: ShellMenuButtonProps) {
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            aria-label="Open Obiter menu"
            className={cn('ob-shell-menu-button', triggerClassName)}
          >
            <ObiterMark className="ob-shell-menu-button__mark" title="" />
          </button>
        }
      />
      <PopoverPortal>
        <ShellMenuPopup
          {...popupProps}
          onClose={() => {
            setOpen(false)
            onClose?.()
          }}
        />
      </PopoverPortal>
    </Popover>
  )
}
