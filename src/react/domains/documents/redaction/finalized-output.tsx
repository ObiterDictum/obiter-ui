import { useId, type ReactNode } from 'react'
import { Badge } from '../../../primitives/badge'
import { Button } from '../../../primitives/button'
import { Notice } from '../../../primitives/notice'
import { Skeleton } from '../../../primitives/skeleton'
import { StatusDot } from '../../../primitives/status-dot'
import { cn } from '../../../lib/cn'
import {
  DownloadSimple,
  Eye,
  FileArrowDown,
  FolderOpen,
  Warning,
} from '../../../icons'
import { PdfDocumentPreview, type PdfPreviewStatus } from './pdf-preview'
import { ShareOutput } from './share-output'
import { SaveToMatterDialog, type MatterOption } from './save-to-matter-dialog'
import { formatBytes, formatDateTime } from './span-copy'
import type { ExportSummary } from './types'

const DOCX_MIME =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

const downgradeCopy: Record<string, string> = {
  tracked_change:
    'Part of this document holds redacted text inside a tracked change, which redaction does not cover. Accept or reject the tracked changes and finalise again. Do not serve this file without checking it first.',
  residual_text:
    'Some redacted text could not be removed from the document safely. Do not serve this file without checking it first.',
  burn_failed:
    'The formatted document could not be produced, so a plain-text file was provided instead. Do not serve this file without checking it first.',
}

export function describeFinalisedOutput({
  outputMode = 'redacted',
  mimeType,
  securePdf = true,
}: {
  outputMode?: 'redacted' | 'pseudonymised'
  mimeType: ExportSummary['outputMimeType'] | string
  securePdf?: boolean
}) {
  const format =
    mimeType === DOCX_MIME
      ? 'Word document (.docx)'
      : mimeType === 'application/pdf'
        ? securePdf
          ? 'PDF, image-only pages'
          : 'PDF'
        : 'Plain text (.txt)'
  if (outputMode === 'pseudonymised') {
    const editable = mimeType === DOCX_MIME
    return {
      heading: editable ? 'Pseudonymised editable copy' : 'Pseudonymised copy',
      format: editable ? `${format}, editable` : format,
      contents: editable
        ? 'Detected names and other personal details are replaced with consistent category tokens so the document stays editable. It is not a disclosure-safe copy: the token map that reverses it stays restricted and audited.'
        : 'Detected names and other personal details are replaced with consistent category tokens. A text copy loses the document’s formatting. It is not a disclosure-safe copy: the token map that reverses it stays restricted and audited.',
    }
  }
  if (mimeType === DOCX_MIME)
    return {
      heading: 'Redacted Word document',
      format,
      contents:
        'Accepted text is replaced and the document keeps its formatting. Do not treat a Word copy as disclosure-safe: check every page before serving it.',
    }
  if (mimeType !== 'application/pdf')
    return {
      heading: 'Redacted output',
      format,
      contents:
        'This copy is plain text: the document’s formatting is not in it. Check every page of the source before sharing it, and finalise again if you need a disclosure-safe copy.',
    }
  if (!securePdf)
    return {
      heading: 'Redacted output',
      format: 'PDF, created before image-only output became the default',
      contents:
        'This copy predates the image-only secure PDF, so Obiter cannot state that its text layer is gone. Check every page before sharing it, and finalise again if you need a disclosure-safe copy.',
    }
  return {
    heading: 'Redacted PDF',
    format: 'PDF, image-only pages',
    contents:
      'Every page is an image: selectable text, fonts, comments, annotations, form fields and attachments are not in the file. Visible text, page layout and the redaction bars are kept.',
  }
}

export interface FinalizedOutputProps {
  filename: string
  outputFilename?: string
  outputMimeType: ExportSummary['outputMimeType']
  securePdf?: boolean
  outputMode?: 'redacted' | 'pseudonymised'
  formatLabel?: string
  contents?: string
  counts: {
    accepted: number
    rejected: number
    pseudonymised?: number
    pending?: number
  }
  totalItems: number
  reviewedItems: number
  lastUpdated?: string
  matterName?: string | null
  sizeBytes?: number | null
  pageCount?: number | null
  previewStatus?: PdfPreviewStatus
  renderPreviewPage?: (pageIndex: number, pageCount: number) => ReactNode
  outputText?: string | null
  savedVersion?: number | null
  downgrade?: { from: 'docx' | 'pdf'; reason: string } | null
  outputError?: string | null
  loadingOutput?: boolean
  onRetryOutput?: () => void
  onDownload?: () => void
  onShare?: () => Promise<string | void> | string | void
  shareReady?: boolean
  onPrint?: () => void
  onBackToReview?: () => void
  matters?: readonly MatterOption[]
  onSaveToMatter?: (matterId: string) => void | Promise<void>
  savingToMatter?: boolean
  saveError?: string | null
  onOpenDocument?: () => void
  onExportSchedule?: (format: 'pdf' | 'docx' | 'json') => void
  scheduleExporting?: 'pdf' | 'docx' | 'json' | null
  scheduleError?: string | null
  headingLevel?: 2 | 3 | 4
  className?: string
}

export function FinalizedOutput({
  filename,
  outputFilename = 'document-redacted.pdf',
  outputMimeType,
  securePdf = true,
  outputMode = 'redacted',
  formatLabel,
  contents,
  counts,
  totalItems,
  reviewedItems,
  lastUpdated = new Date().toISOString(),
  matterName = null,
  sizeBytes = null,
  pageCount = null,
  previewStatus,
  renderPreviewPage,
  outputText = null,
  savedVersion = null,
  downgrade = null,
  outputError = null,
  loadingOutput = false,
  onRetryOutput,
  onDownload,
  onShare,
  shareReady = true,
  onPrint,
  onBackToReview,
  matters = [],
  onSaveToMatter,
  savingToMatter = false,
  saveError = null,
  onOpenDocument,
  onExportSchedule,
  scheduleExporting = null,
  scheduleError = null,
  headingLevel = 3,
  className,
}: FinalizedOutputProps) {
  const baseId = useId()
  const headingId = `${baseId}-heading`
  const copyHeadingId = `${baseId}-copy`
  const scheduleHeadingId = `${baseId}-schedule`
  const Heading = (
    headingLevel === 2 ? 'h2' : headingLevel === 4 ? 'h4' : 'h3'
  ) as 'h2' | 'h3' | 'h4'
  const copy = describeFinalisedOutput({
    outputMode,
    mimeType: outputMimeType,
    securePdf,
  })
  const isPdf = outputMimeType === 'application/pdf'
  const isDocx = outputMimeType === DOCX_MIME
  const format = formatLabel ?? copy.format
  const summary = contents ?? copy.contents
  const status: PdfPreviewStatus = previewStatus ?? {
    kind: 'ready',
    pageCount: pageCount ?? 1,
  }
  const previewReady = isPdf && status.kind === 'ready'
  const downloadReady = !outputError && (isPdf ? previewReady : true)
  const saved = savedVersion !== null
  const returned = saved && savedVersion !== null
  const print = () => {
    if (onPrint) onPrint()
    else if (typeof window !== 'undefined') window.print()
  }
  const pages = status.kind === 'ready' ? status.pageCount : (pageCount ?? 1)

  return (
    <article
      className={cn('rd-finalized', className)}
      aria-labelledby={headingId}
      data-print-copy
    >
      <header className="rd-finalized__head">
        <div>
          <Heading id={headingId} className="rd-finalized__title">
            Redaction finalised
          </Heading>
          <p className="rd-finalized__description">
            {filename} is redacted. The disclosure copy and the schedule are
            separate files, for different audiences.
          </p>
        </div>
        <div className="rd-finalized__head-actions">
          {onBackToReview ? (
            <Button variant="ghost" size="sm" onClick={onBackToReview}>
              Back to review
            </Button>
          ) : null}
          {returned ? (
            <>
              <Badge tone="success">Saved to the matter</Badge>
              {onOpenDocument ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onOpenDocument}
                  iconStart={<FolderOpen size={14} aria-hidden="true" />}
                >
                  Open document
                </Button>
              ) : null}
            </>
          ) : null}
        </div>
      </header>

      {downgrade ? (
        <Notice
          tone="warning"
          title={
            downgrade.from === 'docx'
              ? 'Word document unavailable — text file provided instead'
              : 'PDF unavailable — text file provided instead'
          }
          icon={<Warning size={16} aria-hidden="true" />}
        >
          <p>{downgradeCopy[downgrade.reason] ?? downgradeCopy.burn_failed}</p>
        </Notice>
      ) : null}

      <section
        className="rd-finalized__section"
        aria-labelledby={copyHeadingId}
      >
        <div className="rd-finalized__section-head">
          <Heading
            id="rd-finalized-copy"
            className="rd-finalized__section-title"
          >
            Disclosure copy
          </Heading>
          <span className="rd-finalized__section-meta">{copy.heading}</span>
        </div>
        <div className="rd-card">
          <div className="rd-card__body rd-finalized__copy">
            <div className="rd-finalized__facts">
              <dl className="rd-details-list">
                <div>
                  <dt>File</dt>
                  <dd>{outputFilename}</dd>
                </div>
                <div>
                  <dt>Format</dt>
                  <dd>{format}</dd>
                </div>
                <div>
                  <dt>Contents</dt>
                  <dd>{summary}</dd>
                </div>
              </dl>
              <dl className="rd-details-list">
                <div>
                  <dt>Items decided</dt>
                  <dd>
                    {reviewedItems} of {totalItems}
                  </dd>
                </div>
                <div>
                  <dt>Counts</dt>
                  <dd>
                    {counts.accepted} redacted · {counts.rejected} kept visible
                    {counts.pseudonymised
                      ? ` · ${counts.pseudonymised} pseudonymised`
                      : ''}
                  </dd>
                </div>
                <div>
                  <dt>Size</dt>
                  <dd>{sizeBytes == null ? '—' : formatBytes(sizeBytes)}</dd>
                </div>
                <div>
                  <dt>Last updated</dt>
                  <dd>{formatDateTime(lastUpdated)}</dd>
                </div>
                <div>
                  <dt>Matter</dt>
                  <dd>
                    {matterName ??
                      (returned
                        ? 'Saved to a matter'
                        : 'Not filed in a matter')}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rd-finalized__actions">
              <Button
                variant="primary"
                size="sm"
                disabled={!downloadReady || !onDownload}
                onClick={onDownload}
                iconStart={<DownloadSimple size={14} aria-hidden="true" />}
              >
                Download {isPdf ? 'PDF' : isDocx ? 'Word copy' : 'text copy'}
              </Button>
              <ShareOutput
                filename={outputFilename}
                ready={downloadReady && shareReady}
                onShare={onShare}
              />
              <Button
                variant="secondary"
                size="sm"
                disabled={!downloadReady}
                onClick={print}
                iconStart={<FileArrowDown size={14} aria-hidden="true" />}
              >
                {isPdf ? 'Print PDF' : 'Print copy'}
              </Button>
              {onSaveToMatter && matters.length > 0 && !saved ? (
                <SaveToMatterDialog
                  matters={matters}
                  onSave={onSaveToMatter}
                  savedVersion={savedVersion}
                  saving={savingToMatter}
                  error={saveError}
                  onOpenDocument={onOpenDocument}
                />
              ) : null}
              {isPdf ? (
                <StatusDot tone={previewReady ? 'success' : 'neutral'}>
                  {status.kind === 'loading'
                    ? 'Preview loading'
                    : pages === 1
                      ? 'Preview ready · 1 page'
                      : `Preview ready · ${String(pages)} pages`}
                </StatusDot>
              ) : null}
            </div>
            <p className="rd-finalized__note" role="status">
              {isPdf
                ? 'Check every page of the preview before you download, print or share this copy.'
                : 'There is no in-app preview for this format. Open the downloaded file and check every page before you share it.'}
            </p>

            {returned ? (
              <p className="rd-finalized__saved" role="status">
                Saved as version {savedVersion} of the document in the matter;
                the original version is unchanged.
              </p>
            ) : null}

            <div className="rd-finalized__preview">
              {loadingOutput ? (
                <Skeleton className="rd-pdf-preview__skeleton" />
              ) : outputError ? (
                <div className="rd-warning-note" role="alert">
                  <Warning size={18} aria-hidden="true" />
                  <p>
                    The copy could not be loaded, so it cannot be downloaded or
                    previewed. {outputError}
                  </p>
                  {onRetryOutput ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={onRetryOutput}
                    >
                      Try again
                    </Button>
                  ) : null}
                </div>
              ) : isPdf ? (
                <div className="rd-finalized__preview-pane">
                  <p className="rd-finalized__preview-label">
                    <Eye size={14} aria-hidden="true" />
                    Preview of the disclosure copy
                  </p>
                  {status.kind === 'error' ? (
                    <p className="rd-inline-error" role="alert">
                      {status.message}
                    </p>
                  ) : (
                    <PdfDocumentPreview
                      status={status}
                      pageCount={pages}
                      renderPage={renderPreviewPage}
                    />
                  )}
                </div>
              ) : isDocx ? (
                <p className="rd-finalized__docx-note">
                  The redacted document keeps its formatting. Download it and
                  open it in Word.
                </p>
              ) : (
                <div className="rd-finalized__text">
                  <pre className="rd-exported-text">{outputText ?? ''}</pre>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        className="rd-finalized__section"
        aria-labelledby={scheduleHeadingId}
      >
        <div className="rd-finalized__section-head">
          <Heading
            id={scheduleHeadingId}
            className="rd-finalized__section-title"
          >
            Redaction schedule
          </Heading>
          <span className="rd-finalized__section-meta">
            Separate file · access-controlled
          </span>
        </div>
        <div className="rd-card">
          <div className="rd-card__body rd-finalized__schedule">
            <Notice
              tone="warning"
              icon={<Warning size={16} aria-hidden="true" />}
            >
              <p>
                <strong>
                  The schedule lists decisions, not the words removed.
                </strong>{' '}
                Each row names the category, the decision, the reviewer and the
                time, without reproducing the text. Keep it inside the matter;
                it is never part of the disclosure copy.
              </p>
            </Notice>
            <div className="rd-finalized__facts rd-finalized__facts--schedule">
              <dl className="rd-details-list">
                <div>
                  <dt>File</dt>
                  <dd>redaction-schedule.pdf</dd>
                </div>
                <div>
                  <dt>Decisions</dt>
                  <dd>{reviewedItems} recorded</dd>
                </div>
              </dl>
              <dl className="rd-details-list">
                <div>
                  <dt>Contents</dt>
                  <dd>
                    Each decided item with its category, the decision, the
                    reviewer and the time, plus the audit log for this run.
                  </dd>
                </div>
                <div>
                  <dt>Access</dt>
                  <dd>
                    People with access to this run. Opening the export is
                    recorded in the audit log.
                  </dd>
                </div>
              </dl>
            </div>
            <div className="rd-finalized__actions">
              {onExportSchedule ? (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={scheduleExporting === 'pdf'}
                    disabled={scheduleExporting !== null}
                    onClick={() => onExportSchedule('pdf')}
                    iconStart={<DownloadSimple size={14} aria-hidden="true" />}
                  >
                    Export PDF
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={scheduleExporting === 'docx'}
                    disabled={scheduleExporting !== null}
                    onClick={() => onExportSchedule('docx')}
                    iconStart={<DownloadSimple size={14} aria-hidden="true" />}
                  >
                    Export Word
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={scheduleExporting === 'json'}
                    disabled={scheduleExporting !== null}
                    onClick={() => onExportSchedule('json')}
                    iconStart={<DownloadSimple size={14} aria-hidden="true" />}
                  >
                    Export shareable JSON
                  </Button>
                </>
              ) : null}
              <span className="rd-finalized__note">
                Generated from the audit record.
              </span>
            </div>
            <p className="rd-finalized__note">
              The shareable JSON holds the counts, categories, decisions,
              reviewers and the output’s SHA-256 — never the words removed or
              the source filename — so it can be given to the other side.
            </p>
            {scheduleError ? (
              <p className="rd-inline-error" role="alert">
                The schedule was not exported. {scheduleError}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <p className="rd-finalized__footnote">
        The original document and the audit trail are unchanged. The redacted
        copy becomes a version of a matter document only when it is saved to the
        matter.
      </p>
    </article>
  )
}
