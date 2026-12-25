import { useState } from 'react'
import { Button, EmptyState, Notice } from '@obiter/ui'
import {
  CompilePlaybookForm,
  PlaybookDetailPanel,
  PlaybookList,
  type CompilePlaybookDraft,
  type PlaybookRuleItem,
  type PlaybookSeverityFilter,
  type PlaybookSummary,
} from '@obiter/ui/tables'
import { initialPlaybookRules, initialPlaybooks } from '../tables/data'

interface CompileNotice {
  message: string
  tone: 'success' | 'info' | 'warning'
}

export function PlaybooksComposition() {
  const [playbooks, setPlaybooks] = useState<PlaybookSummary[]>([
    ...initialPlaybooks,
  ])
  const [rulesById, setRulesById] = useState<
    Record<string, readonly PlaybookRuleItem[]>
  >({ ...initialPlaybookRules })
  const [selectedId, setSelectedId] = useState<string | null>(
    initialPlaybooks[0]?.id ?? null,
  )
  const [severityFilter, setSeverityFilter] =
    useState<PlaybookSeverityFilter>('all')
  const [showCompile, setShowCompile] = useState(false)
  const [notice, setNotice] = useState<CompileNotice | null>(null)

  const activeId =
    playbooks.find((playbook) => playbook.id === selectedId)?.id ??
    playbooks[0]?.id ??
    null
  const activePlaybook =
    playbooks.find((playbook) => playbook.id === activeId) ?? null
  const activeRules = activePlaybook ? (rulesById[activePlaybook.id] ?? []) : []

  function handleSelect(id: string) {
    setSelectedId(id)
    setSeverityFilter('all')
  }

  function handleDelete(id: string) {
    const target = playbooks.find((playbook) => playbook.id === id)
    setPlaybooks((current) => current.filter((playbook) => playbook.id !== id))
    setRulesById((current) => {
      const next = { ...current }
      delete next[id]
      return next
    })
    if (selectedId === id) setSelectedId(null)
    if (target) {
      setNotice({
        message: `Deleted ${target.name}.`,
        tone: 'info',
      })
    }
  }

  async function handleCompile(draft: CompilePlaybookDraft) {
    const id = `playbook-synthetic-${playbooks.length + 1}`
    const lines = draft.sourceText
      .split(/\r?\n/u)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 4)
    const sourceLines = lines.length > 0 ? lines : [draft.sourceText.trim()]
    const rules: PlaybookRuleItem[] = sourceLines.map((line, index) => {
      const parts = line.split('|').map((part) => part.trim())
      const clauseArea = parts[0] || `Clause ${index + 1}`
      const position =
        parts.length > 1
          ? parts.slice(1).join(' | ')
          : `Synthetic review position for ${clauseArea}.`
      const citation = /(?:§\s*[\d.]+|Clause\s*[\d.]+|Table\s*\d+)/iu.exec(
        line,
      )?.[0]
      return {
        id: `${id}-rule-${index + 1}`,
        clauseArea,
        severity:
          index === 0
            ? 'standard'
            : index === 1
              ? 'fallback'
              : index === 2
                ? 'unacceptable'
                : 'escalation',
        position: position.slice(0, 160),
        guidance: `Synthetic guidance extracted from ${draft.sourceFilename}.`,
        sampleClause:
          index === 0
            ? 'Synthetic sample clause wording from the supplied guide.'
            : null,
        escalationOwner: index === 3 ? 'Commercial Partner (synthetic)' : null,
        sourceReference: citation ?? `§ 4.${index + 1}`,
      }
    })
    const summary: PlaybookSummary = {
      id,
      name: draft.name,
      description: draft.jurisdiction
        ? `Synthetic playbook for ${draft.jurisdiction}.`
        : 'Synthetic playbook compiled from a firm guide.',
      jurisdiction: draft.jurisdiction,
      sourceFilename: draft.sourceFilename,
      ruleCount: rules.length,
    }
    setPlaybooks((current) => [...current, summary])
    setRulesById((current) => ({ ...current, [id]: rules }))
    setSelectedId(id)
    setSeverityFilter('all')
    setShowCompile(false)
    setNotice({
      message: `Compiled ${summary.name} with ${rules.length} ${
        rules.length === 1 ? 'rule' : 'rules'
      }.`,
      tone: 'success',
    })
  }

  return (
    <div className="catalogue-tables-playbooks">
      <div className="catalogue-tables-toolbar">
        <p className="catalogue-tables-note">
          Synthetic firm playbooks with rule positions, source citations and
          severity filters. Compile a guide or delete a playbook to inspect
          empty and populated states.
        </p>
        <Button
          type="button"
          variant={showCompile ? 'ghost' : 'secondary'}
          size="sm"
          aria-expanded={showCompile}
          onClick={() => setShowCompile((open) => !open)}
        >
          {showCompile ? 'Hide compiler' : 'Compile from guide'}
        </Button>
      </div>

      {notice ? (
        <Notice
          tone={notice.tone}
          action={
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setNotice(null)}
            >
              Dismiss
            </Button>
          }
        >
          {notice.message}
        </Notice>
      ) : null}

      {showCompile ? (
        <CompilePlaybookForm
          onSubmit={handleCompile}
          onCancel={() => setShowCompile(false)}
        />
      ) : null}

      {playbooks.length === 0 ? (
        <EmptyState
          title="No negotiation playbooks yet"
          body="Compile a firm negotiation guide into structured clause rules. Every imported rule must cite a paragraph, section, or table reference from the source guide."
          action={
            <Button type="button" onClick={() => setShowCompile(true)}>
              Compile from guide
            </Button>
          }
        />
      ) : (
        <div className="catalogue-tables-playbooks-grid">
          <PlaybookList
            playbooks={playbooks}
            activeId={activeId}
            onSelect={handleSelect}
            onDelete={handleDelete}
            headingLevel="h4"
          />
          {activePlaybook ? (
            <PlaybookDetailPanel
              playbook={activePlaybook}
              rules={activeRules}
              severityFilter={severityFilter}
              onSeverityFilterChange={setSeverityFilter}
              titleAs="h4"
            />
          ) : null}
        </div>
      )}
    </div>
  )
}
