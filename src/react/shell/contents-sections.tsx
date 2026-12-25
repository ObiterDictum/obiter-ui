import type { ReactNode } from 'react'
import { CaretRight, FileText } from '../icons/shell'
import { Skeleton } from '../primitives/skeleton'
import { cn } from '../lib/cn'

export type ContentsTone = 'danger' | 'warning' | 'info' | 'subtle'

export interface ContentsListItem {
  id: string
  label: string
  meta?: string
  tone?: ContentsTone
  href?: string
  current?: boolean
  icon?: ReactNode
  wrap?: boolean
  onClick?: () => void
}

export interface ContentsGroupData {
  id: string
  title: string
  count?: number
  rows: ContentsListItem[]
  more?: ReactNode
}

export function ContentsGroup({
  title,
  count,
  children,
}: {
  title: ReactNode
  count?: number
  children: ReactNode
}) {
  return (
    <section className="ob-shell-contents-group">
      <h3 className="ob-shell-contents-group__title">
        {title}
        {count ? (
          <span aria-hidden className="ob-shell-contents-group__count">
            {count}
          </span>
        ) : null}
      </h3>
      {children}
    </section>
  )
}

export function ContentsNote({ children }: { children: ReactNode }) {
  return <p className="ob-shell-contents-note">{children}</p>
}

function toneClass(tone?: ContentsTone) {
  return tone ? `is-${tone}` : 'is-subtle'
}

export function ContentsRow({
  label,
  meta,
  tone,
  href,
  current,
  icon,
  wrap,
  onClick,
  title,
}: {
  label: ReactNode
  meta?: string
  tone?: ContentsTone
  href?: string
  current?: boolean
  icon?: ReactNode
  wrap?: boolean
  onClick?: () => void
  title?: string
}) {
  const className = cn('ob-shell-contents-row', current && 'is-current')
  const content = (
    <>
      {icon}
      <span
        className={cn(
          'ob-shell-contents-row__label',
          wrap && 'ob-shell-contents-row__label--wrap',
        )}
        title={title}
      >
        {label}
      </span>
      {meta ? (
        <span className={cn('ob-shell-contents-row__meta', toneClass(tone))}>
          {meta}
        </span>
      ) : null}
    </>
  )
  if (href) {
    return (
      <a
        href={href}
        aria-current={current ? 'page' : undefined}
        onClick={onClick}
        className={className}
      >
        {content}
      </a>
    )
  }
  return (
    <button
      type="button"
      aria-current={current ? 'page' : undefined}
      onClick={onClick}
      className={className}
    >
      {content}
    </button>
  )
}

export interface ContentsFilterOption {
  id: string
  label: string
}

export function ContentsFilter({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly ContentsFilterOption[]
  value: string
  onChange?: (id: string) => void
}) {
  return (
    <div role="group" aria-label={label} className="ob-shell-contents-filter">
      {options.map((option) => {
        const pressed = value === option.id
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange?.(option.id)}
            className={cn(
              'ob-shell-contents-filter__item',
              pressed && 'is-active',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

const DEFAULT_MATTER_FILTERS = [
  { id: 'active', label: 'Active' },
  { id: 'archived', label: 'Archived' },
  { id: 'all', label: 'All' },
] as const

export interface MattersListContentsProps {
  filters?: readonly ContentsFilterOption[]
  activeFilter?: string
  onFilterChange?: (id: string) => void
  recent?: readonly ContentsListItem[]
  onSelectMatter?: (id: string) => void
}

export function MattersListContents({
  filters = DEFAULT_MATTER_FILTERS,
  activeFilter = 'active',
  onFilterChange,
  recent = [],
  onSelectMatter,
}: MattersListContentsProps) {
  return (
    <div className="ob-shell-contents-stack">
      <ContentsGroup title="Filters">
        <ContentsFilter
          label="Filter matters"
          options={filters}
          value={activeFilter}
          onChange={onFilterChange}
        />
      </ContentsGroup>
      <ContentsGroup title="Recent matters">
        {recent.length === 0 ? (
          <ContentsNote>No matters yet.</ContentsNote>
        ) : (
          recent.map((item) => (
            <ContentsRow
              key={item.id}
              label={item.label}
              meta={item.meta}
              href={item.href ?? `#matter-${item.id}`}
              onClick={
                onSelectMatter ? () => onSelectMatter(item.id) : item.onClick
              }
            />
          ))
        )}
      </ContentsGroup>
    </div>
  )
}

export interface MatterContentsProps {
  documents?: readonly ContentsListItem[]
  documentsLoading?: boolean
  checks?: readonly ContentsListItem[]
  onSelectDocument?: (id: string) => void
  onSelectCheck?: (id: string) => void
}

export function MatterContents({
  documents = [],
  documentsLoading = false,
  checks = [],
  onSelectDocument,
  onSelectCheck,
}: MatterContentsProps) {
  return (
    <div className="ob-shell-contents-stack">
      <ContentsGroup title="Documents" count={documents.length}>
        {documentsLoading ? (
          <Skeleton className="ob-shell-contents-skeleton" />
        ) : documents.length === 0 ? (
          <ContentsNote>No documents yet.</ContentsNote>
        ) : (
          documents.map((document) => (
            <ContentsRow
              key={document.id}
              label={document.label}
              meta={document.meta}
              tone={document.tone}
              current={document.current}
              href={document.href}
              icon={
                document.icon ?? (
                  <FileText
                    size={14}
                    aria-hidden
                    className="ob-shell-contents-row__icon"
                  />
                )
              }
              onClick={
                onSelectDocument
                  ? () => onSelectDocument(document.id)
                  : document.onClick
              }
            />
          ))
        )}
      </ContentsGroup>

      {checks.length > 0 ? (
        <ContentsGroup title="Checks" count={checks.length}>
          {checks.map((check) => (
            <ContentsRow
              key={check.id}
              label={check.label}
              meta={check.meta}
              tone={check.tone}
              href={check.href}
              current={check.current}
              icon={check.icon}
              wrap={check.wrap}
              onClick={
                onSelectCheck ? () => onSelectCheck(check.id) : check.onClick
              }
            />
          ))}
        </ContentsGroup>
      ) : null}
    </div>
  )
}

function GroupedContents({
  groups,
  loading,
  error,
  emptyLabel,
  empty,
  errorLabel,
}: {
  groups: readonly ContentsGroupData[]
  loading?: boolean
  error?: ReactNode
  emptyLabel: string
  empty?: boolean
  errorLabel: string
}) {
  if (loading) return <Skeleton className="ob-shell-contents-skeleton--block" />
  if (error) return <ContentsNote>{errorLabel}</ContentsNote>
  if (empty || groups.length === 0)
    return <ContentsNote>{emptyLabel}</ContentsNote>
  return (
    <div className="ob-shell-contents-stack">
      {groups.map((group) => (
        <ContentsGroup key={group.id} title={group.title} count={group.count}>
          {group.rows.map((row) => (
            <ContentsRow
              key={row.id}
              label={row.label}
              meta={row.meta}
              tone={row.tone}
              href={row.href}
              current={row.current}
              icon={row.icon}
              wrap={row.wrap}
              onClick={row.onClick}
            />
          ))}
          {group.more ? <ContentsNote>{group.more}</ContentsNote> : null}
        </ContentsGroup>
      ))}
    </div>
  )
}

export interface VerifyContentsProps {
  groups: readonly ContentsGroupData[]
  loading?: boolean
  error?: ReactNode
  empty?: boolean
}

export function VerifyContents({
  groups,
  loading,
  error,
  empty,
}: VerifyContentsProps) {
  return (
    <GroupedContents
      groups={groups}
      loading={loading}
      error={error}
      empty={empty}
      emptyLabel="No Verify runs yet."
      errorLabel="Verify runs could not be loaded. Try again."
    />
  )
}

export interface RedactContentsProps {
  groups: readonly ContentsGroupData[]
  loading?: boolean
  error?: ReactNode
  empty?: boolean
}

export function RedactContents({
  groups,
  loading,
  error,
  empty,
}: RedactContentsProps) {
  return (
    <GroupedContents
      groups={groups}
      loading={loading}
      error={error}
      empty={empty}
      emptyLabel="No redaction runs yet."
      errorLabel="Redaction runs could not be loaded. Try again."
    />
  )
}

export interface SearchContentsProps {
  recent: readonly string[]
  onSelectSearch?: (query: string) => void
}

export function SearchContents({
  recent,
  onSelectSearch,
}: SearchContentsProps) {
  if (recent.length === 0)
    return <ContentsNote>No recent searches.</ContentsNote>
  return (
    <div className="ob-shell-contents-stack">
      {recent.map((search) => (
        <ContentsRow
          key={search}
          label={search}
          href="#search"
          onClick={onSelectSearch ? () => onSelectSearch(search) : undefined}
        />
      ))}
    </div>
  )
}

export interface SettingsContentsSection {
  id: string
  label: string
  icon?: ReactNode
  href?: string
}

export interface SettingsContentsProps {
  sections: readonly SettingsContentsSection[]
  currentId?: string
  onSelectSection?: (id: string) => void
  label?: string
}

export function SettingsContents({
  sections,
  currentId,
  onSelectSection,
  label = 'Settings sections',
}: SettingsContentsProps) {
  return (
    <nav aria-label={label} className="ob-shell-settings-contents">
      {sections.map((section) => {
        const current = section.id === currentId
        return (
          <a
            key={section.id}
            href={section.href ?? `#settings-${section.id}`}
            aria-current={current ? 'page' : undefined}
            onClick={
              onSelectSection ? () => onSelectSection(section.id) : undefined
            }
            className={cn(
              'ob-shell-contents-row',
              'ob-shell-settings-contents__row',
              current && 'is-current',
            )}
          >
            {section.icon}
            <span className="ob-shell-contents-row__label">
              {section.label}
            </span>
            {current ? (
              <CaretRight
                size={12}
                aria-hidden
                className="ob-shell-settings-contents__caret"
              />
            ) : null}
          </a>
        )
      })}
    </nav>
  )
}
