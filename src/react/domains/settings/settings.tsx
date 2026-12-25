import type { ReactNode } from 'react'
import {
  Clock,
  Feather,
  GearSix,
  House,
  Lock,
  MagnifyingGlass,
  Scales,
  Sun,
  User,
  Users,
} from '../../icons'
import { PageScaffold } from '../../shell/page-scaffold'
import { cn } from '../../lib/cn'
import { SETTINGS_SECTIONS, type SettingsSectionId } from './settings-sections'

const SECTION_ICONS = {
  account: User,
  security: Lock,
  preferences: Sun,
  activity: Clock,
  organisation: House,
  members: Users,
  modules: Scales,
  'audit-log': MagnifyingGlass,
  'model-traces': GearSix,
  integrations: Scales,
  agent: Feather,
} as const

export interface SettingsNavigationProps {
  sections?: typeof SETTINGS_SECTIONS
  current: SettingsSectionId
  onSelect: (section: SettingsSectionId) => void
  label?: string
}

export function SettingsNavigation({
  sections = SETTINGS_SECTIONS,
  current,
  onSelect,
  label = 'Settings sections',
}: SettingsNavigationProps) {
  return (
    <nav aria-label={label} className="ob-settings-nav">
      {sections.map((section) => {
        const Icon = SECTION_ICONS[section.id] ?? GearSix
        const active = section.id === current
        return (
          <button
            key={section.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onSelect(section.id)}
            className={cn('ob-settings-nav__item', active && 'is-current')}
          >
            <span aria-hidden className="ob-settings-nav__icon">
              <Icon size={16} />
            </span>
            <span>{section.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

export interface SettingsRouteViewProps {
  sections?: typeof SETTINGS_SECTIONS
  current: SettingsSectionId
  onSelect: (section: SettingsSectionId) => void
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  navLabel?: string
  children: ReactNode
}

export function SettingsRouteView({
  sections = SETTINGS_SECTIONS,
  current,
  onSelect,
  title,
  description,
  actions,
  navLabel = 'Settings sections',
  children,
}: SettingsRouteViewProps) {
  const section = sections.find((item) => item.id === current) ?? sections[0]
  return (
    <PageScaffold
      title={title ?? section?.label}
      description={description ?? section?.description}
      actions={actions}
    >
      <div className="ob-settings-layout">
        <SettingsNavigation
          sections={sections}
          current={section?.id ?? 'account'}
          onSelect={onSelect}
          label={navLabel}
        />
        <div className="ob-settings-content">{children}</div>
      </div>
    </PageScaffold>
  )
}
