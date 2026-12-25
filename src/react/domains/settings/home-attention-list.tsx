import { Flag, PencilSimple, Warning, ArrowRight } from '../../icons'
import { Card, CardFoot } from '../../primitives/card'
import { Skeleton } from '../../primitives/skeleton'
import { buttonClassName } from '../../primitives/button'
import { formatDateTime } from './format'
import { cn } from '../../lib/cn'
import type { HomeAttentionItem } from './types'

export const ATTENTION_LIMIT = 5

export function attentionSummaryText(summary: {
  queue: number
  flagged: number
  reviews: number
  redactDecisions: number
  failed: number
}): string {
  if (summary.queue === 0) return 'Nothing needs your attention right now.'
  const parts: string[] = []
  const findings = summary.flagged + summary.reviews
  if (findings > 0) {
    const detail: string[] = []
    if (summary.flagged > 0) {
      detail.push(count(summary.flagged, 'legal-accuracy risk'))
    }
    if (summary.reviews > 0) {
      detail.push(
        count(summary.reviews, 'citation to review', 'citations to review'),
      )
    }
    parts.push(`${count(findings, 'Verify finding')} (${list(detail)})`)
  }
  if (summary.redactDecisions > 0) {
    parts.push(count(summary.redactDecisions, 'redaction decision'))
  }
  if (summary.failed > 0) parts.push(count(summary.failed, 'failed run'))
  const noun = summary.queue === 1 ? 'item' : 'items'
  const verb = summary.queue === 1 ? 'needs' : 'need'
  return `${summary.queue} ${noun} ${verb} your attention: ${list(parts)}.`
}

function count(value: number, singular: string, plural = `${singular}s`) {
  return `${value} ${value === 1 ? singular : plural}`
}

function list(parts: string[]) {
  if (parts.length <= 1) return parts.join('')
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
}

export function attentionReason(item: HomeAttentionItem): string {
  switch (item.kind) {
    case 'verify_flagged':
      return 'Accuracy risk'
    case 'verify_review':
      return 'Needs review'
    case 'redact_decision':
      return item.undecidedCount == null
        ? 'Awaiting a decision'
        : `Awaiting a decision · ${count(item.undecidedCount, 'detected span')}`
    case 'verify_failed':
    case 'redact_failed':
      return 'Run failed'
  }
}

export function attentionTitle(item: HomeAttentionItem): string {
  switch (item.kind) {
    case 'verify_flagged':
      return (item.flaggedCount ?? 0) === 1
        ? 'Flagged finding'
        : `${item.flaggedCount ?? 0} flagged findings`
    case 'verify_review':
      return (item.reviewRequiredCount ?? 0) === 1
        ? 'Finding needs review'
        : `${item.reviewRequiredCount ?? 0} findings need review`
    case 'redact_decision':
      return 'Redaction waiting for a decision'
    case 'verify_failed':
      return 'Verify run did not finish'
    case 'redact_failed':
      return 'Redaction run did not finish'
  }
}

export function attentionStatus(item: HomeAttentionItem): {
  label: string
  tone: 'info' | 'warning' | 'danger'
} {
  switch (item.kind) {
    case 'verify_flagged':
      return { label: 'Flagged', tone: 'danger' }
    case 'verify_review':
      return { label: 'Needs review', tone: 'warning' }
    case 'redact_decision':
      return { label: 'In review', tone: 'info' }
    case 'verify_failed':
    case 'redact_failed':
      return { label: 'Failed', tone: 'danger' }
  }
}

export function attentionExplanation(item: HomeAttentionItem): string {
  switch (item.kind) {
    case 'verify_flagged':
    case 'verify_review': {
      const remaining =
        (item.flaggedCount ?? 0) + (item.reviewRequiredCount ?? 0)
      const parts: string[] = []
      if ((item.flaggedCount ?? 0) > 0) {
        parts.push(`${item.flaggedCount} flagged`)
      }
      if ((item.reviewRequiredCount ?? 0) > 0) {
        parts.push(`${item.reviewRequiredCount} to review`)
      }
      return `${parts.join(' and ')} in this run. ${
        remaining > 1
          ? 'Open the document to see each finding.'
          : 'Open the document to see the finding.'
      }`
    }
    case 'redact_decision': {
      if (item.undecidedCount == null) {
        return 'This run is waiting for a decision before it can be finalised.'
      }
      const spans =
        item.totalSpans == null
          ? count(item.undecidedCount, 'detected span')
          : `${item.undecidedCount} of ${item.totalSpans} detected spans`
      return `${spans} still need a decision before the run can be finalised.`
    }
    case 'verify_failed':
      return item.failureCode
        ? `Verification failed: ${item.failureCode}.`
        : 'The run did not finish, so this version has not been checked.'
    case 'redact_failed':
      return 'The run stopped before it was finalised. No output was produced.'
  }
}

export function attentionMeta(item: HomeAttentionItem): string {
  switch (item.kind) {
    case 'verify_flagged':
    case 'verify_review':
    case 'verify_failed':
      return `Verify · ${formatDateTime(item.waitingSince)}`
    case 'redact_decision':
      return item.redactedCount == null || item.keptCount == null
        ? `Redact · ${formatDateTime(item.waitingSince)}`
        : `Redact · ${item.redactedCount} redacted · ${item.keptCount} kept`
    case 'redact_failed':
      return `Redact · ${formatDateTime(item.waitingSince)}`
  }
}

export interface AttentionSectionProps {
  items: readonly HomeAttentionItem[]
  total?: number
  loading?: boolean
  error?: string | null
  onOpen?: (item: HomeAttentionItem) => void
  onOpenAllVerify?: () => void
  onOpenAllRedact?: () => void
}

export function AttentionSection({
  items,
  total = items.length,
  loading = false,
  error = null,
  onOpen,
  onOpenAllVerify,
  onOpenAllRedact,
}: AttentionSectionProps) {
  const meta =
    total > items.length
      ? `Ranked by legal risk, then by time waiting · showing ${items.length} of ${total}`
      : 'Ranked by legal risk, then by time waiting'

  return (
    <section aria-labelledby="attention" className="ob-home-attention">
      <div className="ob-home-section-head">
        <h2 id="attention" className="ob-home-section-title">
          Needs your attention
        </h2>
        <span className="ob-settings-caption">{meta}</span>
      </div>

      {loading ? (
        <div className="ob-settings-stack" aria-busy="true">
          <Skeleton className="ob-settings-skeleton ob-settings-skeleton--tall" />
          <Skeleton className="ob-settings-skeleton ob-settings-skeleton--tall" />
          <span className="ob-sr">Loading your open work…</span>
        </div>
      ) : error ? (
        <Card className="ob-settings-card">
          <p className="ob-home-empty-copy">
            Your open work could not be loaded. {error}
          </p>
        </Card>
      ) : (
        <Card className="ob-settings-card">
          {items.length === 0 ? (
            <p className="ob-home-empty-copy">
              No Verify findings, redaction decisions or failed runs are
              waiting.
            </p>
          ) : (
            <ol className="ob-home-attention__list">
              {items.map((item, index) => (
                <AttentionRow
                  key={item.id}
                  item={item}
                  rank={index + 1}
                  onOpen={onOpen}
                />
              ))}
            </ol>
          )}
          <CardFoot>
            <button
              type="button"
              className="ob-home-foot-link"
              onClick={onOpenAllVerify}
            >
              All Verify findings <ArrowRight size={12} aria-hidden />
            </button>
            <button
              type="button"
              className="ob-home-foot-link"
              onClick={onOpenAllRedact}
            >
              All redaction runs <ArrowRight size={12} aria-hidden />
            </button>
          </CardFoot>
        </Card>
      )}
    </section>
  )
}

function AttentionRow({
  item,
  rank,
  onOpen,
}: {
  item: HomeAttentionItem
  rank: number
  onOpen?: (item: HomeAttentionItem) => void
}) {
  const toneClass =
    item.kind === 'redact_decision'
      ? 'is-info'
      : item.kind === 'verify_review'
        ? 'is-warning'
        : 'is-danger'
  return (
    <li className="ob-home-attention__row">
      <span aria-hidden className="ob-home-attention__rank">
        {rank}
      </span>
      <span aria-hidden className={cn('ob-home-attention__icon', toneClass)}>
        <AttentionIcon item={item} />
      </span>
      <div className="ob-home-attention__body">
        <p className="ob-settings-caption">{attentionReason(item)}</p>
        <h3 className="ob-home-attention__title">{attentionTitle(item)}</h3>
        <p className="ob-home-attention__meta">
          {item.filename ? (
            <span className="ob-settings-muted">{item.filename}</span>
          ) : null}
          {item.matterName ? (
            <span className="ob-settings-muted">{item.matterName}</span>
          ) : null}
          {item.matterReference ? (
            <span className="ob-settings-mono">{item.matterReference}</span>
          ) : null}
        </p>
        <p className="ob-home-attention__explanation">
          {attentionExplanation(item)}
        </p>
        <div className="ob-home-attention__footer">
          <span className="ob-settings-caption">{attentionMeta(item)}</span>
          <button
            type="button"
            className={buttonClassName({ variant: 'secondary', size: 'sm' })}
            onClick={() => onOpen?.(item)}
          >
            {item.kind === 'verify_flagged'
              ? 'Review finding'
              : item.kind === 'redact_decision'
                ? 'Continue review'
                : item.kind === 'redact_failed'
                  ? 'Open run'
                  : item.kind === 'verify_review'
                    ? 'Review findings'
                    : 'Open document'}
          </button>
        </div>
      </div>
    </li>
  )
}

function AttentionIcon({ item }: { item: HomeAttentionItem }) {
  switch (item.kind) {
    case 'verify_flagged':
    case 'verify_review':
      return <Flag size={16} />
    case 'redact_decision':
      return <PencilSimple size={16} />
    case 'verify_failed':
    case 'redact_failed':
      return <Warning size={16} />
  }
}
