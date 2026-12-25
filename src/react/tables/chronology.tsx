import { useId, useState } from 'react'
import type { BadgeTone } from '../primitives/badge'
import { Badge } from '../primitives/badge'
import { Button } from '../primitives/button'
import { EmptyState } from '../primitives/empty-state'
import { Notice } from '../primitives/notice'
import { Skeleton } from '../primitives/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../primitives/tabs'
import {
  ArrowsClockwise,
  CalendarBlank,
  FileText,
  Plus,
  Trash,
  User,
} from '../icons'
import { cn } from '../lib/cn'
import {
  AddChronologyEventForm,
  AddMatterEntityForm,
  type ChronologyDatePrecision,
  type ChronologyDocumentOption,
  type ChronologyEventCategory,
  type ChronologyEventDraft,
  type MatterEntityDraft,
  type MatterEntityKind,
} from './chronology-forms'

const CATEGORY_META = {
  event: { label: 'Event', tone: 'neutral' },
  deadline: { label: 'Deadline', tone: 'danger' },
  filing: { label: 'Filing', tone: 'info' },
  correspondence: { label: 'Correspondence', tone: 'neutral' },
  hearing: { label: 'Hearing', tone: 'brand' },
} satisfies Record<ChronologyEventCategory, { label: string; tone: BadgeTone }>

const PRECISION_LABELS = {
  exact: 'Exact date',
  approximate: 'Approximate',
  month: 'Month only',
  year: 'Year only',
} satisfies Record<ChronologyDatePrecision, string>

function formatEventDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(value)
  if (!match) return value
  const parsed = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime())) return value
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed)
}

export interface ChronologyEventItem {
  id: string
  eventDate: string
  datePrecision?: ChronologyDatePrecision
  category: ChronologyEventCategory
  title: string
  summary?: string | null
  uncertain?: boolean
  uncertaintyNote?: string | null
  sourceDocumentId?: string | null
  sourceDocumentName?: string | null
  sourceExcerpt?: string | null
}

export interface MatterEntityItem {
  id: string
  name: string
  kind: MatterEntityKind
  role: string
  notes?: string | null
  sourceDocumentId?: string | null
  sourceDocumentName?: string | null
  sourceExcerpt?: string | null
}

function SourceCitation({
  documentId,
  documentName,
  excerpt,
  onOpenDocument,
}: {
  documentId?: string | null
  documentName?: string | null
  excerpt?: string | null
  onOpenDocument?: (documentId: string) => void
}) {
  if (!documentId && !excerpt) return null
  const label = documentName ?? 'View source document'
  return (
    <div className="ob-tables-source">
      {excerpt ? (
        <p className="ob-tables-source__excerpt">“{excerpt}”</p>
      ) : null}
      {documentId ? (
        onOpenDocument ? (
          <button
            type="button"
            className="ob-tables-link ob-tables-link--brand ob-tables-link--small"
            onClick={() => onOpenDocument(documentId)}
          >
            <FileText size={12} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ) : (
          <span className="ob-tables-source__document">
            <FileText size={12} aria-hidden="true" />
            <span>{label}</span>
          </span>
        )
      ) : null}
    </div>
  )
}

function ChronologyEventsList({
  events,
  onDelete,
  deletingId,
  onOpenDocument,
}: {
  events: readonly ChronologyEventItem[]
  onDelete?: (id: string) => void
  deletingId: string | null
  onOpenDocument?: (documentId: string) => void
}) {
  if (events.length === 0) {
    return (
      <EmptyState
        title="No chronology entries yet"
        body="Extract dates and deadlines from matter documents or add key dates manually."
      />
    )
  }
  return (
    <div className="ob-tables-list-frame">
      <ul className="ob-tables-list">
        {events.map((event) => {
          const meta = CATEGORY_META[event.category]
          const precision = event.datePrecision ?? 'exact'
          return (
            <li key={event.id} className="ob-tables-list__item">
              <div className="ob-tables-list__content">
                <div className="ob-tables-chronology__date">
                  <span className="ob-tables-chronology__date-value">
                    {formatEventDate(event.eventDate)}
                  </span>
                  <div className="ob-tables-status-list">
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                    {event.uncertain || precision !== 'exact' ? (
                      <Badge tone="warning">
                        {event.uncertain
                          ? 'Uncertain'
                          : PRECISION_LABELS[precision]}
                      </Badge>
                    ) : null}
                  </div>
                </div>
                <div className="ob-tables-list__main">
                  <p className="ob-tables-list__title">{event.title}</p>
                  {event.summary ? (
                    <p className="ob-tables-list__body">{event.summary}</p>
                  ) : null}
                  {event.uncertaintyNote ? (
                    <p className="ob-tables-warning-text">
                      {event.uncertaintyNote}
                    </p>
                  ) : null}
                  <SourceCitation
                    documentId={event.sourceDocumentId}
                    documentName={event.sourceDocumentName}
                    excerpt={event.sourceExcerpt}
                    onOpenDocument={onOpenDocument}
                  />
                </div>
              </div>
              {onDelete ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove ${event.title}`}
                  disabled={deletingId === event.id}
                  onClick={() => onDelete(event.id)}
                >
                  <Trash size={14} aria-hidden="true" />
                </Button>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function DramatisPersonaeList({
  entities,
  onDelete,
  deletingId,
  onOpenDocument,
}: {
  entities: readonly MatterEntityItem[]
  onDelete?: (id: string) => void
  deletingId: string | null
  onOpenDocument?: (documentId: string) => void
}) {
  if (entities.length === 0) {
    return (
      <EmptyState
        title="No parties or entities recorded yet"
        body="Extract people and organisations from matter documents or add key figures manually."
      />
    )
  }
  return (
    <div className="ob-tables-list-frame">
      <ul className="ob-tables-list">
        {entities.map((entity) => (
          <li key={entity.id} className="ob-tables-list__item">
            <div className="ob-tables-list__content">
              <div className="ob-tables-list__main">
                <div className="ob-tables-entity__head">
                  <span className="ob-tables-list__title">{entity.name}</span>
                  <Badge tone="neutral">
                    {entity.kind === 'organisation' ? 'Organisation' : 'Person'}
                  </Badge>
                  <span className="ob-tables-subtle">{entity.role}</span>
                </div>
                {entity.notes ? (
                  <p className="ob-tables-list__body">{entity.notes}</p>
                ) : null}
                <SourceCitation
                  documentId={entity.sourceDocumentId}
                  documentName={entity.sourceDocumentName}
                  excerpt={entity.sourceExcerpt}
                  onOpenDocument={onOpenDocument}
                />
              </div>
            </div>
            {onDelete ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Remove ${entity.name}`}
                disabled={deletingId === entity.id}
                onClick={() => onDelete(entity.id)}
              >
                <Trash size={14} aria-hidden="true" />
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

export interface MatterChronologySectionProps {
  events?: readonly ChronologyEventItem[]
  entities?: readonly MatterEntityItem[]
  documents?: readonly ChronologyDocumentOption[]
  loading?: boolean
  error?: string | null
  unavailable?: boolean
  extracting?: boolean
  deletingId?: string | null
  onCreateEvent?: (draft: ChronologyEventDraft) => void | Promise<void>
  onCreateEntity?: (draft: MatterEntityDraft) => void | Promise<void>
  onExtract?: () => void
  onDeleteEvent?: (eventId: string) => void
  onDeleteEntity?: (entityId: string) => void
  onOpenDocument?: (documentId: string) => void
  title?: string
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

export function MatterChronologySection({
  events = [],
  entities = [],
  documents = [],
  loading = false,
  error = null,
  unavailable = false,
  extracting = false,
  deletingId = null,
  onCreateEvent,
  onCreateEntity,
  onExtract,
  onDeleteEvent,
  onDeleteEntity,
  onOpenDocument,
  title = 'Chronology & parties',
  headingLevel: Heading = 'h2',
  className,
}: MatterChronologySectionProps) {
  const [tab, setTab] = useState<'events' | 'entities'>('events')
  const [adding, setAdding] = useState(false)
  const headingId = useId()

  async function handleCreateEvent(draft: ChronologyEventDraft) {
    await onCreateEvent?.(draft)
    setAdding(false)
  }

  async function handleCreateEntity(draft: MatterEntityDraft) {
    await onCreateEntity?.(draft)
    setAdding(false)
  }

  const canAdd =
    tab === 'events' ? Boolean(onCreateEvent) : Boolean(onCreateEntity)

  return (
    <section
      aria-labelledby={headingId}
      className={cn('ob-tables-section', className)}
    >
      <Tabs
        value={tab}
        onValueChange={(value) => {
          if (value !== 'events' && value !== 'entities') return
          setTab(value)
          setAdding(false)
        }}
      >
        <div className="ob-tables-section__head">
          <div className="ob-tables-section__title-group">
            <Heading id={headingId} className="ob-tables-section__title">
              {title}
            </Heading>
            <TabsList aria-label="Chronology views">
              <TabsTrigger value="events">
                <CalendarBlank size={12} aria-hidden="true" />
                <span>Key dates ({events.length})</span>
              </TabsTrigger>
              <TabsTrigger value="entities">
                <User size={12} aria-hidden="true" />
                <span>Dramatis personae ({entities.length})</span>
              </TabsTrigger>
            </TabsList>
          </div>
          <div className="ob-tables-section__actions">
            {onExtract ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={extracting}
                disabled={loading || unavailable}
                onClick={onExtract}
              >
                <ArrowsClockwise size={14} aria-hidden="true" />
                Extract from documents
              </Button>
            ) : null}
            {canAdd ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-expanded={adding}
                disabled={loading || unavailable}
                onClick={() => setAdding((current) => !current)}
              >
                <Plus size={14} aria-hidden="true" />
                {tab === 'events' ? 'Add date' : 'Add party'}
              </Button>
            ) : null}
          </div>
        </div>

        {adding ? (
          <div className="ob-tables-section__form">
            {tab === 'events' ? (
              <AddChronologyEventForm
                documents={documents}
                onSubmit={handleCreateEvent}
                onCancel={() => setAdding(false)}
              />
            ) : (
              <AddMatterEntityForm
                documents={documents}
                onSubmit={handleCreateEntity}
                onCancel={() => setAdding(false)}
              />
            )}
          </div>
        ) : null}

        <TabsContent value={tab} className="ob-tables-tab-panel">
          {loading ? (
            <Skeleton className="ob-tables-skeleton-block" />
          ) : unavailable ? (
            <EmptyState
              title="Chronology is not enabled on this server yet"
              body="Living chronology and dramatis personae will appear here once enabled."
            />
          ) : error ? (
            <Notice tone="danger">{error}</Notice>
          ) : tab === 'events' ? (
            <ChronologyEventsList
              events={events}
              onDelete={onDeleteEvent}
              deletingId={deletingId}
              onOpenDocument={onOpenDocument}
            />
          ) : (
            <DramatisPersonaeList
              entities={entities}
              onDelete={onDeleteEntity}
              deletingId={deletingId}
              onOpenDocument={onOpenDocument}
            />
          )}
        </TabsContent>
      </Tabs>
    </section>
  )
}
