import { Button } from './button'
import { cn } from '../lib/cn'

export type WordAddinVerifyStatus = 'verified' | 'uncertain' | 'not_found'

export interface WordAddinVerifyFinding {
  citation: string
  status: WordAddinVerifyStatus
  summary: string
}

export interface WordAddinRedactionSpan {
  label: string
  text: string
  replacement: string
}

export interface WordAddinDocument {
  id: string
  name?: string | null
  logicalKey: string
  currentVersion?: {
    versionNumber: number
    filename?: string
  } | null
}

const VERIFY_STATUS_LABEL = {
  verified: 'Verified',
  uncertain: 'Uncertain — review source',
  not_found: 'Not found in authority corpus',
} as const satisfies Record<WordAddinVerifyStatus, string>

export interface VerifyTabProps {
  matterId?: string
  busy?: boolean
  error?: string | null
  findings?: readonly WordAddinVerifyFinding[]
  hostAvailable?: boolean
  onVerify?: () => void
  onJumpToCitation?: (citation: string) => void
  className?: string
}

export function VerifyTab({
  matterId,
  busy = false,
  error = null,
  findings = [],
  hostAvailable = true,
  onVerify,
  onJumpToCitation,
  className,
}: VerifyTabProps) {
  return (
    <section className={cn('ob-addin-tab', className)} aria-label="Verify">
      <Button
        size="sm"
        variant="primary"
        disabled={busy || !matterId}
        onClick={onVerify}
      >
        {busy ? 'Checking citations…' : 'Verify document citations'}
      </Button>
      {error ? (
        <p role="alert" className="ob-addin-tab__error">
          {error}
        </p>
      ) : null}
      {findings.length === 0 ? (
        <p className="ob-addin-tab__note">
          Run Verify to check citations in the active Word document. Uncertain
          matches are surfaced explicitly.
        </p>
      ) : (
        <ul className="ob-addin-tab__list">
          {findings.map((finding) => (
            <li key={finding.citation} className="ob-addin-tab__item">
              <div className="ob-addin-tab__item-head">
                <span className="ob-addin-tab__item-title">
                  {finding.citation}
                </span>
                <span className="ob-addin-tab__item-meta">
                  {VERIFY_STATUS_LABEL[finding.status]}
                </span>
              </div>
              <p className="ob-addin-tab__item-text">{finding.summary}</p>
              <div>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!hostAvailable}
                  onClick={() => onJumpToCitation?.(finding.citation)}
                >
                  Jump to citation
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export interface RedactTabProps {
  matterId?: string
  busy?: boolean
  error?: string | null
  spans?: readonly WordAddinRedactionSpan[]
  hostAvailable?: boolean
  onDetect?: () => void
  onApplyRedaction?: (span: WordAddinRedactionSpan) => void
  onJumpToSpan?: (span: WordAddinRedactionSpan) => void
  className?: string
}

export function RedactTab({
  matterId,
  busy = false,
  error = null,
  spans = [],
  hostAvailable = true,
  onDetect,
  onApplyRedaction,
  onJumpToSpan,
  className,
}: RedactTabProps) {
  return (
    <section className={cn('ob-addin-tab', className)} aria-label="Redact">
      <Button
        size="sm"
        variant="primary"
        disabled={busy || !matterId}
        onClick={onDetect}
      >
        {busy ? 'Scanning for PII…' : 'Detect sensitive spans'}
      </Button>
      {error ? (
        <p role="alert" className="ob-addin-tab__error">
          {error}
        </p>
      ) : null}
      {spans.length === 0 ? (
        <p className="ob-addin-tab__note">
          Scan the active Word document to review and apply redactions as
          tracked changes.
        </p>
      ) : (
        <ul className="ob-addin-tab__list">
          {spans.map((span) => (
            <li
              key={`${span.label}:${span.text}`}
              className="ob-addin-tab__item"
            >
              <div className="ob-addin-tab__item-head">
                <span className="ob-addin-tab__item-title">{span.label}</span>
                <span className="ob-addin-tab__item-meta">
                  {span.replacement}
                </span>
              </div>
              <p className="ob-addin-tab__item-text">{span.text}</p>
              <div className="ob-addin-tab__item-actions">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!hostAvailable}
                  onClick={() => onApplyRedaction?.(span)}
                >
                  Redact as tracked change
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!hostAvailable}
                  onClick={() => onJumpToSpan?.(span)}
                >
                  Jump to span
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export interface MatterArtefactsTabProps {
  documents?: readonly WordAddinDocument[]
  error?: string | null
  loading?: boolean
  className?: string
}

export function MatterArtefactsTab({
  documents = [],
  error = null,
  loading = false,
  className,
}: MatterArtefactsTabProps) {
  return (
    <section
      className={cn('ob-addin-tab', className)}
      aria-label="Matter artefacts"
    >
      {error ? (
        <p role="alert" className="ob-addin-tab__error">
          {error}
        </p>
      ) : null}
      {loading ? (
        <p role="status" className="ob-addin-tab__note">
          Loading matter documents…
        </p>
      ) : documents.length === 0 ? (
        <p className="ob-addin-tab__note">
          No documents recorded in this matter yet.
        </p>
      ) : (
        <ul className="ob-addin-tab__list">
          {documents.map((doc) => (
            <li key={doc.id} className="ob-addin-tab__row">
              <span className="ob-addin-tab__row-name">
                {doc.name ?? doc.currentVersion?.filename ?? doc.logicalKey}
              </span>
              {doc.currentVersion ? (
                <span className="ob-addin-tab__row-meta">
                  v{doc.currentVersion.versionNumber}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
