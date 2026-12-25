import { useRef, useState } from 'react'
import { Button } from '../../../primitives/button'
import { EmptyState } from '../../../primitives/empty-state'
import { Input } from '../../../primitives/input'
import { Skeleton } from '../../../primitives/skeleton'
import { cn } from '../../../lib/cn'
import { FileText, Plus, UploadSimple } from '../../../icons'
import { RunRow } from './run-row'
import {
  DEFAULT_REDACTION_MODELS,
  RedactionModelPicker,
  type ModelRuntime,
} from './model-picker'
import { DETECTION_COVERAGE_CAVEAT, categoryLabel } from './span-copy'
import type { RedactionModelOption, RunSummary } from './types'

const ACCEPTED_TYPES =
  '.docx,.pdf,.txt,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document'

const detectedThings = [
  'person_name',
  'address',
  'date',
  'email',
  'phone',
  'account_number',
  'government_id',
  'national_insurance',
  'organisation_name',
  'case_reference',
] as const

export interface RedactionRunsRegionProps {
  runs: readonly RunSummary[]
  documentReady?: boolean
  extractingFailed?: boolean
  failureReason?: string | null
  onStartRun?: () => void
  creating?: boolean
  createError?: string | null
  onOpenRun: (runId: string) => void
  canManage?: boolean
  onDeleteRun?: (runId: string) => Promise<void> | void
  title?: string
  className?: string
}

export function RedactionRunsRegion({
  runs,
  documentReady = true,
  extractingFailed = false,
  failureReason = null,
  onStartRun,
  creating = false,
  createError = null,
  onOpenRun,
  canManage = false,
  onDeleteRun,
  title = 'Redaction runs',
  className,
}: RedactionRunsRegionProps) {
  return (
    <section className={cn('rd-card', className)} aria-label={title}>
      <div className="rd-card__head">
        <div>
          <h3 className="rd-card__title">{title}</h3>
          <p className="rd-card__sub">
            {runs.length === 0
              ? 'No runs yet for this document.'
              : `${String(runs.length)} ${runs.length === 1 ? 'run' : 'runs'} for this document.`}
          </p>
        </div>
        {onStartRun ? (
          <Button
            size="sm"
            variant="primary"
            disabled={!documentReady}
            loading={creating}
            onClick={onStartRun}
          >
            Redact this document
          </Button>
        ) : null}
      </div>
      {!documentReady ? (
        <p className="rd-card__note">
          {extractingFailed
            ? (failureReason ??
              'Text extraction failed for this document, so it cannot be redacted yet.')
            : 'This document must finish text extraction before it can be redacted.'}
        </p>
      ) : null}
      {createError ? (
        <p className="rd-inline-error rd-card__note" role="alert">
          The run was not started. {createError}
        </p>
      ) : null}
      {runs.length === 0 ? (
        <p className="rd-card__note">
          Create a run to find the sensitive items in this document before you
          finalise a redacted copy.
        </p>
      ) : (
        <ul className="rd-run-list">
          {runs.map((run) => (
            <RunRow
              key={run.id}
              run={run}
              canManage={canManage}
              onOpenRun={onOpenRun}
              onDeleteRun={onDeleteRun}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

export interface RedactionRunsViewProps {
  runs: readonly RunSummary[]
  runsLoading?: boolean
  runsError?: string | null
  onRetryRuns?: () => void
  modelId?: string
  onModelChange?: (modelId: string) => void
  models?: readonly RedactionModelOption[]
  runtime?: ModelRuntime
  onUpload?: (file: File, modelId: string) => void
  onPaste?: (filename: string, text: string, modelId: string) => void
  uploading?: boolean
  creating?: boolean
  uploadError?: string | null
  createError?: string | null
  onOpenRun: (runId: string) => void
  canManage?: boolean
  onDeleteRun?: (runId: string) => Promise<void> | void
  title?: string
  description?: string
  className?: string
}

export function RedactionRunsView({
  runs,
  runsLoading = false,
  runsError = null,
  onRetryRuns,
  modelId: modelIdProp,
  onModelChange,
  models = DEFAULT_REDACTION_MODELS,
  runtime = 'webgpu',
  onUpload,
  onPaste,
  uploading = false,
  creating = false,
  uploadError = null,
  createError = null,
  onOpenRun,
  canManage = false,
  onDeleteRun,
  title = 'Start a redaction',
  description = 'Choose a document, review every detected item, then finalise a redacted copy.',
  className,
}: RedactionRunsViewProps) {
  const fileRef = useRef<HTMLInputElement | null>(null)
  const [internalModel, setInternalModel] = useState(
    models[0]?.id ?? 'litura-17m',
  )
  const modelId = modelIdProp ?? internalModel
  const [pasting, setPasting] = useState(false)
  const [filename, setFilename] = useState('')
  const [text, setText] = useState('')
  const [dragging, setDragging] = useState(false)
  const busy = uploading || creating

  const selectModel = (next: string) => {
    if (modelIdProp === undefined) setInternalModel(next)
    onModelChange?.(next)
  }

  const submitUpload = (file: File) => {
    if (busy) return
    onUpload?.(file, modelId)
  }

  const submitPaste = () => {
    if (busy || !filename.trim() || !text) return
    onPaste?.(filename, text, modelId)
  }

  return (
    <section className={cn('rd-runs-view', className)} aria-label={title}>
      <header className="rd-runs-view__head">
        <h3 className="rd-runs-view__title">{title}</h3>
        <p className="rd-runs-view__description">{description}</p>
      </header>
      <div className="rd-runs-view__grid">
        <section className="rd-card" aria-label="New redaction run">
          <div className="rd-card__head">
            <div>
              <p className="rd-card__title">New redaction run</p>
              <p className="rd-card__sub">
                Detection starts as soon as the document is uploaded.
              </p>
            </div>
          </div>
          <div className="rd-card__body">
            <RedactionModelPicker
              value={modelId}
              onChange={selectModel}
              models={models}
              runtime={runtime}
              disabled={busy}
            />
            <div
              className={cn('rd-dropzone', dragging && 'is-dragging')}
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                const file = event.dataTransfer.files?.[0]
                if (file) submitUpload(file)
              }}
            >
              <UploadSimple size={20} aria-hidden="true" />
              <p className="rd-dropzone__title">Drop the document here</p>
              <p className="rd-dropzone__copy">
                Word documents, PDFs with a text layer, or plain text. The
                document stays where it is; Obiter works on a copy.
              </p>
              <Button
                variant="primary"
                loading={uploading}
                disabled={busy}
                onClick={() => fileRef.current?.click()}
              >
                Choose file
              </Button>
              <input
                ref={fileRef}
                type="file"
                aria-label="Upload a document to redact"
                accept={ACCEPTED_TYPES}
                className="ob-sr"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) submitUpload(file)
                  event.target.value = ''
                }}
              />
              <p className="rd-dropzone__hint">
                Up to 25 MB · one document at a time
              </p>
            </div>
            {uploadError ? (
              <p className="rd-inline-error" role="alert">
                The document was not uploaded, so no run was started.{' '}
                {uploadError}
              </p>
            ) : null}

            {pasting ? (
              <div className="rd-paste">
                <Input
                  label="Source filename"
                  value={filename}
                  onChange={(event) => setFilename(event.target.value)}
                  placeholder="submission.txt"
                />
                <label className="rd-paste__field">
                  <span className="ob-field__label">Document text</span>
                  <textarea
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    rows={6}
                    placeholder="Paste the text to redact…"
                    className="rd-textarea"
                  />
                </label>
                {createError ? (
                  <p className="rd-inline-error" role="alert">
                    The run was not created. {createError}
                  </p>
                ) : null}
                <div className="rd-inline-actions">
                  <Button
                    variant="primary"
                    loading={creating}
                    disabled={busy || !filename.trim() || !text}
                    onClick={submitPaste}
                    iconStart={<Plus size={16} aria-hidden="true" />}
                  >
                    Start run from text
                  </Button>
                  <Button variant="ghost" onClick={() => setPasting(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="rd-inline-actions">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPasting(true)}
                  iconStart={<FileText size={14} aria-hidden="true" />}
                >
                  Paste text instead
                </Button>
                <span className="rd-card__sub">
                  For a short extract; formatting is not carried across.
                </span>
              </div>
            )}

            <div className="rd-card__block">
              <p className="rd-card__title">What Obiter looks for</p>
              <ul className="rd-chip-list" aria-label="Detected categories">
                {detectedThings.map((category) => (
                  <li key={category} className="rd-chip">
                    {categoryLabel[category]}
                  </li>
                ))}
              </ul>
              <p className="rd-card__note">
                {DETECTION_COVERAGE_CAVEAT} Scanned PDFs without a text layer
                cannot be redacted reliably, and Obiter tells you before a run
                starts.
              </p>
            </div>
          </div>
          <p className="rd-card__foot">The original is never changed.</p>
        </section>

        <div className="rd-runs-view__side">
          <section className="rd-card" aria-label="Recent runs">
            <div className="rd-card__head">
              <h4 className="rd-card__title">Recent runs</h4>
            </div>
            {runsLoading ? (
              <div className="rd-card__body">
                <Skeleton className="rd-skeleton" />
                <Skeleton className="rd-skeleton" />
              </div>
            ) : runsError ? (
              <div className="rd-card__body">
                <EmptyState
                  title="Redaction runs are unavailable"
                  titleAs="p"
                  body={runsError}
                  action={
                    onRetryRuns ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={onRetryRuns}
                      >
                        Try again
                      </Button>
                    ) : undefined
                  }
                />
              </div>
            ) : runs.length === 0 ? (
              <div className="rd-card__body">
                <EmptyState
                  title="No redaction runs yet"
                  titleAs="p"
                  body="Redact finds the personal details in a document and asks you to decide on each one before it writes a redacted copy. Upload a document here, or open one in a matter and redact it there."
                  icon={<FileText size={24} aria-hidden="true" />}
                  action={
                    <Button
                      variant="primary"
                      size="sm"
                      loading={uploading}
                      disabled={busy}
                      onClick={() => fileRef.current?.click()}
                    >
                      Choose a document
                    </Button>
                  }
                />
              </div>
            ) : (
              <ul className="rd-run-list">
                {runs.map((run) => (
                  <RunRow
                    key={run.id}
                    run={run}
                    canManage={canManage}
                    onDeleteRun={onDeleteRun}
                    onOpenRun={onOpenRun}
                  />
                ))}
              </ul>
            )}
          </section>

          <section className="rd-card" aria-label="Before you start">
            <div className="rd-card__head">
              <h4 className="rd-card__title">Before you start</h4>
            </div>
            <dl className="rd-card__body rd-details-list">
              <div>
                <dt>Original</dt>
                <dd>Never overwritten.</dd>
              </div>
              <div>
                <dt>Decisions</dt>
                <dd>Each one is recorded with the reviewer and the time.</dd>
              </div>
              <div>
                <dt>Output</dt>
                <dd>Redacted PDF or pseudonymised Word.</dd>
              </div>
              <div>
                <dt>Schedule</dt>
                <dd>
                  A separate, access-controlled file. It lists each decision,
                  not the words removed.
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </section>
  )
}
