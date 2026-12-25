import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { countNote, countToneClass } from './sidebar-rows'
import type { ShellModuleItem, ShellSection } from './types'

function ModuleTab({
  label,
  href,
  icon: Icon,
  count,
  alertTone,
  current,
  onClick,
}: {
  label: string
  href: string
  icon: ShellModuleItem['icon']
  count?: number
  alertTone?: ShellModuleItem['alertTone']
  current: boolean
  onClick?: () => void
}) {
  const note = countNote(label, count)
  const toneClass = countToneClass(label, alertTone)
  return (
    <a
      href={href}
      onClick={onClick}
      title={note ?? undefined}
      aria-current={current ? 'page' : undefined}
      className={cn('ob-shell-module-tab', current && 'is-current')}
    >
      <Icon size={16} weight={current ? 'fill' : 'regular'} aria-hidden />
      <span>{label}</span>
      {alertTone === 'danger' && count ? (
        <span aria-hidden className="ob-shell-danger-dot" />
      ) : null}
      {count ? (
        <span className={cn('ob-shell-module-tab__count', toneClass)}>
          {count}
        </span>
      ) : null}
    </a>
  )
}

export interface ModuleTabsProps {
  modules: readonly ShellModuleItem[]
  section?: ShellSection | null
  matterSwitcher?: ReactNode
  detail?: ReactNode
  detailModuleId?: string
  label?: string
}

export function ModuleTabs({
  modules,
  section,
  matterSwitcher,
  detail,
  detailModuleId,
  label = 'Modules',
}: ModuleTabsProps) {
  return (
    <nav aria-label={label} className="ob-shell-module-tabs">
      {modules.map((module) => (
        <span key={module.id} className="ob-shell-module-tabs__item">
          <ModuleTab
            label={module.label}
            href={module.href}
            icon={module.icon}
            count={module.count}
            alertTone={module.alertTone}
            current={section === module.id}
            onClick={module.onClick}
          />
          {module.id === 'matters' && matterSwitcher ? matterSwitcher : null}
          {detail && detailModuleId === module.id && section === module.id ? (
            <span className="ob-shell-module-tabs__detail">{detail}</span>
          ) : null}
        </span>
      ))}
    </nav>
  )
}
