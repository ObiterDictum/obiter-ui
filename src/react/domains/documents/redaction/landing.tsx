import { useRef, type DragEvent, type ReactNode } from 'react'
import { Button } from '../../../primitives/button'
import { ProgressBar } from '../../../primitives/progress-bar'
import { cn } from '../../../lib/cn'
import {
  ArrowClockwise,
  FileArrowUp,
  Lock,
  ShieldCheck,
  Warning,
} from '../../../icons'

export interface RedactLandingProps {
  variant?: 'web' | 'desktop'
  state?: 'empty' | 'loading' | 'error'
  fileName?: string
  completed?: number
  total?: number
  errorMessage?: string
  brandIcon?: ReactNode
  onOpenFile?: () => void
  onFileSelected?: (file: File) => void
  onDropFile?: (file: File) => void
  onCancel?: () => void
  onBack?: () => void
  className?: string
}

export function RedactLanding({
  variant = 'web',
  state = 'empty',
  fileName = 'document.pdf',
  completed = 0,
  total = 0,
  errorMessage = 'The file could not be opened.',
  brandIcon,
  onOpenFile,
  onFileSelected,
  onDropFile,
  onCancel,
  onBack,
  className,
}: RedactLandingProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const desktop = variant === 'desktop'
  const privacy = desktop
    ? 'Works offline · nothing is uploaded'
    : 'Files stay on this device'
  const intro = desktop
    ? 'Open a PDF or plain-text file from this computer. Check for sensitive text, correct anything missed directly on the page, then export a verified copy with the selected content permanently removed. The document is processed on this device and nothing is uploaded.'
    : 'Open a PDF or plain-text file. Check for sensitive text, correct anything missed directly on the page, then export a verified copy with the selected content permanently removed.'
  const notes = desktop
    ? [
        'PDF and plain-text files up to 25 MB',
        'No network access, telemetry or account required',
        'Exported copies are image-only PDFs or fresh redacted text',
        'Scanned PDFs can be covered manually where there is no text layer',
      ]
    : [
        'PDF and plain-text files up to 25 MB',
        'Processed in this browser — no upload, no telemetry',
        'Scanned PDFs can be covered manually where there is no text layer',
      ]
  const openPicker = () => {
    if (onOpenFile) onOpenFile()
    else inputRef.current?.click()
  }
  const onDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    const file = event.dataTransfer.files?.[0]
    if (file) onDropFile?.(file)
  }

  return (
    <div
      className={cn('rd-landing', desktop && 'rd-landing--desktop', className)}
    >
      <header className="rd-landing__head">
        <div className="rd-brand">
          <span className="rd-brand__mark" aria-hidden="true">
            {brandIcon ?? <ShieldCheck size={20} aria-hidden="true" />}
          </span>
          <div>
            <p className="rd-wordmark">
              {desktop ? 'Redact desktop' : 'Redact'}
            </p>
            <p className="rd-tagline">
              {desktop
                ? 'Local document redaction'
                : 'Human-reviewed document redaction'}
            </p>
          </div>
        </div>
        <p className="rd-landing__privacy">
          <Lock size={13} aria-hidden="true" /> {privacy}
        </p>
      </header>
      <div className="rd-landing__main">
        {state === 'loading' ? (
          <section
            className="rd-landing__panel"
            aria-busy="true"
            aria-live="polite"
          >
            <h3 className="rd-landing__title">Opening {fileName}</h3>
            <p className="rd-landing__copy">
              {total > 0
                ? `Reading page ${String(Math.max(1, completed))} of ${String(total)}…`
                : 'Reading the document…'}
            </p>
            <ProgressBar
              value={
                total > 0
                  ? Math.round((Math.min(completed, total) / total) * 100)
                  : undefined
              }
              label="Opening document"
              className="rd-landing__progress"
            />
            <div className="rd-landing__actions">
              <Button variant="secondary" onClick={onCancel}>
                Cancel
              </Button>
            </div>
          </section>
        ) : state === 'error' ? (
          <section className="rd-landing__panel" role="alert">
            <div className="rd-landing__icon rd-landing__icon--error">
              <Warning size={22} aria-hidden="true" />
            </div>
            <h3 className="rd-landing__title">
              {desktop
                ? 'The document could not be opened'
                : `${fileName} could not be opened`}
            </h3>
            <p className="rd-landing__copy">{errorMessage}</p>
            <div className="rd-landing__actions">
              <Button
                variant="primary"
                onClick={openPicker}
                iconStart={<FileArrowUp size={16} aria-hidden="true" />}
              >
                Choose another file
              </Button>
              {onBack ? (
                <Button
                  variant="secondary"
                  onClick={onBack}
                  iconStart={<ArrowClockwise size={15} aria-hidden="true" />}
                >
                  Back
                </Button>
              ) : null}
            </div>
          </section>
        ) : (
          <section
            className="rd-landing__panel rd-landing__drop"
            onDragOver={(event) => event.preventDefault()}
            onDrop={onDrop}
          >
            <div className="rd-landing__icon">
              <ShieldCheck size={28} aria-hidden="true" />
            </div>
            <h3 className="rd-landing__title">
              Redact a document before it leaves your desk
            </h3>
            <p className="rd-landing__copy">{intro}</p>
            <div className="rd-landing__actions">
              <Button
                variant="primary"
                size="lg"
                onClick={openPicker}
                iconStart={<FileArrowUp size={17} aria-hidden="true" />}
              >
                Open a PDF or text file
              </Button>
              {!desktop ? (
                <span className="rd-landing__hint">or drop a file here</span>
              ) : null}
            </div>
            {onFileSelected ? (
              <>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.txt,application/pdf,text/plain"
                  className="ob-sr"
                  aria-label="Open a PDF or text file"
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    event.target.value = ''
                    if (file) onFileSelected(file)
                  }}
                />
              </>
            ) : null}
            <ul className="rd-landing__notes">
              {notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <footer className="rd-landing__foot">
        <span>
          Detection is a review aid, not a guarantee. Always check every page.
        </span>
      </footer>
    </div>
  )
}
