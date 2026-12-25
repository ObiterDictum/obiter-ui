import { useEffect, useId, useMemo, useState, type KeyboardEvent } from 'react'
import { MagnifyingGlass } from '../icons/shell'
import { Dialog, DialogContent, DialogTitle } from '../primitives/dialog'
import { KeyboardHint } from '../primitives/keyboard-hint'
import { cn } from '../lib/cn'
import { formatShortcut, useIsMacPlatform } from './shell-shortcuts'
import type { PaletteGroup, PaletteRow } from './types'

export interface CommandPaletteDialogProps {
  open?: boolean
  onClose: () => void
  groups: readonly PaletteGroup[]
  onSelect?: (row: PaletteRow) => void
  query?: string
  initialQuery?: string
  onQueryChange?: (query: string) => void
  filterRows?: boolean
  title?: string
  inputLabel?: string
  placeholder?: string
  emptyLabel?: (query: string) => string
  isMac?: boolean
}

function normaliseId(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]/g, '')
}

function matches(row: PaletteRow, query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  if (row.label.toLowerCase().includes(needle)) return true
  return Boolean(row.hint?.toLowerCase().includes(needle))
}

export function CommandPaletteDialog({
  open = true,
  onClose,
  groups,
  onSelect,
  query: controlledQuery,
  initialQuery = '',
  onQueryChange,
  filterRows = true,
  title = 'Search Obiter',
  inputLabel = 'Search Obiter',
  placeholder = 'Search matters, documents and commands',
  emptyLabel = (value) => `No matches for “${value.trim()}”.`,
  isMac,
}: CommandPaletteDialogProps) {
  const detected = useIsMacPlatform()
  const mac = isMac ?? detected
  const idPrefix = normaliseId(useId())
  const resultsId = `${idPrefix}-results`
  const [internalQuery, setInternalQuery] = useState(initialQuery)
  const query = controlledQuery ?? internalQuery
  const [activeIndex, setActiveIndex] = useState(0)

  const visibleGroups = useMemo(() => {
    if (!filterRows) return groups
    return groups
      .map((group) => ({
        ...group,
        rows: group.rows.filter((row) => matches(row, query)),
      }))
      .filter((group) => group.rows.length > 0)
  }, [filterRows, groups, query])
  const rows = useMemo(
    () => visibleGroups.flatMap((group) => group.rows),
    [visibleGroups],
  )
  const activeRow = rows.length
    ? rows[Math.min(activeIndex, rows.length - 1)]
    : null

  useEffect(() => {
    if (activeIndex >= rows.length && rows.length > 0) setActiveIndex(0)
  }, [activeIndex, rows.length])

  function rowElementId(id: string) {
    return `${idPrefix}-row-${normaliseId(id)}`
  }

  function updateQuery(next: string) {
    if (controlledQuery === undefined) setInternalQuery(next)
    onQueryChange?.(next)
    setActiveIndex(0)
  }

  function moveActive(delta: number) {
    if (rows.length === 0) return
    let next = Math.min(activeIndex, rows.length - 1)
    for (let step = 0; step < rows.length; step += 1) {
      next = (next + delta + rows.length) % rows.length
      if (!rows[next]?.disabled) break
    }
    setActiveIndex(next)
    const row = rows[next]
    if (!row) return
    document
      .getElementById(rowElementId(row.id))
      ?.scrollIntoView({ block: 'nearest' })
  }

  function activate(row: PaletteRow) {
    if (row.disabled) return
    row.onClick?.()
    onSelect?.(row)
    onClose()
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      moveActive(event.key === 'ArrowDown' ? 1 : -1)
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(Math.max(rows.length - 1, 0))
      return
    }
    if (event.key !== 'Enter') return
    event.preventDefault()
    if (!activeRow) return
    const element = document.getElementById(rowElementId(activeRow.id))
    if (!element) return
    if (
      (event.metaKey || event.ctrlKey) &&
      element instanceof HTMLAnchorElement
    ) {
      window.open(element.href, '_blank', 'noopener')
      onClose()
      return
    }
    element.click()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogContent surface="palette" className="ob-shell-palette">
        <DialogTitle className="ob-sr">{title}</DialogTitle>
        <div className="ob-shell-palette__head">
          <MagnifyingGlass
            size={16}
            className="ob-shell-palette__search-icon"
            aria-hidden
          />
          <input
            autoFocus
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded
            aria-autocomplete="list"
            aria-controls={resultsId}
            aria-activedescendant={
              activeRow ? rowElementId(activeRow.id) : undefined
            }
            aria-label={inputLabel}
            placeholder={placeholder}
            className="ob-shell-palette__input"
          />
          <KeyboardHint className="ob-shell-palette__shortcut">
            {formatShortcut(['primary', 'K'], mac)}
          </KeyboardHint>
        </div>

        <div
          id={resultsId}
          role="listbox"
          aria-label="Results"
          className="ob-shell-palette__results"
        >
          {rows.length === 0 ? (
            <p className="ob-shell-palette__empty">{emptyLabel(query)}</p>
          ) : (
            visibleGroups.map((group) => (
              <div
                key={group.id}
                role="group"
                aria-label={group.label}
                className="ob-shell-palette__group"
              >
                <p aria-hidden className="ob-shell-palette__group-heading">
                  {group.label}
                </p>
                {group.rows.map((row) => {
                  const active = row.id === activeRow?.id
                  const content = (
                    <>
                      <span className="ob-shell-palette__row-main">
                        <span className="ob-shell-palette__row-label">
                          {row.label}
                        </span>
                        {row.hint ? (
                          <span className="ob-shell-palette__row-hint">
                            {row.hint}
                          </span>
                        ) : null}
                      </span>
                      {row.shortcut ? (
                        <span className="ob-shell-shortcut">
                          <KeyboardHint>{row.shortcut}</KeyboardHint>
                        </span>
                      ) : null}
                    </>
                  )
                  const shared = {
                    id: rowElementId(row.id),
                    role: 'option',
                    'aria-selected': active,
                    'aria-disabled': row.disabled || undefined,
                    className: cn(
                      'ob-shell-palette__row',
                      active && 'is-active',
                      row.disabled && 'is-disabled',
                    ),
                  }
                  if (row.href) {
                    return (
                      <a
                        key={row.id}
                        href={row.href}
                        {...shared}
                        onClick={(event) => {
                          if (row.disabled) {
                            event.preventDefault()
                            return
                          }
                          row.onClick?.()
                          onSelect?.(row)
                          onClose()
                        }}
                        onMouseMove={() =>
                          setActiveIndex(
                            rows.findIndex(
                              (candidate) => candidate.id === row.id,
                            ),
                          )
                        }
                      >
                        {content}
                      </a>
                    )
                  }
                  return (
                    <button
                      key={row.id}
                      type="button"
                      {...shared}
                      onClick={() => activate(row)}
                      onMouseMove={() =>
                        setActiveIndex(
                          rows.findIndex(
                            (candidate) => candidate.id === row.id,
                          ),
                        )
                      }
                    >
                      {content}
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>

        <footer className="ob-shell-palette__foot">
          <span className="ob-shell-palette__hint">
            <KeyboardHint>↑</KeyboardHint>
            <KeyboardHint>↓</KeyboardHint>
            move
          </span>
          <span className="ob-shell-palette__hint">
            <KeyboardHint>↵</KeyboardHint>
            open
          </span>
          <span className="ob-shell-palette__hint">
            <KeyboardHint>Esc</KeyboardHint>
            close
          </span>
        </footer>
      </DialogContent>
    </Dialog>
  )
}
