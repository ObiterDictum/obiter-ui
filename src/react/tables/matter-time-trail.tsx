import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '../primitives/button'
import { EmptyState } from '../primitives/empty-state'
import { Notice } from '../primitives/notice'
import { Skeleton } from '../primitives/skeleton'
import { CopySimple, DownloadSimple } from '../icons'
import { cn } from '../lib/cn'

export interface TimeTrailDay {
  date: string
  draftNarrative: string
  eventCount: number
}

export interface TimeTrailEntry {
  date: string
  narrative: string
  eventCount: number
}

export interface TimeTrailCopy {
  date: string
  narrative: string
  text: string
}

export interface MatterTimeTrailSectionProps {
  days?: readonly TimeTrailDay[]
  loading?: boolean
  error?: string | null
  unavailable?: boolean
  onExportCsv?: (entries: readonly TimeTrailEntry[]) => void
  onCopy?: (entry: TimeTrailCopy) => void | Promise<void>
  title?: string
  description?: string
  emptyTitle?: string
  emptyBody?: string
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

export function MatterTimeTrailSection({
  days = [],
  loading = false,
  error = null,
  unavailable = false,
  onExportCsv,
  onCopy,
  title = 'Passive time trail',
  description = 'Editable draft narratives from your own matter activity. Review before copying into billing software.',
  emptyTitle = 'No logged activity on this matter yet',
  emptyBody = 'As you edit documents, run redactions, verify citations, or update the chronology, daily draft narratives will appear here.',
  headingLevel: Heading = 'h2',
  className,
}: MatterTimeTrailSectionProps) {
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [copiedDate, setCopiedDate] = useState<string | null>(null)
  const timeoutRef = useRef<number | null>(null)
  const headingId = useId()
  const fieldPrefix = useId()

  useEffect(
    () => () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    },
    [],
  )

  const entries = days.map((day) => ({
    date: day.date,
    narrative: edits[day.date] ?? day.draftNarrative,
    eventCount: day.eventCount,
  }))

  async function handleCopy(day: TimeTrailDay) {
    const narrative = edits[day.date] ?? day.draftNarrative
    const text = `${day.date} — ${narrative}`
    try {
      if (onCopy) {
        await onCopy({ date: day.date, narrative, text })
      } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text)
      } else {
        return
      }
      setCopiedDate(day.date)
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
      timeoutRef.current = window.setTimeout(() => setCopiedDate(null), 2000)
    } catch {
      return
    }
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn('ob-tables-section', className)}
    >
      <div className="ob-tables-section__head">
        <div>
          <Heading id={headingId} className="ob-tables-section__title">
            {title}
          </Heading>
          <p className="ob-tables-section__description">{description}</p>
        </div>
        {!loading &&
        !unavailable &&
        !error &&
        days.length > 0 &&
        onExportCsv ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onExportCsv(entries)}
            iconStart={<DownloadSimple size={13} aria-hidden="true" />}
          >
            Export CSV
          </Button>
        ) : null}
      </div>

      {loading ? (
        <Skeleton className="ob-tables-skeleton-block ob-tables-skeleton-block--trail" />
      ) : unavailable ? (
        <EmptyState
          title="Passive time trail is not enabled on this server yet"
          body="Your local preference is on; narratives will appear once the API route is available."
        />
      ) : error ? (
        <Notice tone="danger">{error}</Notice>
      ) : days.length === 0 ? (
        <EmptyState title={emptyTitle} body={emptyBody} />
      ) : (
        <ol className="ob-tables-time-trail">
          {days.map((day) => {
            const value = edits[day.date] ?? day.draftNarrative
            const copied = copiedDate === day.date
            return (
              <li key={day.date} className="ob-tables-time-day">
                <div className="ob-tables-time-day__head">
                  <div className="ob-tables-status-list">
                    <span className="ob-tables-mono ob-tables-time-day__date">
                      {day.date}
                    </span>
                    <span className="ob-tables-pill">
                      {day.eventCount}{' '}
                      {day.eventCount === 1 ? 'action' : 'actions'}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => void handleCopy(day)}
                    iconStart={<CopySimple size={12} aria-hidden="true" />}
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                </div>
                <label
                  className="ob-sr"
                  htmlFor={`${fieldPrefix}-time-trail-${day.date}`}
                >
                  Draft narrative for {day.date}
                </label>
                <textarea
                  id={`${fieldPrefix}-time-trail-${day.date}`}
                  rows={2}
                  value={value}
                  onChange={(event) =>
                    setEdits((current) => ({
                      ...current,
                      [day.date]: event.target.value,
                    }))
                  }
                  className="ob-tables-textarea"
                />
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
