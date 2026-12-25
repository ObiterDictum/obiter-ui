import { useState } from 'react'
import {
  IconButton,
  Notice,
  ReviewList,
  ReviewListRow,
  SegmentedControl,
  SidePanel,
  StatusDot,
} from '@obiter/ui'
import { Lock, X } from '@obiter/ui/icons'
import {
  counts,
  decisionLabel,
  decisionTone,
  demoItems,
  demoMatter,
  demoOriginalVersion,
  demoRedactedVersion,
  type Decision,
} from './demo-data'

type Filter = 'all' | Decision

export function ReviewDetailsPanel({
  open,
  onOpenChange,
  decisions,
  selectedId,
  onSelect,
  finished,
  exportedAt,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  decisions: Record<string, Decision>
  selectedId: string | null
  onSelect: (id: string) => void
  finished: boolean
  exportedAt: string
}) {
  const [filter, setFilter] = useState<Filter>('all')
  const totals = counts(decisions)
  const filtered = demoItems.filter(
    (item) => filter === 'all' || (decisions[item.id] ?? 'pending') === filter,
  )
  const title = finished ? 'Audit details' : 'Review details'
  return (
    <SidePanel
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      action={
        <IconButton
          label={`Close ${title.toLowerCase()}`}
          tooltip={false}
          icon={<X size={16} aria-hidden="true" />}
          onClick={() => onOpenChange(false)}
        />
      }
      footer={
        <p className="catalogue-small">
          {finished
            ? 'The audit record stays inside the matter.'
            : 'Every decision is recorded with the reviewer and the time.'}
        </p>
      }
    >
      <div className="catalogue-stack">
        <div className="catalogue-detail-meta">
          <p className="catalogue-detail-title">
            {finished ? 'Exported copy' : 'Original under review'}
          </p>
          <p className="catalogue-small">{demoMatter}</p>
          <p className="catalogue-small">
            {finished
              ? `${demoRedactedVersion} · ${exportedAt}`
              : demoOriginalVersion}
          </p>
        </div>
        {finished ? (
          <>
            <Notice tone="success" title="Redacted copy exported">
              <p>
                {totals.redacted} redacted and {totals.kept} kept visible. The
                original is available to authorised reviewers in the original
                document view only.
              </p>
            </Notice>
            <dl className="catalogue-detail-list">
              <div>
                <dt>File</dt>
                <dd>witness-statement-montgomery-fitzgerald.docx</dd>
              </div>
              <div>
                <dt>Output</dt>
                <dd>Sanitised copy · 3 pages · 412 KB</dd>
              </div>
              <div>
                <dt>Exported</dt>
                <dd>{exportedAt}</dd>
              </div>
              <div>
                <dt>Reviewer</dt>
                <dd>Alex Morgan</dd>
              </div>
            </dl>
            <Notice tone="warning" title="Detection is not a guarantee">
              <p>
                Detection finds candidates, not every sensitive item. Keep the
                original and the audit record inside the matter.
              </p>
            </Notice>
          </>
        ) : (
          <>
            <p className="catalogue-sensitive-note">
              <Lock size={12} aria-hidden="true" />
              <span>
                <strong>Original text is visible to reviewers only.</strong> Do
                not share this screen outside the matter.
              </span>
            </p>
            <SegmentedControl
              label="Filter detected items"
              size="sm"
              value={filter}
              onValueChange={setFilter}
              options={[
                { value: 'all', label: 'All', count: demoItems.length },
                {
                  value: 'pending',
                  label: 'Needs review',
                  count: totals.pending,
                },
                {
                  value: 'redacted',
                  label: 'Redacted',
                  count: totals.redacted,
                },
                { value: 'kept', label: 'Kept', count: totals.kept },
              ]}
            />
            <ReviewList
              label="Detected items"
              className="catalogue-review-list"
            >
              {filtered.map((item) => {
                const decision = decisions[item.id] ?? 'pending'
                return (
                  <ReviewListRow
                    key={item.id}
                    role="option"
                    category={item.label}
                    state={decisionLabel[decision]}
                    tone={decisionTone[decision]}
                    text={item.text}
                    selected={selectedId === item.id}
                    wrapText={item.text.length > 34}
                    meta="Synthetic demonstration document"
                    onClick={() => onSelect(item.id)}
                  />
                )
              })}
            </ReviewList>
            {filtered.length === 0 ? (
              <p className="catalogue-small">No items match this filter.</p>
            ) : null}
            <details className="catalogue-disclosure">
              <summary>How items were found and audit history</summary>
              <div className="catalogue-stack">
                <p className="catalogue-small">
                  Items are suggested from patterns and language in the
                  document, then checked by a reviewer. Suggestions are not
                  decisions.
                </p>
                <ul className="catalogue-audit-list">
                  <li>
                    <StatusDot tone="success">Redacted</StatusDot>
                    <span>Alex Morgan · 26 Oct 2026, 14:42</span>
                  </li>
                  <li>
                    <StatusDot tone="neutral">Kept visible</StatusDot>
                    <span>Alex Morgan · 26 Oct 2026, 14:41</span>
                  </li>
                  <li>
                    <StatusDot tone="warning">Needs review</StatusDot>
                    <span>{totals.pending} items awaiting a decision</span>
                  </li>
                </ul>
              </div>
            </details>
          </>
        )}
      </div>
    </SidePanel>
  )
}
