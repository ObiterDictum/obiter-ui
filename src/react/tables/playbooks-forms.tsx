import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { Button } from '../primitives/button'
import { Input } from '../primitives/input'
import { Notice } from '../primitives/notice'
import { FileArrowUp } from '../icons'
import { cn } from '../lib/cn'

export interface CompilePlaybookDraft {
  name: string
  jurisdiction: string | null
  sourceFilename: string
  sourceText: string
}

export interface CompilePlaybookFormProps {
  onSubmit: (draft: CompilePlaybookDraft) => void | Promise<void>
  onCancel?: () => void
  className?: string
}

export function CompilePlaybookForm({
  onSubmit,
  onCancel,
  className,
}: CompilePlaybookFormProps) {
  const [name, setName] = useState('')
  const [jurisdiction, setJurisdiction] = useState('')
  const [sourceFilename, setSourceFilename] = useState('')
  const [sourceText, setSourceText] = useState('')
  const [pending, setPending] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaId = useId()
  const errorId = useId()

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      setSourceFilename(file.name)
      if (!name.trim()) {
        setName(file.name.replace(/\.[^.]+$/u, '').replace(/[-_]+/gu, ' '))
      }
      setSourceText(await file.text())
      setErrorMessage(null)
    } catch {
      setErrorMessage('Could not read the selected guide file.')
    } finally {
      event.target.value = ''
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setErrorMessage(null)
    if (
      !name.trim() ||
      !sourceFilename.trim() ||
      sourceText.trim().length < 20
    ) {
      setErrorMessage(
        'Provide a playbook name, source filename, and at least 20 characters of guide text.',
      )
      return
    }
    setPending(true)
    try {
      await onSubmit({
        name: name.trim(),
        jurisdiction: jurisdiction.trim() || null,
        sourceFilename: sourceFilename.trim(),
        sourceText,
      })
    } catch (cause) {
      setErrorMessage(
        cause instanceof Error
          ? cause.message
          : 'Could not compile playbook from the supplied guide.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Compile playbook from guide"
      className={cn('ob-tables-form ob-tables-form--panel', className)}
    >
      <div className="ob-tables-form__head">
        <div>
          <h3 className="ob-tables-form__title">Compile from guide</h3>
          <p className="ob-tables-form__description">
            Extract structured review rules from a firm negotiation guide. Rules
            without a paragraph, section, or table citation are rejected on
            import.
          </p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.csv,.tsv"
            onChange={(event) => void handleFileChange(event)}
            className="ob-sr"
            aria-label="Load guide text file"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            iconStart={<FileArrowUp size={15} aria-hidden="true" />}
            onClick={() => fileInputRef.current?.click()}
          >
            Load text file
          </Button>
        </div>
      </div>

      <div className="ob-tables-form__grid ob-tables-form__grid--three">
        <Input
          label="Playbook name"
          placeholder="Commercial SaaS Guide 2026"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <Input
          label="Jurisdiction"
          placeholder="England & Wales"
          value={jurisdiction}
          onChange={(event) => setJurisdiction(event.target.value)}
        />
        <Input
          label="Source filename"
          placeholder="Commercial-Negotiation-Guide.pdf"
          value={sourceFilename}
          onChange={(event) => setSourceFilename(event.target.value)}
          required
        />
      </div>

      <div className="ob-tables-form__field">
        <div className="ob-tables-form__field-head">
          <label htmlFor={textareaId} className="ob-tables-form__label">
            Guide text (with section or table references)
          </label>
          <span className="ob-tables-caption">
            {sourceText.trim().length.toLocaleString()} characters
          </span>
        </div>
        <textarea
          id={textareaId}
          value={sourceText}
          onChange={(event) => setSourceText(event.target.value)}
          rows={6}
          placeholder="§ 4.2 Limitation of liability | Standard: Cap aggregate liability at 12 months fees. Fallback: 24 months fees for enterprise tiers. Unacceptable: Uncapped consequential loss."
          className="ob-tables-textarea ob-tables-textarea--guide"
          aria-describedby={errorMessage ? errorId : undefined}
          required
        />
      </div>

      {errorMessage ? (
        <div id={errorId}>
          <Notice tone="danger">{errorMessage}</Notice>
        </div>
      ) : null}

      <div className="ob-tables-form__actions">
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" loading={pending} disabled={pending}>
          {pending ? 'Compiling…' : 'Compile playbook'}
        </Button>
      </div>
    </form>
  )
}
