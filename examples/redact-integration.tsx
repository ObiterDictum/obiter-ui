import '@obiter/ui/tokens.css'
import '@obiter/ui/fonts.css'
import { useState, type ReactNode } from 'react'
import {
  ActionBar,
  Button,
  DocumentCompare,
  DocumentMark,
  DocumentSheet,
  IconButton,
  RedactionBar,
  ReviewList,
  ReviewListRow,
  SegmentedControl,
  SidePanel,
  StatusDot,
  Toolbar,
  ToolbarDivider,
  UndoRedoControls,
  type DocumentViewMode,
} from '@obiter/ui'
import { EyeSlash, ListChecks, Lock, X } from '@obiter/ui/icons'

export type ReviewDecision = 'pending' | 'redacted' | 'kept'

export interface ReviewEntry {
  id: string
  category: string
  label: string
  text: string
  decision: ReviewDecision
}

export interface RedactReviewPatternProps {
  filename: string
  versionLabel: string
  matterLabel: string
  entries: readonly ReviewEntry[]
  selectedId: string | null
  authorisedReviewer: boolean
  canUndo: boolean
  canRedo: boolean
  onSelect: (id: string) => void
  onDecide: (id: string, decision: ReviewDecision) => void
  onUndo: () => void
  onRedo: () => void
  onExport: () => void
}

function decisionLabel(decision: ReviewDecision) {
  if (decision === 'redacted') return 'Redacted'
  if (decision === 'kept') return 'Kept visible'
  return 'Needs review'
}

function decisionTone(decision: ReviewDecision) {
  if (decision === 'redacted') return 'success' as const
  if (decision === 'kept') return 'neutral' as const
  return 'warning' as const
}

function OriginalDocument({
  entries,
  selectedId,
  onSelect,
}: {
  entries: readonly ReviewEntry[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  return (
    <DocumentSheet label="Original under review">
      <p className="ob-document-sheet__mark">Synthetic integration example</p>
      <p>
        {entries.map((entry, index) => (
          <span key={entry.id}>
            {index > 0 ? ' ' : null}
            <DocumentMark
              category={entry.category}
              state={
                entry.decision === 'redacted'
                  ? 'redacted'
                  : entry.decision === 'kept'
                    ? 'kept'
                    : 'pending'
              }
              selected={selectedId === entry.id}
              onClick={() => onSelect(entry.id)}
            >
              {entry.text}
            </DocumentMark>
          </span>
        ))}
      </p>
    </DocumentSheet>
  )
}

function RedactedDocument({ entries }: { entries: readonly ReviewEntry[] }) {
  return (
    <DocumentSheet label="Redacted copy preview">
      <p className="ob-document-sheet__mark">Synthetic integration example</p>
      <p>
        {entries.map((entry, index) => (
          <span key={entry.id}>
            {index > 0 ? ' ' : null}
            {entry.decision === 'kept' ? (
              entry.text
            ) : (
              <RedactionBar
                label={
                  entry.decision === 'pending'
                    ? `${entry.label} awaiting review`
                    : `${entry.label} redacted`
                }
              />
            )}
          </span>
        ))}
      </p>
    </DocumentSheet>
  )
}

export function RedactReviewPattern({
  filename,
  versionLabel,
  matterLabel,
  entries,
  selectedId,
  authorisedReviewer,
  canUndo,
  canRedo,
  onSelect,
  onDecide,
  onUndo,
  onRedo,
  onExport,
}: RedactReviewPatternProps) {
  const [view, setView] = useState<DocumentViewMode>(
    authorisedReviewer ? 'original' : 'redacted',
  )
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [filter, setFilter] = useState<'all' | ReviewDecision>('all')
  const pending = entries.filter((entry) => entry.decision === 'pending')
  const selected =
    entries.find((entry) => entry.id === selectedId) ?? pending[0] ?? null
  const visibleEntries = entries.filter(
    (entry) => filter === 'all' || entry.decision === filter,
  )
  const original: ReactNode = authorisedReviewer ? (
    <OriginalDocument
      entries={entries}
      selectedId={selected?.id ?? null}
      onSelect={onSelect}
    />
  ) : null

  return (
    <section aria-label="Review redaction">
      <Toolbar label="Document review actions">
        <UndoRedoControls
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={onUndo}
          onRedo={onRedo}
        />
        <ToolbarDivider />
        <Button
          variant="secondary"
          size="sm"
          iconStart={<ListChecks size={14} aria-hidden="true" />}
          onClick={() => setDetailsOpen(true)}
        >
          Review details
        </Button>
      </Toolbar>
      <header>
        <h1>{filename}</h1>
        <p>
          {matterLabel} · {versionLabel}
        </p>
      </header>
      <DocumentCompare
        key={authorisedReviewer ? 'authorised' : 'shared'}
        canCompare={authorisedReviewer}
        mode={view}
        onModeChange={setView}
        originalLabel="Original"
        originalMeta={`${versionLabel} · Authorised reviewers only`}
        redactedLabel="Redacted copy"
        redactedMeta="Live preview · not exported"
        original={original}
        redacted={<RedactedDocument entries={entries} />}
      />
      <ActionBar
        label="Review action"
        context={
          pending.length === 0 ? (
            <p>All {entries.length} detected items reviewed</p>
          ) : selected ? (
            <>
              <p>{selected.text}</p>
              <p>
                {selected.category} ·{' '}
                <StatusDot tone="warning">Needs review</StatusDot>
              </p>
            </>
          ) : (
            <p>Select an item on the page</p>
          )
        }
        warning={
          pending.length === 0 ? (
            <p>
              Detection finds candidates, not every sensitive item. Read the
              whole document before export.
            </p>
          ) : null
        }
        secondary={
          selected && selected.decision === 'pending' ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onDecide(selected.id, 'kept')}
            >
              Keep visible
            </Button>
          ) : undefined
        }
        primary={
          pending.length === 0 ? (
            <Button variant="primary" size="sm" onClick={onExport}>
              Export redacted copy
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              iconStart={<EyeSlash size={14} aria-hidden="true" />}
              disabled={!selected}
              onClick={() => {
                if (selected) onDecide(selected.id, 'redacted')
              }}
            >
              Redact
            </Button>
          )
        }
      />
      <SidePanel
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        title="Review details"
        action={
          <IconButton
            label="Close review details"
            tooltip={false}
            icon={<X size={16} aria-hidden="true" />}
            onClick={() => setDetailsOpen(false)}
          />
        }
      >
        <p>
          <Lock size={12} aria-hidden="true" /> Original text is visible to
          reviewers only. Do not share this screen outside the matter.
        </p>
        <SegmentedControl
          label="Filter detected items"
          size="sm"
          value={filter}
          onValueChange={setFilter}
          options={[
            { value: 'all', label: 'All', count: entries.length },
            {
              value: 'pending',
              label: 'Needs review',
              count: pending.length,
            },
            {
              value: 'redacted',
              label: 'Redacted',
              count: entries.filter((entry) => entry.decision === 'redacted')
                .length,
            },
            {
              value: 'kept',
              label: 'Kept',
              count: entries.filter((entry) => entry.decision === 'kept')
                .length,
            },
          ]}
        />
        <ReviewList label="Detected items">
          {visibleEntries.map((entry) => (
            <ReviewListRow
              key={entry.id}
              role="option"
              category={entry.category}
              state={decisionLabel(entry.decision)}
              tone={decisionTone(entry.decision)}
              text={entry.text}
              selected={selected?.id === entry.id}
              wrapText={entry.text.length > 34}
              onClick={() => onSelect(entry.id)}
            />
          ))}
        </ReviewList>
      </SidePanel>
    </section>
  )
}
