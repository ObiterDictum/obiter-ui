import { useId, useState } from 'react'
import type { BadgeTone } from '../primitives/badge'
import { Badge } from '../primitives/badge'
import { Button } from '../primitives/button'
import { EmptyState } from '../primitives/empty-state'
import { Table, TBody, TD, THead, TH, TR } from '../primitives/table'
import { BookOpen, FileText, Trash } from '../icons'
import { cn } from '../lib/cn'

export type PlaybookRuleSeverity =
  'standard' | 'fallback' | 'unacceptable' | 'escalation'

export type PlaybookSeverityFilter = 'all' | PlaybookRuleSeverity

export const PLAYBOOK_SEVERITY_ORDER: readonly PlaybookRuleSeverity[] = [
  'standard',
  'fallback',
  'unacceptable',
  'escalation',
]

export const PLAYBOOK_SEVERITY_META = {
  standard: { label: 'Standard', tone: 'success' },
  fallback: { label: 'Fallback', tone: 'info' },
  unacceptable: { label: 'Unacceptable', tone: 'danger' },
  escalation: { label: 'Escalation', tone: 'warning' },
} satisfies Record<PlaybookRuleSeverity, { label: string; tone: BadgeTone }>

export interface PlaybookRuleItem {
  id: string
  clauseArea: string
  severity: PlaybookRuleSeverity
  position: string
  guidance?: string | null
  sampleClause?: string | null
  escalationOwner?: string | null
  sourceReference: string
}

export interface PlaybookSummary {
  id: string
  name: string
  description?: string | null
  jurisdiction?: string | null
  sourceFilename?: string | null
  ruleCount: number
}

export interface PlaybookListProps {
  playbooks: readonly PlaybookSummary[]
  activeId?: string | null
  onSelect?: (playbookId: string) => void
  onDelete?: (playbookId: string) => void
  deletingId?: string | null
  title?: string
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

export function PlaybookList({
  playbooks,
  activeId,
  onSelect,
  onDelete,
  deletingId = null,
  title = 'Firm playbooks',
  headingLevel: Heading = 'h3',
  className,
}: PlaybookListProps) {
  const headingId = useId()
  return (
    <section
      aria-labelledby={headingId}
      className={cn('ob-tables-playbook-list', className)}
    >
      <Heading id={headingId} className="ob-tables-playbook-list__title">
        {title} ({playbooks.length})
      </Heading>
      <ul className="ob-tables-playbook-list__items">
        {playbooks.map((playbook) => {
          const selected = playbook.id === activeId
          return (
            <li key={playbook.id}>
              <div
                className={cn(
                  'ob-tables-playbook-item',
                  selected && 'is-selected',
                )}
              >
                <button
                  type="button"
                  className="ob-tables-playbook-item__main"
                  aria-current={selected ? 'true' : undefined}
                  onClick={() => onSelect?.(playbook.id)}
                >
                  <span className="ob-tables-playbook-item__head">
                    <span className="ob-tables-playbook-item__name">
                      {playbook.name}
                    </span>
                    <Badge tone="neutral">
                      {playbook.ruleCount}{' '}
                      {playbook.ruleCount === 1 ? 'rule' : 'rules'}
                    </Badge>
                  </span>
                  <span className="ob-tables-playbook-item__meta">
                    {playbook.jurisdiction ? (
                      <span>{playbook.jurisdiction}</span>
                    ) : null}
                    {playbook.sourceFilename ? (
                      <span className="ob-tables-playbook-item__file">
                        <FileText size={12} aria-hidden="true" />
                        <span>{playbook.sourceFilename}</span>
                      </span>
                    ) : null}
                  </span>
                </button>
                {onDelete ? (
                  <button
                    type="button"
                    className="ob-tables-icon-button ob-tables-icon-button--danger"
                    aria-label={`Delete ${playbook.name}`}
                    disabled={deletingId === playbook.id}
                    onClick={() => onDelete(playbook.id)}
                  >
                    <Trash size={14} aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export interface PlaybookDetailPanelProps {
  playbook: PlaybookSummary
  rules: readonly PlaybookRuleItem[]
  severityFilter?: PlaybookSeverityFilter
  onSeverityFilterChange?: (filter: PlaybookSeverityFilter) => void
  titleAs?: 'h2' | 'h3' | 'h4'
  className?: string
}

export function PlaybookDetailPanel({
  playbook,
  rules,
  severityFilter: controlledFilter,
  onSeverityFilterChange,
  titleAs: Heading = 'h3',
  className,
}: PlaybookDetailPanelProps) {
  const [internalFilter, setInternalFilter] =
    useState<PlaybookSeverityFilter>('all')
  const severityFilter = controlledFilter ?? internalFilter
  const headingId = useId()

  function setFilter(next: PlaybookSeverityFilter) {
    if (controlledFilter === undefined) setInternalFilter(next)
    onSeverityFilterChange?.(next)
  }

  const filteredRules =
    severityFilter === 'all'
      ? rules
      : rules.filter((rule) => rule.severity === severityFilter)

  return (
    <section
      aria-labelledby={headingId}
      className={cn('ob-tables-playbook-detail', className)}
    >
      <div className="ob-tables-playbook-detail__head">
        <Heading id={headingId} className="ob-tables-section__title">
          {playbook.name}
        </Heading>
        {playbook.description ? (
          <p className="ob-tables-section__description">
            {playbook.description}
          </p>
        ) : null}
        <div className="ob-tables-playbook-detail__meta">
          {playbook.jurisdiction ? (
            <Badge tone="neutral">{playbook.jurisdiction}</Badge>
          ) : null}
          {playbook.sourceFilename ? (
            <span className="ob-tables-playbook-item__file">
              <FileText size={13} aria-hidden="true" />
              {playbook.sourceFilename}
            </span>
          ) : null}
          <span>
            {rules.length} {rules.length === 1 ? 'rule' : 'rules'}
          </span>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter rules by severity"
        className="ob-tables-filter-row"
      >
        <Button
          type="button"
          size="sm"
          variant={severityFilter === 'all' ? 'primary' : 'secondary'}
          aria-pressed={severityFilter === 'all'}
          onClick={() => setFilter('all')}
        >
          All ({rules.length})
        </Button>
        {PLAYBOOK_SEVERITY_ORDER.map((severity) => {
          const count = rules.filter(
            (rule) => rule.severity === severity,
          ).length
          const active = severityFilter === severity
          return (
            <Button
              key={severity}
              type="button"
              size="sm"
              variant={active ? 'primary' : 'secondary'}
              aria-pressed={active}
              onClick={() => setFilter(severity)}
            >
              {PLAYBOOK_SEVERITY_META[severity].label} ({count})
            </Button>
          )
        })}
      </div>

      {filteredRules.length === 0 ? (
        <EmptyState
          title="No matching rules"
          body="No rules in this playbook match the selected position filter."
        />
      ) : (
        <Table scrollLabel="Playbook rules" className="ob-table--wide">
          <caption className="ob-sr">Playbook rules</caption>
          <THead>
            <TR className="ob-table__row--static">
              <TH scope="col">Clause area</TH>
              <TH scope="col">Position</TH>
              <TH scope="col">Guidance &amp; sample clause</TH>
              <TH scope="col">Source citation</TH>
            </TR>
          </THead>
          <TBody>
            {filteredRules.map((rule) => {
              const meta = PLAYBOOK_SEVERITY_META[rule.severity]
              return (
                <TR key={rule.id}>
                  <TD className="ob-tables-cell--top ob-tables-playbook-rule__area">
                    {rule.clauseArea}
                  </TD>
                  <TD className="ob-tables-cell--top">
                    <div className="ob-tables-playbook-rule__position">
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                      <span className="ob-tables-playbook-rule__text">
                        {rule.position}
                      </span>
                      {rule.escalationOwner ? (
                        <span className="ob-tables-caption">
                          Escalate to: {rule.escalationOwner}
                        </span>
                      ) : null}
                    </div>
                  </TD>
                  <TD className="ob-tables-cell--top">
                    {rule.guidance ? (
                      <p className="ob-tables-playbook-rule__guidance">
                        {rule.guidance}
                      </p>
                    ) : null}
                    {rule.sampleClause ? (
                      <blockquote className="ob-tables-playbook-rule__sample">
                        {rule.sampleClause}
                      </blockquote>
                    ) : null}
                  </TD>
                  <TD className="ob-tables-cell--top">
                    <Badge tone="brand">
                      <BookOpen size={12} aria-hidden="true" />
                      {rule.sourceReference}
                    </Badge>
                  </TD>
                </TR>
              )
            })}
          </TBody>
        </Table>
      )}
    </section>
  )
}
