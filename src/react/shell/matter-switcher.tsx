import { useState } from 'react'
import { CaretRight } from '../icons/shell'
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '../primitives/menu'
import { cn } from '../lib/cn'
import type { MatterSummary } from './types'

export const SWITCHER_LIMIT = 8

function matchMatter(matter: MatterSummary, query: string) {
  const needle = query.toLowerCase()
  if (matter.name.toLowerCase().includes(needle)) return true
  return Boolean(matter.clientReference?.toLowerCase().includes(needle))
}

export function matterChoices(
  matters: readonly MatterSummary[],
  filter: string,
  currentMatterId: string,
  limit = SWITCHER_LIMIT,
): MatterSummary[] {
  const trimmed = filter.trim()
  if (!trimmed) {
    const ordered = [...matters].sort((a, b) =>
      (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''),
    )
    return ordered.slice(0, limit)
  }
  return matters
    .filter((matter) => matter.id !== currentMatterId)
    .filter((matter) => matchMatter(matter, trimmed))
    .slice(0, limit)
}

export interface MatterSwitcherProps {
  matterId: string
  matterName: string
  matters: readonly MatterSummary[]
  onSelectMatter?: (matterId: string) => void
  onAllMatters?: () => void
  limit?: number
}

export function MatterSwitcher({
  matterId,
  matterName,
  matters,
  onSelectMatter,
  onAllMatters,
  limit = SWITCHER_LIMIT,
}: MatterSwitcherProps) {
  const [filter, setFilter] = useState('')
  const choices = matterChoices(matters, filter, matterId, limit)
  return (
    <Menu
      onOpenChange={(open) => {
        if (!open) setFilter('')
      }}
    >
      <MenuTrigger
        render={
          <button
            type="button"
            aria-label={`Switch matter, current matter ${matterName}`}
            className="ob-shell-matter-switcher__trigger"
          />
        }
      >
        <span className="ob-shell-matter-switcher__label">{matterName}</span>
        <CaretRight
          size={12}
          aria-hidden
          className="ob-shell-matter-switcher__caret"
        />
      </MenuTrigger>
      <MenuContent
        aria-label="Switch matter"
        align="start"
        className="ob-shell-matter-switcher__menu"
      >
        <div role="presentation" className="ob-shell-matter-switcher__filter">
          <input
            autoFocus
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            onKeyDown={(event) => event.stopPropagation()}
            aria-label="Filter matters"
            placeholder="Filter matters"
            className="ob-shell-matter-switcher__input"
          />
        </div>
        {choices.length === 0 ? (
          <p role="presentation" className="ob-shell-matter-switcher__empty">
            No matters match “{filter.trim()}”.
          </p>
        ) : (
          choices.map((matter) => (
            <MenuItem
              key={matter.id}
              className="ob-shell-matter-switcher__item"
              onClick={() => onSelectMatter?.(matter.id)}
            >
              <span className="ob-shell-matter-switcher__dot-slot">
                {matter.id === matterId ? (
                  <span aria-hidden className="ob-shell-matter-switcher__dot" />
                ) : null}
              </span>
              <span className="ob-shell-matter-switcher__item-main">
                <span className="ob-shell-matter-switcher__name">
                  {matter.name}
                </span>
                {matter.clientReference ? (
                  <span className={cn('ob-shell-matter-switcher__reference')}>
                    {matter.clientReference}
                  </span>
                ) : null}
              </span>
            </MenuItem>
          ))
        )}
        <MenuSeparator />
        <MenuItem onClick={onAllMatters}>All matters</MenuItem>
      </MenuContent>
    </Menu>
  )
}
