import type { ReactElement, ReactNode, Ref } from 'react'
import { SidebarSimple } from '../icons/shell'
import { Tooltip, TooltipContent, TooltipTrigger } from '../primitives/tooltip'
import { cn } from '../lib/cn'
import { ShortcutHint } from './shell-shortcuts'
import type {
  MatterSummary,
  ShellAlertTone,
  ShellCommand,
  ShellIconComponent,
} from './types'

export function countNote(label: string, count?: number) {
  if (!count) return null
  if (label === 'Matters') return `${count} active`
  if (label === 'Verify')
    return `${count} unresolved ${count === 1 ? 'finding' : 'findings'}`
  if (label === 'Redact') return `${count} waiting`
  return `${count}`
}

export function countToneClass(
  label: string,
  alertTone?: ShellAlertTone,
): string {
  if (label === 'Verify')
    return alertTone === 'warning' ? 'is-warning' : 'is-danger'
  if (label === 'Redact') return 'is-info'
  return 'is-subtle'
}

export function matterInitials(matter: MatterSummary): string {
  const reference = matter.clientReference?.match(/^[A-Za-z]+/)?.[0]
  if (reference) return reference.slice(0, 3).toUpperCase()
  return matter.name
    .split(/\s+/)
    .filter((word) => /[A-Za-z]/.test(word[0] ?? ''))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

export function ModuleRow({
  label,
  href,
  icon: Icon,
  count,
  alertTone,
  current,
  onClick,
  className,
}: {
  label: string
  href: string
  icon: ShellIconComponent
  count?: number
  alertTone?: ShellAlertTone
  current?: boolean
  onClick?: () => void
  className?: string
}) {
  const note = countNote(label, count)
  const toneClass = countToneClass(label, alertTone)
  return (
    <a
      href={href}
      onClick={onClick}
      title={note ?? undefined}
      aria-current={current ? 'page' : undefined}
      className={cn('ob-shell-module-row', current && 'is-current', className)}
    >
      <Icon size={16} weight={current ? 'fill' : 'regular'} aria-hidden />
      <span className="ob-shell-module-row__label">{label}</span>
      {alertTone === 'danger' && count ? (
        <span aria-hidden className="ob-shell-danger-dot" />
      ) : null}
      {count ? (
        <span className={cn('ob-shell-module-row__count', toneClass)}>
          {count}
        </span>
      ) : null}
    </a>
  )
}

export function RailItem({
  label,
  href,
  icon: Icon,
  count,
  alertTone,
  current,
  shortcut,
  onClick,
  expanded,
  controls,
  actionRef,
  isMac,
}: {
  label: string
  href?: string
  icon: ShellIconComponent
  count?: number
  alertTone?: ShellAlertTone
  current?: boolean
  shortcut: ShellCommand
  onClick?: () => void
  expanded?: boolean
  controls?: string
  actionRef?: Ref<HTMLButtonElement>
  isMac?: boolean
}) {
  const note = countNote(label, count)
  const accessibleName = note ? `${label}, ${note}` : label
  const content = (
    <>
      <Icon size={16} weight={current ? 'fill' : 'regular'} aria-hidden />
      {alertTone === 'danger' && count ? (
        <span aria-hidden className="ob-shell-rail-item__dot" />
      ) : null}
    </>
  )
  const className = cn('ob-shell-rail-item', current && 'is-current')
  const tooltip = (
    <>
      <span className="ob-shell-tooltip-line">
        {label}
        <ShortcutHint command={shortcut} isMac={isMac} />
      </span>
      {note ? <span className="ob-shell-tooltip-note">{note}</span> : null}
    </>
  )
  const control = onClick ? (
    <button
      type="button"
      ref={actionRef}
      aria-label={accessibleName}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onClick}
      className={className}
    >
      {content}
    </button>
  ) : (
    <a
      href={href ?? '#'}
      aria-label={accessibleName}
      aria-current={current ? 'page' : undefined}
      className={className}
    >
      {content}
    </a>
  )
  return (
    <Tooltip>
      <TooltipTrigger render={control} />
      <TooltipContent side="right" className="ob-shell-rail-tooltip">
        {tooltip}
      </TooltipContent>
    </Tooltip>
  )
}

export function SidebarCollapseToggle({
  expanded,
  onToggle,
  side,
  isMac,
}: {
  expanded: boolean
  onToggle: () => void
  side: 'top' | 'right'
  isMac?: boolean
}) {
  const label = expanded ? 'Collapse sidebar' : 'Expand sidebar'
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            aria-label={label}
            aria-expanded={expanded}
            onClick={onToggle}
            className={cn(
              'ob-shell-collapse-toggle',
              side === 'right' && 'ob-shell-collapse-toggle--rail',
            )}
          >
            <SidebarSimple size={16} aria-hidden />
          </button>
        }
      />
      <TooltipContent
        side={side}
        className={side === 'right' ? 'ob-shell-rail-tooltip' : undefined}
      >
        <span className="ob-shell-tooltip-line">
          {label}
          <ShortcutHint command="toggle-nav" isMac={isMac} />
        </span>
      </TooltipContent>
    </Tooltip>
  )
}

export function MatterRow({
  matter,
  current,
  href,
  onClick,
}: {
  matter: MatterSummary
  current: boolean
  href?: string
  onClick?: () => void
}) {
  return (
    <a
      href={href ?? '#'}
      onClick={onClick}
      aria-current={current ? 'page' : undefined}
      className={cn('ob-shell-matter-row', current && 'is-current')}
    >
      <span aria-hidden className="ob-shell-matter-row__initials">
        {matterInitials(matter)}
      </span>
      <span className="ob-shell-matter-row__main">
        <span className="ob-shell-matter-row__name" title={matter.name}>
          {matter.name}
        </span>
        {matter.clientReference ? (
          <span className="ob-shell-matter-row__reference">
            {matter.clientReference}
          </span>
        ) : null}
      </span>
    </a>
  )
}

export function RailTooltip({
  content,
  children,
  side = 'right',
}: {
  content: ReactNode
  children: ReactElement<Record<string, unknown>>
  side?: 'right' | 'bottom'
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side={side} className="ob-shell-rail-tooltip">
        {content}
      </TooltipContent>
    </Tooltip>
  )
}
