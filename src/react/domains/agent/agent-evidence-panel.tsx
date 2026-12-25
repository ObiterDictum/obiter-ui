import { evidenceLabel } from './agent-evidence'
import type { AgentEvidence } from './types'

const PASSAGE_LABELS = {
  reasoning: 'Reasoning',
  submission: 'Submission',
  dissent: 'Dissent',
  unclassified: 'Not classified',
} as const

const TREATMENT_LABELS = {
  not_checked: 'Not checked',
  no_adverse: 'No adverse treatment found',
  adverse: 'Adverse treatment found',
} as const

const SPEAKER_ROLE_LABELS = new Map<string, string>([
  ['majority', 'Majority'],
  ['concurring', 'Concurring'],
  ['dissent', 'Dissent'],
  ['plurality', 'Plurality'],
])

const COURT_LABELS: Record<string, string> = {
  uksc: 'Supreme Court',
  ukpc: 'Privy Council',
  'ewca-civ': 'Court of Appeal (Civil Division)',
  'ewca-crim': 'Court of Appeal (Criminal Division)',
  'ewhc-kb': "King's Bench Division",
  'ewhc-ch': 'Chancery Division',
  'ewhc-comm': 'Commercial Court',
  'ewhc-tcc': 'Technology and Construction Court',
  'ewhc-fam': 'Family Division',
  'ewhc-admin': 'Administrative Court',
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

export function courtLabel(court: string): string {
  if (!/^[a-z]+(?:[-/][a-z]+)*$/.test(court)) return court
  const mapped = COURT_LABELS[court]
  if (mapped) return mapped
  return court
    .split(/[-/]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function formatDecisionDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return value
  const month = MONTHS[Number(match[2]) - 1]
  if (!month) return value
  return `${Number(match[3])} ${month} ${match[1]}`
}

function formatSpeaker(speaker: string | null): string | null {
  if (!speaker) return null
  const trimmed = speaker.trim()
  if (!trimmed || trimmed.toLowerCase() === 'unclassified') return null
  return SPEAKER_ROLE_LABELS.get(trimmed.toLowerCase()) ?? trimmed
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="ob-agent-evidence-panel__field">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function EvidenceDetail({ evidence }: { evidence: AgentEvidence }) {
  if (evidence.kind === 'case_law_paragraph') {
    const speakerLabel = formatSpeaker(evidence.speaker)
    return (
      <>
        {evidence.excerpt ? (
          <blockquote className="ob-agent-evidence-panel__excerpt">
            “{evidence.excerpt}”
          </blockquote>
        ) : null}
        <dl className="ob-agent-evidence-panel__fields">
          <Field label="Paragraph" value={`[${evidence.paragraphNumber}]`} />
          <Field
            label="Court"
            value={evidence.court ? courtLabel(evidence.court) : 'Not recorded'}
          />
          <Field
            label="Decision date"
            value={
              evidence.decisionDate
                ? formatDecisionDate(evidence.decisionDate)
                : 'Not recorded'
            }
          />
          {speakerLabel ? <Field label="Speaker" value={speakerLabel} /> : null}
          <Field label="Passage" value={PASSAGE_LABELS[evidence.passageType]} />
          <Field
            label="Treatment"
            value={TREATMENT_LABELS[evidence.treatmentStatus]}
          />
        </dl>
        {evidence.treatmentNote ? (
          <p className="ob-agent-evidence-panel__note">
            {evidence.treatmentNote}
          </p>
        ) : null}
      </>
    )
  }
  if (evidence.kind === 'corpus_paragraph')
    return (
      <dl className="ob-agent-evidence-panel__fields">
        <Field label="Paragraph" value={String(evidence.paragraphNumber)} />
        <Field
          label="Citation"
          value={evidence.neutralCitation ?? 'Not recorded'}
        />
      </dl>
    )
  if (evidence.kind === 'legislation_provision')
    return (
      <dl className="ob-agent-evidence-panel__fields">
        <Field label="Provision" value={evidence.provisionPath} />
        <Field label="Currency" value={evidence.status} />
        <Field
          label="Currency check"
          value={
            evidence.currencyVerified
              ? 'Checked against the current version'
              : 'Not checked against the current version'
          }
        />
      </dl>
    )
  if (evidence.kind === 'document_span')
    return (
      <>
        <dl className="ob-agent-evidence-panel__fields">
          <Field label="Document" value={evidence.documentName} />
          <Field
            label="Range"
            value={`Characters ${evidence.start}–${evidence.end}`}
          />
        </dl>
        <blockquote className="ob-agent-evidence-panel__excerpt">
          {evidence.excerpt}
        </blockquote>
      </>
    )
  if (evidence.kind === 'search')
    return (
      <dl className="ob-agent-evidence-panel__fields">
        <Field label="Query" value={evidence.query} />
        <Field label="Scope" value={evidence.scope} />
        <Field label="Hits" value={String(evidence.hitCount)} />
        <Field
          label="Search"
          value={evidence.failed ? 'Failed' : 'Completed'}
        />
      </dl>
    )
  return <p className="ob-agent-evidence-panel__note">{evidence.summary}</p>
}

export type CaseLawEvidenceItem = Extract<
  AgentEvidence,
  { kind: 'case_law_paragraph' | 'corpus_paragraph' }
>

export interface EvidencePanelProps {
  id: string
  evidence: AgentEvidence
  className?: string
  onOpenJudgment?: (evidence: CaseLawEvidenceItem) => void
  evidenceHref?: (evidence: AgentEvidence) => string | undefined
}

export function EvidencePanel({
  id,
  evidence,
  className,
  onOpenJudgment,
  evidenceHref,
}: EvidencePanelProps) {
  const isJudgment =
    evidence.kind === 'case_law_paragraph' ||
    evidence.kind === 'corpus_paragraph'
  const href = evidenceHref?.(evidence)
  const actionClass = 'ob-agent-evidence-panel__action'
  const actionLabel = isJudgment
    ? 'Open judgment'
    : evidence.kind === 'legislation_provision'
      ? 'Open legislation'
      : 'Open document'
  return (
    <div
      id={id}
      role="group"
      aria-label={`Evidence: ${evidenceLabel(evidence)}`}
      className={['ob-agent-evidence-panel', className]
        .filter(Boolean)
        .join(' ')}
    >
      <EvidenceDetail evidence={evidence} />
      {isJudgment && onOpenJudgment ? (
        <button
          type="button"
          className={actionClass}
          onClick={() => onOpenJudgment(evidence)}
        >
          {actionLabel}
        </button>
      ) : href &&
        evidence.kind !== 'search' &&
        evidence.kind !== 'mcp_result' ? (
        <a href={href} className={actionClass}>
          {actionLabel}
        </a>
      ) : null}
    </div>
  )
}
