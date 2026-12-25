import { Button } from '../../../primitives/button'
import { EmptyState } from '../../../primitives/empty-state'
import { Skeleton } from '../../../primitives/skeleton'
import { Switch } from '../../../primitives/switch'
import { cn } from '../../../lib/cn'
import {
  DownloadSimple,
  FileText,
  Lock,
  ShieldCheck,
  Warning,
} from '../../../icons'

export interface EmbedDocumentSummary {
  id: string
  label: string
  kind: 'pdf' | 'text'
  pageCount: number
  sizeBytes: number
  derivativeCount: number
  hasOriginalAccess: boolean
  latestDerivative?: {
    id: string
    version: number
    mimeType: string
    createdAt: string
  } | null
}

export interface RedactEmbedProps {
  phase?: 'loading' | 'error' | 'ready'
  error?: string | null
  organisationName?: string
  moduleEnabled?: boolean
  documents?: readonly EmbedDocumentSummary[]
  actionError?: string | null
  loadingDocumentId?: string | null
  loadingDerivativeId?: string | null
  onRetry?: () => void
  onOpenDocument?: (documentId: string) => void
  onDownloadDerivative?: (documentId: string, derivativeId: string) => void
  className?: string
}

function formatSize(bytes: number) {
  return bytes < 1024
    ? `${String(bytes)} B`
    : `${String(Math.round(bytes / 1024))} KB`
}

export function RedactEmbed({
  phase = 'ready',
  error = null,
  organisationName = 'Your organisation',
  moduleEnabled = true,
  documents = [],
  actionError = null,
  loadingDocumentId = null,
  loadingDerivativeId = null,
  onRetry,
  onOpenDocument,
  onDownloadDerivative,
  className,
}: RedactEmbedProps) {
  if (phase === 'loading') {
    return (
      <div
        className={cn('rd-embed', className)}
        aria-busy="true"
        aria-live="polite"
      >
        <div className="rd-embed__panel">
          <Skeleton className="rd-embed__skeleton" />
          <Skeleton className="rd-embed__skeleton rd-embed__skeleton--copy" />
          <p className="rd-embed__muted" role="status">
            Checking your access with the host…
          </p>
        </div>
      </div>
    )
  }
  if (phase === 'error') {
    return (
      <div className={cn('rd-embed', className)}>
        <div className="rd-embed__panel" role="alert">
          <div className="rd-embed__icon rd-embed__icon--warning">
            <Warning size={22} aria-hidden="true" />
          </div>
          <h3 className="rd-embed__title">Redact is unavailable</h3>
          <p className="rd-embed__copy">
            {error ?? 'Your access could not be verified with the host.'} No
            document is opened or kept while access cannot be verified.
          </p>
          {onRetry ? (
            <div className="rd-embed__actions">
              <Button variant="primary" onClick={onRetry}>
                Try again
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    )
  }
  if (!moduleEnabled) {
    return (
      <div className={cn('rd-embed', className)}>
        <div className="rd-embed__panel">
          <div className="rd-embed__icon">
            <Lock size={22} aria-hidden="true" />
          </div>
          <h3 className="rd-embed__title">
            Redact is turned off for {organisationName}
          </h3>
          <p className="rd-embed__copy">
            An organisation administrator can enable Redact for everyone in your
            organisation. Enabling Redact does not give anyone access to
            documents they could not already open.
          </p>
        </div>
      </div>
    )
  }
  const readable = documents.filter((doc) => doc.hasOriginalAccess)
  const shared = documents.filter((doc) => !doc.hasOriginalAccess)
  return (
    <div className={cn('rd-embed', className)}>
      <div className="rd-embed__panel rd-embed__panel--wide">
        <div className="rd-embed__head">
          <div>
            <p className="rd-embed__eyebrow">{organisationName}</p>
            <h3 className="rd-embed__title">Redact</h3>
          </div>
          <p className="rd-embed__privacy">
            <ShieldCheck size={14} aria-hidden="true" /> Processing happens in
            this browser
          </p>
        </div>
        <p className="rd-embed__copy">
          Choose a document you can open. Nothing is uploaded for checking: the
          document stays on this device unless you choose to save a redacted
          copy to a matter.
        </p>
        {actionError ? (
          <p className="rd-embed__error" role="alert">
            {actionError}
          </p>
        ) : null}
        {documents.length === 0 ? (
          <EmptyState
            title="No documents are available to you"
            titleAs="h4"
            icon={<FileText size={22} aria-hidden="true" />}
            body="Enabling Redact for your organisation does not grant access to every document or original in it. Ask a matter member to share a document or a redacted copy with you."
          />
        ) : null}
        {readable.length > 0 ? (
          <section
            className="rd-embed__section"
            aria-label="Documents you can open"
          >
            <h4>Documents you can open</h4>
            <ul className="rd-embed__list">
              {readable.map((doc) => (
                <li key={doc.id} className="rd-embed__row">
                  <div className="rd-embed__row-main">
                    <p className="rd-embed__row-title">{doc.label}</p>
                    <p className="rd-embed__row-meta">
                      {doc.kind === 'pdf' ? 'PDF' : 'Plain text'} ·{' '}
                      {doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'} ·{' '}
                      {formatSize(doc.sizeBytes)}
                      {doc.derivativeCount > 0
                        ? ` · ${String(doc.derivativeCount)} redacted ${doc.derivativeCount === 1 ? 'copy' : 'copies'} saved`
                        : ''}
                    </p>
                  </div>
                  <div className="rd-embed__row-actions">
                    {doc.latestDerivative ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        loading={
                          loadingDerivativeId === doc.latestDerivative.id
                        }
                        onClick={() =>
                          onDownloadDerivative?.(
                            doc.id,
                            doc.latestDerivative?.id ?? '',
                          )
                        }
                        iconStart={
                          <DownloadSimple size={14} aria-hidden="true" />
                        }
                      >
                        Redacted copy v{doc.latestDerivative.version}
                      </Button>
                    ) : null}
                    <Button
                      variant="primary"
                      size="sm"
                      loading={loadingDocumentId === doc.id}
                      onClick={() => onOpenDocument?.(doc.id)}
                    >
                      Open for redaction
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {shared.length > 0 ? (
          <section
            className="rd-embed__section"
            aria-label="Redacted copies shared with you"
          >
            <h4>Redacted copies shared with you</h4>
            <p className="rd-embed__copy">
              Only redacted copies are available here. The original document is
              not shown to you.
            </p>
            <ul className="rd-embed__list">
              {shared.map((doc) => (
                <li key={doc.id} className="rd-embed__row">
                  <div className="rd-embed__row-main">
                    <p className="rd-embed__row-title">{doc.label}</p>
                    <p className="rd-embed__row-meta">
                      {doc.latestDerivative
                        ? `Redacted copy v${String(doc.latestDerivative.version)} · ${doc.latestDerivative.mimeType === 'application/pdf' ? 'PDF' : 'Plain text'} · ${doc.latestDerivative.createdAt.slice(0, 10)}`
                        : 'No redacted copy has been shared yet'}
                    </p>
                  </div>
                  <div className="rd-embed__row-actions">
                    {doc.latestDerivative ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        loading={
                          loadingDerivativeId === doc.latestDerivative.id
                        }
                        onClick={() =>
                          onDownloadDerivative?.(
                            doc.id,
                            doc.latestDerivative?.id ?? '',
                          )
                        }
                        iconStart={
                          <DownloadSimple size={14} aria-hidden="true" />
                        }
                      >
                        Download redacted copy
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  )
}

export interface RedactModuleAdminProps {
  organisationName?: string
  moduleEnabled?: boolean
  canManageModule?: boolean
  loading?: boolean
  saving?: boolean
  error?: string | null
  statusMessage?: string
  onToggle?: (enabled: boolean) => void
  onRefresh?: () => void
  className?: string
}

export function RedactModuleAdmin({
  organisationName = 'Your organisation',
  moduleEnabled = true,
  canManageModule = true,
  loading = false,
  saving = false,
  error = null,
  statusMessage,
  onToggle,
  onRefresh,
  className,
}: RedactModuleAdminProps) {
  if (loading) {
    return (
      <div className={cn('rd-embed-admin', className)} aria-busy="true">
        <Skeleton className="rd-embed-admin__skeleton" />
        <Skeleton className="rd-embed-admin__skeleton rd-embed-admin__skeleton--copy" />
      </div>
    )
  }
  if (!canManageModule) {
    return (
      <div className={cn('rd-embed-admin', className)}>
        <p className="rd-embed__muted">
          <Lock size={13} aria-hidden="true" /> Only organisation administrators
          can change the Redact module.
        </p>
      </div>
    )
  }
  return (
    <section
      className={cn('rd-embed-admin', className)}
      aria-label="Redact module settings"
    >
      <div className="rd-embed-admin__head">
        <div>
          <h4 className="rd-embed-admin__title">Redact module</h4>
          <p className="rd-embed__muted">{organisationName}</p>
        </div>
        <Switch
          label={`Redact module for ${organisationName}`}
          checked={moduleEnabled}
          disabled={saving}
          onCheckedChange={(checked) => onToggle?.(checked)}
        >
          {moduleEnabled ? 'Enabled' : 'Disabled'}
        </Switch>
      </div>
      <p className="rd-embed__copy">
        When enabled, organisation members can use Redact. Enabling it does not
        grant access to documents or originals they could not already open.
      </p>
      {error ? (
        <p className="rd-embed__error" role="alert">
          {error}
        </p>
      ) : null}
      <p className="rd-embed-admin__status" role="status">
        <ShieldCheck size={13} aria-hidden="true" />
        {statusMessage ??
          (saving
            ? 'Saving the organisation setting…'
            : moduleEnabled
              ? 'Available to members of this organisation'
              : 'Hidden from members of this organisation')}
      </p>
      {onRefresh ? (
        <Button variant="ghost" size="sm" disabled={saving} onClick={onRefresh}>
          Refresh access
        </Button>
      ) : null}
    </section>
  )
}
