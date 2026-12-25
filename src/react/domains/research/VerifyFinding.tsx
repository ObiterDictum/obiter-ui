import { Button } from '../../primitives/button'
import { StatusDot } from '../../primitives/status-dot'
import {
  CheckCircle,
  Flag,
  Info,
  MinusCircle,
  Question,
  Warning,
} from '../../icons'
import { cn } from '../../lib/cn'
import { sourceNameForUrl } from './search-helpers'
import {
  verificationAuthority,
  verificationDismissalRecord,
  verificationLocationLabel,
  verificationStateLabel,
  verificationStateTone,
  verificationTypeLabel,
  verificationUncertainty,
  verificationWhatCompared,
} from './verification-copy'
import type { VerificationEvidenceView, VerificationFindingView } from './types'

const markIcon = {
  clear: CheckCircle,
  flagged: Flag,
  review_required: Warning,
  not_checked: Question,
} satisfies Record<VerificationFindingView['state'], typeof CheckCircle>

export interface VerifyFindingProps {
  finding: VerificationFindingView
  currentUserId?: string
  checkedLabel: string
  onDismiss?: () => void
  onUndismiss?: () => void
  onOpen?: () => void
}

function evidenceHref(evidence: VerificationEvidenceView) {
  const source = evidence.source
  if (!source.canonicalUrl) return null
  const base = source.canonicalUrl
  if (!source.anchor) return base
  return `${base.split('#')[0]}#${source.anchor}`
}

function EvidenceSourceLine({
  evidence,
}: {
  evidence: VerificationEvidenceView
}) {
  const { source } = evidence
  const href = evidenceHref(evidence)
  const isProvision = source.canonicalUrl?.startsWith('/ln/') ?? false
  const label = isProvision ? 'provision' : 'judgment'
  return (
    <li className="ob-research-finding__evidence">
      <span className="ob-research-finding__evidence-label">
        Checked against
      </span>
      <span>
        {source.url ? sourceNameForUrl(source.url) : 'Obiter stored source'}
        {source.pinpoint ? ` · ${source.pinpoint}` : ''}
      </span>
      {href ? (
        <a href={href} className="ob-research-finding__evidence-link">
          Open {label}
        </a>
      ) : (
        <span>No stored source page for this evidence.</span>
      )}
    </li>
  )
}

export function VerifyFinding({
  finding,
  currentUserId,
  checkedLabel,
  onDismiss,
  onUndismiss,
  onOpen,
}: VerifyFindingProps) {
  const story = verificationLocationLabel(finding.location)
  const uncertainty = verificationUncertainty(finding)
  const dismissal = finding.dismissal
  const settled = dismissal != null
  const Icon = settled ? MinusCircle : markIcon[finding.state]
  return (
    <article
      className={cn('ob-research-finding', settled && 'is-dismissed')}
      data-state={finding.state}
    >
      <span
        aria-hidden="true"
        className={cn(
          'ob-research-finding__mark',
          `is-${settled ? 'neutral' : verificationStateTone(finding.state)}`,
        )}
      >
        <Icon size={14} weight="fill" />
      </span>
      <div className="ob-research-finding__main">
        <div className="ob-research-finding__head">
          {settled ? (
            <StatusDot tone="neutral">Dismissed</StatusDot>
          ) : (
            <StatusDot tone={verificationStateTone(finding.state)}>
              {verificationStateLabel(finding)}
            </StatusDot>
          )}
          <span className="ob-research-finding__type">
            {verificationTypeLabel(finding.type)}
            {story ? ` · ${story}` : ''}
          </span>
          <span className="ob-research-finding__checked">{checkedLabel}</span>
        </div>

        <p className="ob-research-finding__excerpt">
          {finding.type === 'quote_fidelity'
            ? `“${finding.excerpt}”`
            : finding.excerpt}
        </p>

        <p className="ob-research-finding__authority">
          <span
            className={
              settled
                ? 'ob-research-finding__authority-label'
                : 'ob-research-finding__authority-label is-active'
            }
          >
            {finding.type === 'quote_fidelity'
              ? 'Attributed to'
              : 'Cited authority'}
            :
          </span>{' '}
          {verificationAuthority(finding)}
        </p>

        <div className="ob-research-finding__compare">
          <p className="ob-research-finding__compare-label">
            {verificationWhatCompared(finding.type)}
          </p>
          <p className="ob-research-finding__explanation">
            {finding.explanation}
          </p>
        </div>

        {uncertainty ? (
          <p
            className={cn(
              'ob-research-finding__uncertainty',
              verificationStateTone(finding.state) === 'warning' &&
                'is-warning',
            )}
            role="note"
          >
            {uncertainty}
          </p>
        ) : null}

        {dismissal ? (
          <div className="ob-research-finding__dismissal">
            <Info
              size={14}
              aria-hidden="true"
              className="ob-research-finding__dismissal-icon"
            />
            <span>
              <span className="ob-research-finding__dismissal-record">
                {verificationDismissalRecord(dismissal, currentUserId)}
              </span>
              {dismissal.reason ?? 'No reason given.'}
            </span>
          </div>
        ) : null}

        {finding.evidence.length > 0 ? (
          <ul className="ob-research-finding__evidence-list">
            {finding.evidence.map((evidence) => (
              <EvidenceSourceLine key={evidence.id} evidence={evidence} />
            ))}
          </ul>
        ) : (
          <p className="ob-research-finding__no-evidence">
            No source was checked, so there is nothing to open.
          </p>
        )}

        {onOpen || !dismissal || onUndismiss ? (
          <div className="ob-research-finding__actions">
            {onOpen ? (
              <Button variant="secondary" size="sm" onClick={onOpen}>
                Open finding
              </Button>
            ) : null}
            {!dismissal && finding.state !== 'clear' && onDismiss ? (
              <Button variant="ghost" size="sm" onClick={onDismiss}>
                Dismiss finding
              </Button>
            ) : null}
            {dismissal && onUndismiss ? (
              <Button variant="ghost" size="sm" onClick={onUndismiss}>
                Reopen finding
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  )
}
