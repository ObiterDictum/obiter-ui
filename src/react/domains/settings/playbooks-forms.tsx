import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { FileArrowUp, Warning } from '../../icons'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'

export interface CompilePlaybookFormProps {
  pending?: boolean
  error?: string | null
  onCompile?: (input: {
    name: string
    jurisdiction: string | null
    sourceFilename: string
    sourceText: string
  }) => void | Promise<void>
  onCancel?: () => void
}

export function CompilePlaybookForm({
  pending = false,
  error = null,
  onCompile,
  onCancel,
}: CompilePlaybookFormProps) {
  const [name, setName] = useState('')
  const [jurisdiction, setJurisdiction] = useState('')
  const [sourceFilename, setSourceFilename] = useState('')
  const [sourceText, setSourceText] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setSourceFilename(file.name)
    if (!name.trim()) {
      setName(file.name.replace(/\.[^.]+$/u, '').replace(/[-_]+/gu, ' '))
    }
    try {
      const text = await file.text()
      setSourceText(text)
      setValidationError(null)
    } catch {
      setValidationError('Could not read that file.')
    }
    event.target.value = ''
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError(null)
    if (
      !name.trim() ||
      !sourceFilename.trim() ||
      sourceText.trim().length < 20
    ) {
      setValidationError(
        'Provide a playbook name, source filename, and at least 20 characters of guide text.',
      )
      return
    }
    setSubmitting(true)
    try {
      await onCompile?.({
        name: name.trim(),
        jurisdiction: jurisdiction.trim() || null,
        sourceFilename: sourceFilename.trim(),
        sourceText,
      })
    } catch {
      setValidationError('Could not compile playbook from the supplied guide.')
    } finally {
      setSubmitting(false)
    }
  }

  const errorMessage = validationError ?? error

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Compile playbook from guide"
      className="ob-playbook-compiler"
      noValidate
    >
      <div className="ob-settings-spread">
        <div className="ob-settings-stack ob-settings-stack--tight">
          <h2 className="ob-settings-section-title">Compile from guide</h2>
          <p className="ob-settings-muted">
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
            iconStart={<FileArrowUp size={15} aria-hidden />}
            onClick={() => fileInputRef.current?.click()}
          >
            Load text file
          </Button>
        </div>
      </div>

      <div className="ob-playbook-compiler__grid">
        <Input
          label="Playbook name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Commercial SaaS Guide 2026"
          required
        />
        <Input
          label="Jurisdiction"
          value={jurisdiction}
          onChange={(event) => setJurisdiction(event.target.value)}
          placeholder="England & Wales"
        />
        <Input
          label="Source filename"
          value={sourceFilename}
          onChange={(event) => setSourceFilename(event.target.value)}
          placeholder="Commercial-Negotiation-Guide.pdf"
          required
        />
      </div>

      <label className="ob-settings-field">
        <span className="ob-settings-field__label">
          Guide text (with section or table references)
        </span>
        <textarea
          value={sourceText}
          onChange={(event) => setSourceText(event.target.value)}
          rows={6}
          placeholder="§ 4.2 Limitation of liability | Standard: Cap aggregate liability at 12 months fees. Fallback: 24 months fees for enterprise tiers. Unacceptable: Uncapped consequential loss."
          className="ob-playbook-textarea"
          required
        />
      </label>

      {errorMessage ? (
        <div role="alert" className="ob-settings-error-banner">
          <Warning size={16} aria-hidden />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <div className="ob-settings-actions ob-settings-actions--end">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          loading={pending || submitting}
          disabled={pending || submitting}
        >
          {pending || submitting ? 'Compiling…' : 'Compile playbook'}
        </Button>
      </div>
    </form>
  )
}
