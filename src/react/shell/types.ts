import type { ComponentType, ReactNode } from 'react'

export type AppPlatform = 'web' | 'desktop'

export type ShellLayout = 'sidebar' | 'tabs' | 'clean'

export type ModuleId =
  | 'home'
  | 'search'
  | 'map'
  | 'matters'
  | 'verify'
  | 'redact'
  | 'playbooks'
  | 'agent'

export type ShellSection = ModuleId | 'settings' | 'other'

export type ShellAlertTone = 'danger' | 'warning' | 'success'

export type ShellCommand =
  | 'open-palette'
  | 'toggle-nav'
  | 'toggle-right-slot'
  | 'focus-mode'
  | 'go-home'
  | 'go-matters'
  | 'go-verify'
  | 'go-redact'
  | 'go-playbooks'
  | 'go-search'
  | 'go-map'
  | 'go-agent'

export type ShellIconWeight = 'regular' | 'fill'

export type ShellIconComponent = ComponentType<{
  size?: number | string
  weight?: ShellIconWeight
  className?: string
  'aria-hidden'?: boolean
}>

export interface ShellModuleItem {
  id: ModuleId
  label: string
  href: string
  icon: ShellIconComponent
  count?: number
  alertTone?: ShellAlertTone
  onClick?: () => void
}

export interface MatterSummary {
  id: string
  name: string
  clientReference?: string | null
  updatedAt?: string
}

export interface Crumb {
  label: string
  href?: string
  onClick?: () => void
}

export interface AccountUser {
  name: string
  email: string
  role?: string | null
  organisationName?: string | null
}

export interface ShellAccountActions {
  onAccountSettings?: () => void
  onSendFeedback?: () => void
  onWelcomeGuide?: () => void
  onSignOut?: () => void
}

export interface PaletteRow {
  id: string
  label: string
  hint?: string
  shortcut?: string
  href?: string
  onClick?: () => void
  disabled?: boolean
}

export interface PaletteGroup {
  id: string
  label: string
  rows: PaletteRow[]
}

export type SaveIndicator = 'none' | 'dot' | 'saving' | 'warning' | 'danger'

export type SaveStateStatus =
  'saved' | 'unsaved' | 'saving' | 'failed' | 'stale' | 'blocked'

export interface SaveStateLabel {
  label: string
  detail: string
  indicator: SaveIndicator
  status?: SaveStateStatus
}

export interface DocumentTabStatus {
  save: SaveStateLabel
  trackChanges: boolean
}

export type MatterTabKind = 'overview' | 'document' | 'verify' | 'redact'

export interface MatterTab {
  id: string
  kind: MatterTabKind
  target: string | null
  title: string
  preview: boolean
}

export interface ShellStateAction {
  label: string
  href?: string
  onClick?: () => void
}

export interface ShellRouteHandlers {
  onBack?: () => void
  onForward?: () => void
  onHome?: () => void
  onSettings?: () => void
  onSelectMatter?: (matterId: string) => void
  onAllMatters?: () => void
}

export interface ShellContent {
  children?: ReactNode
}
