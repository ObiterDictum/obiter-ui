import { useState, type FormEvent } from 'react'
import { Button } from '../primitives/button'
import { Input } from '../primitives/input'
import { Notice } from '../primitives/notice'
import { Select } from '../primitives/select'
import { cn } from '../lib/cn'

export type ChronologyEventCategory =
  'event' | 'deadline' | 'filing' | 'correspondence' | 'hearing'

export type ChronologyDatePrecision = 'exact' | 'approximate' | 'month' | 'year'

export type MatterEntityKind = 'person' | 'organisation'

export interface ChronologyDocumentOption {
  id: string
  name: string
}

export interface ChronologyEventDraft {
  eventDate: string
  datePrecision: ChronologyDatePrecision
  category: ChronologyEventCategory
  title: string
  summary: string | null
  uncertain: boolean
  sourceDocumentId: string | null
  sourceExcerpt: string | null
}

export interface MatterEntityDraft {
  name: string
  kind: MatterEntityKind
  role: string
  notes: string | null
  sourceDocumentId: string | null
}

export const CHRONOLOGY_EVENT_CATEGORIES: readonly {
  value: ChronologyEventCategory
  label: string
}[] = [
  { value: 'event', label: 'Event' },
  { value: 'deadline', label: 'Deadline' },
  { value: 'filing', label: 'Filing' },
  { value: 'correspondence', label: 'Correspondence' },
  { value: 'hearing', label: 'Hearing' },
]

export const CHRONOLOGY_DATE_PRECISIONS: readonly {
  value: ChronologyDatePrecision
  label: string
}[] = [
  { value: 'exact', label: 'Exact date' },
  { value: 'approximate', label: 'Approximate' },
  { value: 'month', label: 'Month only' },
  { value: 'year', label: 'Year only' },
]

export interface AddChronologyEventFormProps {
  documents: readonly ChronologyDocumentOption[]
  onSubmit: (draft: ChronologyEventDraft) => void | Promise<void>
  onCancel?: () => void
  className?: string
}

export function AddChronologyEventForm({
  documents,
  onSubmit,
  onCancel,
  className,
}: AddChronologyEventFormProps) {
  const [eventDate, setEventDate] = useState('')
  const [category, setCategory] = useState<ChronologyEventCategory>('event')
  const [datePrecision, setDatePrecision] =
    useState<ChronologyDatePrecision>('exact')
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [sourceDocumentId, setSourceDocumentId] = useState('')
  const [sourceExcerpt, setSourceExcerpt] = useState('')
  const [uncertain, setUncertain] = useState(false)
  const [pending, setPending] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!eventDate.trim() || !title.trim() || pending) return
    setErrorMessage(null)
    setPending(true)
    try {
      await onSubmit({
        eventDate: eventDate.trim(),
        datePrecision,
        category,
        title: title.trim(),
        summary: summary.trim() || null,
        uncertain,
        sourceDocumentId: sourceDocumentId || null,
        sourceExcerpt: sourceExcerpt.trim() || null,
      })
    } catch (cause) {
      setErrorMessage(
        cause instanceof Error
          ? cause.message
          : 'Could not add chronology event.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Add chronology event"
      className={cn('ob-tables-form ob-tables-form--panel', className)}
    >
      <div className="ob-tables-form__grid ob-tables-form__grid--three">
        <Input
          type="date"
          label="Date"
          value={eventDate}
          onChange={(event) => setEventDate(event.target.value)}
          required
        />
        <Select
          label="Category"
          ariaLabel="Event category"
          value={category}
          onValueChange={(value) => {
            if (!value) return
            const match = CHRONOLOGY_EVENT_CATEGORIES.find(
              (option) => option.value === value,
            )
            if (match) setCategory(match.value)
          }}
          options={[...CHRONOLOGY_EVENT_CATEGORIES]}
        />
        <Select
          label="Precision"
          ariaLabel="Date precision"
          value={datePrecision}
          onValueChange={(value) => {
            if (!value) return
            const match = CHRONOLOGY_DATE_PRECISIONS.find(
              (option) => option.value === value,
            )
            if (match) setDatePrecision(match.value)
          }}
          options={[...CHRONOLOGY_DATE_PRECISIONS]}
        />
      </div>
      <Input
        label="Title"
        placeholder="e.g. Termination notice served under clause 14"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        required
      />
      <label className="ob-tables-form__field">
        <span className="ob-tables-form__label">Summary (optional)</span>
        <textarea
          rows={2}
          placeholder="Optional summary or significance"
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          className="ob-tables-textarea"
        />
      </label>
      <div className="ob-tables-form__grid ob-tables-form__grid--two">
        <Select
          label="Source document (optional)"
          ariaLabel="Source document"
          value={sourceDocumentId}
          onValueChange={(value) => setSourceDocumentId(value ?? '')}
          options={[
            { value: '', label: 'No linked document' },
            ...documents.map((document) => ({
              value: document.id,
              label: document.name,
            })),
          ]}
        />
        <Input
          label="Source quote (optional)"
          placeholder="Exact supporting passage"
          value={sourceExcerpt}
          onChange={(event) => setSourceExcerpt(event.target.value)}
        />
      </div>
      <label className="ob-tables-check">
        <input
          type="checkbox"
          checked={uncertain}
          onChange={(event) => setUncertain(event.target.checked)}
        />
        <span>Flag date or fact as uncertain</span>
      </label>
      {errorMessage ? <Notice tone="danger">{errorMessage}</Notice> : null}
      <div className="ob-tables-form__actions">
        {onCancel ? (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button
          type="submit"
          size="sm"
          loading={pending}
          disabled={pending || !eventDate.trim() || !title.trim()}
        >
          Save event
        </Button>
      </div>
    </form>
  )
}

export interface AddMatterEntityFormProps {
  documents: readonly ChronologyDocumentOption[]
  onSubmit: (draft: MatterEntityDraft) => void | Promise<void>
  onCancel?: () => void
  className?: string
}

export function AddMatterEntityForm({
  documents,
  onSubmit,
  onCancel,
  className,
}: AddMatterEntityFormProps) {
  const [name, setName] = useState('')
  const [kind, setKind] = useState<MatterEntityKind>('person')
  const [role, setRole] = useState('')
  const [notes, setNotes] = useState('')
  const [sourceDocumentId, setSourceDocumentId] = useState('')
  const [pending, setPending] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim() || !role.trim() || pending) return
    setErrorMessage(null)
    setPending(true)
    try {
      await onSubmit({
        name: name.trim(),
        kind,
        role: role.trim(),
        notes: notes.trim() || null,
        sourceDocumentId: sourceDocumentId || null,
      })
    } catch (cause) {
      setErrorMessage(
        cause instanceof Error ? cause.message : 'Could not add party.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Add party or entity"
      className={cn('ob-tables-form ob-tables-form--panel', className)}
    >
      <div className="ob-tables-form__grid ob-tables-form__grid--three">
        <Input
          label="Name"
          placeholder="e.g. Sarah Jenkins"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <Select
          label="Entity type"
          ariaLabel="Entity type"
          value={kind}
          onValueChange={(value) => {
            if (value === 'person' || value === 'organisation') setKind(value)
          }}
          options={[
            { value: 'person', label: 'Person' },
            { value: 'organisation', label: 'Organisation' },
          ]}
        />
        <Input
          label="Role in matter"
          placeholder="e.g. Commercial Director (Claimant)"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          required
        />
      </div>
      <div className="ob-tables-form__grid ob-tables-form__grid--two">
        <Input
          label="Notes (optional)"
          placeholder="Optional notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
        <Select
          label="Source document (optional)"
          ariaLabel="Party source document"
          value={sourceDocumentId}
          onValueChange={(value) => setSourceDocumentId(value ?? '')}
          options={[
            { value: '', label: 'No linked document' },
            ...documents.map((document) => ({
              value: document.id,
              label: document.name,
            })),
          ]}
        />
      </div>
      {errorMessage ? <Notice tone="danger">{errorMessage}</Notice> : null}
      <div className="ob-tables-form__actions">
        {onCancel ? (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button
          type="submit"
          size="sm"
          loading={pending}
          disabled={pending || !name.trim() || !role.trim()}
        >
          Save party
        </Button>
      </div>
    </form>
  )
}
