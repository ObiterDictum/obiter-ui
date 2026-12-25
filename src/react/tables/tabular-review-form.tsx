import { useId, useRef, useState, type FormEvent } from 'react'
import { Button } from '../primitives/button'
import { Input } from '../primitives/input'
import { Notice } from '../primitives/notice'
import { Plus, Trash } from '../icons'
import { cn } from '../lib/cn'

export interface TabularReviewColumnDraft {
  label: string
  prompt: string
}

export interface TabularReviewMatrixDraft {
  name: string
  description: string | null
  columns: TabularReviewColumnDraft[]
}

export interface TabularReviewPreset {
  id: string
  label: string
  name: string
  description: string
  columns: readonly TabularReviewColumnDraft[]
}

export const TABULAR_REVIEW_PRESETS: readonly TabularReviewPreset[] = [
  {
    id: 'commercial',
    label: 'Commercial Contracts',
    name: 'Commercial Contracts Review',
    description:
      'Compare governing law, liability caps, termination notice, and renewal terms across supplier agreements.',
    columns: [
      {
        label: 'Governing law',
        prompt: 'Which jurisdiction governs the agreement and disputes?',
      },
      {
        label: 'Liability cap',
        prompt: 'What is the aggregate liability cap and any carve-outs?',
      },
      {
        label: 'Termination notice',
        prompt: 'What notice period applies for termination for convenience?',
      },
      {
        label: 'Auto-renewal',
        prompt: 'Does the agreement auto-renew and what is the opt-out window?',
      },
    ],
  },
  {
    id: 'leases',
    label: 'Leases',
    name: 'Commercial Lease Schedule',
    description:
      'Extract term dates, rent review, break clauses, and alienation terms across property leases.',
    columns: [
      {
        label: 'Term & break date',
        prompt: 'What is the lease term and any tenant or landlord break date?',
      },
      {
        label: 'Annual rent',
        prompt: 'What is the headline annual rent and rent review basis?',
      },
      {
        label: 'Repair obligation',
        prompt: 'Is repairing liability full repairing or limited by schedule?',
      },
      {
        label: 'Assignment',
        prompt: 'What conditions apply to assignment or underletting?',
      },
    ],
  },
  {
    id: 'ndas',
    label: 'NDAs',
    name: 'NDA Comparison Matrix',
    description:
      'Check confidentiality survival, permitted disclosures, and governing law across NDAs.',
    columns: [
      {
        label: 'Confidentiality term',
        prompt: 'How long do confidentiality obligations survive?',
      },
      {
        label: 'Permitted disclosures',
        prompt: 'Who may receive confidential information without consent?',
      },
      {
        label: 'Return of materials',
        prompt: 'What obligations apply to returning or destroying copies?',
      },
      {
        label: 'Governing law',
        prompt: 'Which jurisdiction governs the NDA?',
      },
    ],
  },
]

interface ColumnDraft {
  id: string
  label: string
  prompt: string
}

export interface MatterTabularReviewFormProps {
  presets?: readonly TabularReviewPreset[]
  onSubmit: (draft: TabularReviewMatrixDraft) => void | Promise<void>
  onCancel?: () => void
  className?: string
}

export function MatterTabularReviewForm({
  presets = TABULAR_REVIEW_PRESETS,
  onSubmit,
  onCancel,
  className,
}: MatterTabularReviewFormProps) {
  const initialPreset = presets[0]
  const nextId = useRef(1)
  const formId = useId()
  const makeDrafts = (columns: readonly TabularReviewColumnDraft[]) =>
    columns.map((column) => ({
      id: `column-${nextId.current++}`,
      label: column.label,
      prompt: column.prompt,
    }))
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    initialPreset?.id ?? 'custom',
  )
  const [name, setName] = useState(initialPreset?.name ?? '')
  const [description, setDescription] = useState(
    initialPreset?.description ?? '',
  )
  const [columns, setColumns] = useState<ColumnDraft[]>(() =>
    makeDrafts(initialPreset?.columns ?? [{ label: '', prompt: '' }]),
  )
  const [pending, setPending] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  function applyPreset(preset: TabularReviewPreset) {
    setSelectedPresetId(preset.id)
    setName(preset.name)
    setDescription(preset.description)
    setColumns(makeDrafts(preset.columns))
    setErrorMessage(null)
  }

  function updateColumn(id: string, field: 'label' | 'prompt', value: string) {
    setSelectedPresetId('custom')
    setColumns((current) =>
      current.map((column) =>
        column.id === id ? { ...column, [field]: value } : column,
      ),
    )
  }

  function addColumn() {
    if (columns.length >= 12) return
    setSelectedPresetId('custom')
    setColumns((current) => [
      ...current,
      { id: `column-${nextId.current++}`, label: '', prompt: '' },
    ])
  }

  function removeColumn(id: string) {
    if (columns.length <= 1) return
    setSelectedPresetId('custom')
    setColumns((current) => current.filter((column) => column.id !== id))
  }

  const validColumns = columns
    .map((column) => ({
      label: column.label.trim(),
      prompt: column.prompt.trim(),
    }))
    .filter((column) => column.label.length > 0 && column.prompt.length > 0)
  const canSubmit =
    name.trim().length > 0 &&
    validColumns.length > 0 &&
    validColumns.length === columns.length

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit || pending) {
      if (!canSubmit && !pending) {
        setErrorMessage('Add a matrix name and complete every column.')
      }
      return
    }
    setErrorMessage(null)
    setPending(true)
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim() || null,
        columns: validColumns,
      })
    } catch (cause) {
      setErrorMessage(
        cause instanceof Error
          ? cause.message
          : 'Could not create the review matrix. Try again.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Create review matrix"
      className={cn('ob-tables-form ob-tables-form--panel', className)}
    >
      <fieldset className="ob-tables-form__fieldset">
        <legend className="ob-tables-form__legend">
          Start from a template
        </legend>
        <div className="ob-tables-chip-row">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              aria-pressed={selectedPresetId === preset.id}
              onClick={() => applyPreset(preset)}
              className="ob-tables-chip"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="ob-tables-form__grid ob-tables-form__grid--two">
        <Input
          label="Matrix name"
          placeholder="e.g. Commercial Contracts Review"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={160}
          required
        />
        <Input
          label="Description (optional)"
          placeholder="Scope or review instructions"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={500}
        />
      </div>

      <div className="ob-tables-columns-editor">
        <div className="ob-tables-columns-editor__head">
          <span className="ob-tables-form__legend">
            Extraction columns ({columns.length}/12)
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={columns.length >= 12}
            onClick={addColumn}
          >
            <Plus size={14} aria-hidden="true" />
            Add column
          </Button>
        </div>
        <div className="ob-tables-columns-editor__rows">
          {columns.map((column, index) => (
            <div key={column.id} className="ob-tables-column-row">
              <Input
                aria-label={`Column ${index + 1} label`}
                placeholder="Column header"
                value={column.label}
                onChange={(event) =>
                  updateColumn(column.id, 'label', event.target.value)
                }
                maxLength={80}
                required
              />
              <Input
                aria-label={`Column ${index + 1} prompt`}
                placeholder="Question or extraction instruction"
                value={column.prompt}
                onChange={(event) =>
                  updateColumn(column.id, 'prompt', event.target.value)
                }
                maxLength={300}
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Remove column ${index + 1}`}
                disabled={columns.length <= 1}
                onClick={() => removeColumn(column.id)}
              >
                <Trash size={14} aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {errorMessage ? (
        <Notice tone="danger" id={`${formId}-error`}>
          {errorMessage}
        </Notice>
      ) : null}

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
          disabled={pending || !canSubmit}
        >
          Create matrix
        </Button>
      </div>
    </form>
  )
}
