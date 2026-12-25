import { useState } from 'react'
import { BookOpen, FileText, Plus, Trash, Warning } from '../../icons'
import { Badge, type BadgeTone } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { EmptyState } from '../../primitives/empty-state'
import { Skeleton } from '../../primitives/skeleton'
import { Table, TBody, TD, TH, THead, TR } from '../../primitives/table'
import { PageScaffold } from '../../shell/page-scaffold'
import { CompilePlaybookForm } from './playbooks-forms'
import type { Playbook, PlaybookRule, PlaybookRuleSeverity } from './types'

const SEVERITY_ORDER: readonly PlaybookRuleSeverity[] = [
  'standard',
  'fallback',
  'unacceptable',
  'escalation',
]

const SEVERITY_META = {
  standard: { label: 'Standard', tone: 'success' },
  fallback: { label: 'Fallback', tone: 'info' },
  unacceptable: { label: 'Unacceptable', tone: 'danger' },
  escalation: { label: 'Escalation', tone: 'warning' },
} satisfies Record<PlaybookRuleSeverity, { label: string; tone: BadgeTone }>

type SeverityFilter = 'all' | PlaybookRuleSeverity

export interface PlaybooksRouteViewProps {
  playbooks?: readonly Playbook[]
  rulesByPlaybook?: Readonly<
    Record<string, readonly PlaybookRule[] | undefined>
  >
  loading?: boolean
  error?: string | null
  permissionDenied?: boolean
  noOrganisation?: boolean
  initialSelectedId?: string | null
  showCompiler?: boolean
  onCompile?: (input: {
    name: string
    jurisdiction: string | null
    sourceFilename: string
    sourceText: string
  }) => void | Promise<void>
  onDelete?: (playbookId: string) => void | Promise<void>
}

export function PlaybooksRouteView({
  playbooks = [],
  rulesByPlaybook = {},
  loading = false,
  error = null,
  permissionDenied = false,
  noOrganisation = false,
  initialSelectedId = null,
  showCompiler: initialShowCompiler = false,
  onCompile,
  onDelete,
}: PlaybooksRouteViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId)
  const [showCompiler, setShowCompiler] = useState(initialShowCompiler)
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all')
  const [compileNotice, setCompileNotice] = useState<{
    playbookName: string
    ruleCount: number
    rejectedLineCount: number
  } | null>(null)

  const activePlaybookId =
    selectedId && playbooks.some((item) => item.id === selectedId)
      ? selectedId
      : (playbooks[0]?.id ?? null)
  const activePlaybook =
    playbooks.find((item) => item.id === activePlaybookId) ?? null
  const rules = activePlaybookId
    ? (rulesByPlaybook[activePlaybookId] ?? [])
    : []

  if (permissionDenied) {
    return (
      <PageScaffold
        title="Playbooks"
        description="Structured firm negotiation guides with source-grounded review rules, fallback positions, and escalation owners."
      >
        <EmptyState
          title="Playbooks are not switched on for your organisation"
          body="Ask an owner or admin to enable Playbooks in Settings → Modules."
        />
      </PageScaffold>
    )
  }

  return (
    <PageScaffold
      title="Playbooks"
      description="Structured firm negotiation guides with source-grounded review rules, fallback positions, and escalation owners."
      actions={
        noOrganisation ? undefined : (
          <Button
            type="button"
            iconStart={<Plus size={16} aria-hidden />}
            onClick={() => setShowCompiler((open) => !open)}
          >
            {showCompiler ? 'Hide compiler' : 'Compile from guide'}
          </Button>
        )
      }
    >
      {noOrganisation ? (
        <EmptyState
          title="No organisation selected"
          body="Join or create an organisation to compile and review firm negotiation playbooks."
        />
      ) : (
        <div className="ob-settings-stack ob-settings-stack--loose">
          {showCompiler ? (
            <CompilePlaybookForm
              onCancel={() => setShowCompiler(false)}
              onCompile={async (input) => {
                await onCompile?.(input)
                setShowCompiler(false)
                setCompileNotice({
                  playbookName: input.name,
                  ruleCount: 0,
                  rejectedLineCount: 0,
                })
              }}
            />
          ) : null}

          {compileNotice ? (
            <div role="status" className="ob-playbook-notice">
              <div className="ob-settings-inline">
                {compileNotice.rejectedLineCount > 0 ? (
                  <Warning
                    size={16}
                    aria-hidden
                    className="ob-settings-warning-icon"
                  />
                ) : (
                  <BookOpen
                    size={16}
                    aria-hidden
                    className="ob-settings-muted-icon"
                  />
                )}
                <span>
                  Compiled <strong>{compileNotice.playbookName}</strong> with{' '}
                  {compileNotice.ruleCount}{' '}
                  {compileNotice.ruleCount === 1 ? 'rule' : 'rules'}.
                  {compileNotice.rejectedLineCount > 0
                    ? ` ${compileNotice.rejectedLineCount} ${
                        compileNotice.rejectedLineCount === 1
                          ? 'line was'
                          : 'lines were'
                      } rejected for lacking a verifiable source citation.`
                    : ''}
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCompileNotice(null)}
              >
                Dismiss
              </Button>
            </div>
          ) : null}

          {loading ? (
            <div className="ob-playbooks-layout">
              <div className="ob-settings-stack">
                <Skeleton className="ob-settings-skeleton ob-settings-skeleton--card" />
                <Skeleton className="ob-settings-skeleton ob-settings-skeleton--card" />
              </div>
              <Skeleton className="ob-settings-skeleton ob-settings-skeleton--panel" />
            </div>
          ) : error ? (
            <EmptyState title="Could not load playbooks" body={error} />
          ) : playbooks.length === 0 ? (
            <EmptyState
              title="No negotiation playbooks yet"
              body="Compile a firm negotiation guide into structured clause rules. Every imported rule must cite a paragraph, section, or table reference from the source guide."
              action={
                <Button
                  type="button"
                  iconStart={<Plus size={16} aria-hidden />}
                  onClick={() => setShowCompiler(true)}
                >
                  Compile from guide
                </Button>
              }
            />
          ) : (
            <div className="ob-playbooks-layout">
              <section
                aria-label="Firm playbooks"
                className="ob-playbooks-list"
              >
                <div className="ob-playbooks-list__head">
                  <h2 className="ob-settings-caption">
                    Firm playbooks ({playbooks.length})
                  </h2>
                </div>
                <ul className="ob-settings-stack ob-settings-stack--tight">
                  {playbooks.map((playbook) => {
                    const selected = playbook.id === activePlaybookId
                    return (
                      <li key={playbook.id}>
                        <div
                          className={
                            selected
                              ? 'ob-playbooks-list__item is-selected'
                              : 'ob-playbooks-list__item'
                          }
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(playbook.id)
                              setSeverityFilter('all')
                            }}
                            aria-current={selected ? 'true' : undefined}
                            className="ob-playbooks-list__button"
                          >
                            <div className="ob-settings-spread">
                              <span className="ob-settings-item">
                                {playbook.name}
                              </span>
                              <Badge tone="neutral">
                                {playbook.ruleCount}{' '}
                                {playbook.ruleCount === 1 ? 'rule' : 'rules'}
                              </Badge>
                            </div>
                            <div className="ob-playbooks-list__meta">
                              {playbook.jurisdiction ? (
                                <span>{playbook.jurisdiction}</span>
                              ) : null}
                              {playbook.sourceFilename ? (
                                <span className="ob-settings-inline">
                                  <FileText size={12} aria-hidden />
                                  <span>{playbook.sourceFilename}</span>
                                </span>
                              ) : null}
                            </div>
                          </button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete ${playbook.name}`}
                            onClick={() => {
                              void onDelete?.(playbook.id)
                              if (selectedId === playbook.id)
                                setSelectedId(null)
                            }}
                          >
                            <Trash size={14} aria-hidden />
                          </Button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </section>

              <section
                aria-label="Playbook rules"
                className="ob-playbooks-detail"
              >
                {activePlaybook ? (
                  <PlaybookDetailPanel
                    playbook={activePlaybook}
                    rules={rules}
                    severityFilter={severityFilter}
                    onSeverityFilterChange={setSeverityFilter}
                  />
                ) : null}
              </section>
            </div>
          )}
        </div>
      )}
    </PageScaffold>
  )
}

function PlaybookDetailPanel({
  playbook,
  rules,
  severityFilter,
  onSeverityFilterChange,
}: {
  playbook: Playbook
  rules: readonly PlaybookRule[]
  severityFilter: SeverityFilter
  onSeverityFilterChange: (next: SeverityFilter) => void
}) {
  const filteredRules =
    severityFilter === 'all'
      ? rules
      : rules.filter((rule) => rule.severity === severityFilter)

  return (
    <div className="ob-settings-stack">
      <div className="ob-playbooks-detail__head">
        <div className="ob-settings-stack ob-settings-stack--tight">
          <h2 className="ob-settings-section-title">{playbook.name}</h2>
          {playbook.description ? (
            <p className="ob-settings-muted">{playbook.description}</p>
          ) : null}
          <div className="ob-settings-inline">
            {playbook.jurisdiction ? (
              <Badge tone="neutral">{playbook.jurisdiction}</Badge>
            ) : null}
            {playbook.sourceFilename ? (
              <span className="ob-settings-caption ob-settings-inline">
                <FileText size={13} aria-hidden />
                {playbook.sourceFilename}
              </span>
            ) : null}
            <span className="ob-settings-caption">
              {rules.length} {rules.length === 1 ? 'rule' : 'rules'}
            </span>
          </div>
        </div>
      </div>

      <div
        role="group"
        aria-label="Filter rules by severity"
        className="ob-settings-actions"
      >
        <Button
          type="button"
          size="sm"
          variant={severityFilter === 'all' ? 'primary' : 'secondary'}
          onClick={() => onSeverityFilterChange('all')}
        >
          All ({rules.length})
        </Button>
        {SEVERITY_ORDER.map((severity) => {
          const count = rules.filter(
            (rule) => rule.severity === severity,
          ).length
          return (
            <Button
              key={severity}
              type="button"
              size="sm"
              variant={severityFilter === severity ? 'primary' : 'secondary'}
              onClick={() => onSeverityFilterChange(severity)}
            >
              {SEVERITY_META[severity].label} ({count})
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
        <div className="ob-settings-table-scroll">
          <Table className="ob-playbooks-table">
            <THead>
              <TR>
                <TH>Clause area</TH>
                <TH>Position</TH>
                <TH>Guidance &amp; sample clause</TH>
                <TH>Source citation</TH>
              </TR>
            </THead>
            <TBody>
              {filteredRules.map((rule) => {
                const meta = SEVERITY_META[rule.severity]
                return (
                  <TR key={rule.id}>
                    <TD className="ob-playbooks-table__clause">
                      {rule.clauseArea}
                    </TD>
                    <TD>
                      <div className="ob-settings-stack ob-settings-stack--tight">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <span className="ob-settings-item">
                          {rule.position}
                        </span>
                        {rule.escalationOwner ? (
                          <span className="ob-settings-caption">
                            Escalate to: {rule.escalationOwner}
                          </span>
                        ) : null}
                      </div>
                    </TD>
                    <TD>
                      <p className="ob-settings-muted">{rule.guidance}</p>
                      {rule.sampleClause ? (
                        <blockquote className="ob-playbooks-quote">
                          {rule.sampleClause}
                        </blockquote>
                      ) : null}
                    </TD>
                    <TD>
                      <Badge tone="brand">
                        <BookOpen size={12} aria-hidden />
                        {rule.sourceReference}
                      </Badge>
                    </TD>
                  </TR>
                )
              })}
            </TBody>
          </Table>
        </div>
      )}
    </div>
  )
}
