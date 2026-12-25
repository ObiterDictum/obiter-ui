import { useState } from 'react'
import type { BadgeTone } from '../primitives/badge'
import { Badge } from '../primitives/badge'
import { Button } from '../primitives/button'
import { EmptyState } from '../primitives/empty-state'
import { Notice } from '../primitives/notice'
import { DownloadSimple, ShieldCheck } from '../icons'
import { cn } from '../lib/cn'
import { formatDateTime } from './format'

export type ModelTraceModule =
  | 'matters'
  | 'word_addin'
  | 'inbox'
  | 'legislation'
  | 'case_law'
  | 'authority_map'
  | 'verify'
  | 'redact'
  | 'agent'
  | 'playbooks'
  | 'tabular_review'

export type ModelTraceRouteOwner =
  'managed_eu' | 'org_byok' | 'user_byok' | 'local_ollama'

export type ModelTraceOutcome =
  'ok' | 'refused' | 'error' | 'timeout' | 'cancelled'

export type ModelTraceDataClass =
  'legislation' | 'licensed_case_law' | 'matter_private' | 'external_untrusted'

export const ROUTE_OWNER_META = {
  managed_eu: { label: 'Managed EU', tone: 'brand' },
  org_byok: { label: 'Org BYOK', tone: 'info' },
  user_byok: { label: 'User BYOK', tone: 'neutral' },
  local_ollama: { label: 'Local Ollama', tone: 'success' },
} satisfies Record<ModelTraceRouteOwner, { label: string; tone: BadgeTone }>

export const TRACE_OUTCOME_META = {
  ok: { label: 'OK', tone: 'success' },
  refused: { label: 'Refused', tone: 'warning' },
  error: { label: 'Error', tone: 'danger' },
  timeout: { label: 'Timeout', tone: 'warning' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
} satisfies Record<ModelTraceOutcome, { label: string; tone: BadgeTone }>

export const MODEL_TRACE_DATA_CLASS_LABELS = {
  legislation: 'Legislation',
  licensed_case_law: 'Licensed case law',
  matter_private: 'Matter private',
  external_untrusted: 'External untrusted',
} satisfies Record<ModelTraceDataClass, string>

export const MODULE_LABELS = {
  matters: 'Matters',
  word_addin: 'Word add-in',
  inbox: 'Inbox',
  legislation: 'Legislation',
  case_law: 'Case law',
  authority_map: 'Authority map',
  verify: 'Verify',
  redact: 'Redact',
  agent: 'Agent',
  playbooks: 'Playbooks',
  tabular_review: 'Tabular review',
} satisfies Record<ModelTraceModule, string>

export interface ModelTraceItem {
  id: string
  moduleId: ModelTraceModule
  operation: string
  routeOwner: ModelTraceRouteOwner
  outcome: ModelTraceOutcome
  provider: string
  model: string
  inputDataClass: ModelTraceDataClass
  outputDataClass: ModelTraceDataClass
  inputTokens: number
  outputTokens: number
  cachedTokens: number
  latencyMs: number
  costMicros: number
  pseudonymised: boolean
  fallbackUsed: boolean
  verificationPassed?: boolean | null
  refusalCode?: string | null
  errorCode?: string | null
  promptSha256: string
  outputSha256?: string | null
  evidenceIds: readonly string[]
  pseudonymMapId?: string | null
  createdAt: string
}

export type CertificateExportOutcome =
  | { state: 'signed'; keyId: string; traceCount: number }
  | { state: 'unsigned'; traceCount: number }
  | { state: 'error'; message: string }

function truncateSha256(hash: string): string {
  return hash.slice(0, 8)
}

function formatCostMicros(costMicros: number): string {
  if (costMicros === 0) return '$0.00'
  const dollars = costMicros / 1_000_000
  if (dollars < 0.01) return `$${dollars.toFixed(4)}`
  return `$${dollars.toFixed(2)}`
}

function formatCacheHitPercent(
  inputTokens: number,
  cachedTokens: number,
): string | null {
  if (cachedTokens <= 0 || inputTokens <= 0) return null
  const ratio = Math.min(100, Math.round((cachedTokens / inputTokens) * 100))
  return `${ratio}% cached`
}

export interface ExportCertificateBarProps {
  onExport: () => Promise<CertificateExportOutcome>
  title?: string
  description?: string
  className?: string
}

export function ExportCertificateBar({
  onExport,
  title = 'AI provenance & verification certificate',
  description = 'One-click summary of every model call, data class, pseudonymisation status and verification result for this matter.',
  className,
}: ExportCertificateBarProps) {
  const [loading, setLoading] = useState(false)
  const [outcome, setOutcome] = useState<CertificateExportOutcome | null>(null)

  async function handleExport() {
    if (loading) return
    setLoading(true)
    setOutcome(null)
    try {
      setOutcome(await onExport())
    } catch (cause) {
      setOutcome({
        state: 'error',
        message:
          cause instanceof Error
            ? cause.message
            : 'Could not export the AI provenance certificate.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={cn('ob-tables-stack', className)}>
      <div className="ob-tables-certificate">
        <div className="ob-tables-certificate__copy">
          <ShieldCheck
            size={16}
            aria-hidden="true"
            className="ob-tables-certificate__icon"
          />
          <div>
            <p className="ob-tables-certificate__title">{title}</p>
            <p className="ob-tables-certificate__description">{description}</p>
          </div>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={loading}
          onClick={() => void handleExport()}
          iconStart={<DownloadSimple size={14} aria-hidden="true" />}
        >
          Export certificate
        </Button>
      </div>
      {outcome?.state === 'signed' ? (
        <p role="status" className="ob-tables-caption">
          Exported Ed25519-signed certificate covering {outcome.traceCount}{' '}
          {outcome.traceCount === 1 ? 'model call' : 'model calls'} (key{' '}
          <code className="ob-tables-mono">{outcome.keyId}</code>).
        </p>
      ) : null}
      {outcome?.state === 'unsigned' ? (
        <p role="status" className="ob-tables-caption">
          Exported unsigned certificate covering {outcome.traceCount}{' '}
          {outcome.traceCount === 1 ? 'model call' : 'model calls'} (signing key
          is not configured on this server).
        </p>
      ) : null}
      {outcome?.state === 'error' ? (
        <Notice tone="danger">{outcome.message}</Notice>
      ) : null}
    </div>
  )
}

export interface ModelTraceInspectorProps {
  traces: readonly ModelTraceItem[]
  onExportCertificate?: () => Promise<CertificateExportOutcome>
  emptyTitle?: string
  emptyBody?: string
  compact?: boolean
  label?: string
  className?: string
}

export function ModelTraceInspector({
  traces,
  onExportCertificate,
  emptyTitle = 'No model calls recorded yet',
  emptyBody = 'AI model calls across Agent, Redact and Verify will appear here with content-free cryptographic hashes and egress metadata.',
  compact = false,
  label = 'Model call traces',
  className,
}: ModelTraceInspectorProps) {
  return (
    <div className={cn('ob-tables-stack', className)}>
      {onExportCertificate ? (
        <ExportCertificateBar onExport={onExportCertificate} />
      ) : null}
      {traces.length === 0 ? (
        <EmptyState title={emptyTitle} body={emptyBody} />
      ) : (
        <ol aria-label={label} className="ob-model-traces">
          {traces.map((trace) => (
            <ModelTraceRow key={trace.id} trace={trace} compact={compact} />
          ))}
        </ol>
      )}
    </div>
  )
}

function ModelTraceRow({
  trace,
  compact,
}: {
  trace: ModelTraceItem
  compact: boolean
}) {
  const routeMeta = ROUTE_OWNER_META[trace.routeOwner]
  const outcomeMeta = TRACE_OUTCOME_META[trace.outcome]
  const moduleLabel = MODULE_LABELS[trace.moduleId]
  const cacheHitLabel = formatCacheHitPercent(
    trace.inputTokens,
    trace.cachedTokens,
  )
  return (
    <li className={cn('ob-model-trace', compact && 'ob-model-trace--compact')}>
      <div className="ob-model-trace__head">
        <div className="ob-model-trace__badges">
          <Badge tone="neutral">{moduleLabel}</Badge>
          <span className="ob-model-trace__operation">
            {trace.operation.replaceAll('_', ' ')}
          </span>
          <Badge tone={routeMeta.tone}>{routeMeta.label}</Badge>
          <Badge tone={outcomeMeta.tone}>{outcomeMeta.label}</Badge>
          {trace.pseudonymised ? (
            <Badge tone="success">Pseudonymised</Badge>
          ) : null}
          {trace.fallbackUsed ? (
            <Badge tone="warning">Heuristic fallback</Badge>
          ) : null}
          {trace.verificationPassed === true ? (
            <Badge tone="success">Verified</Badge>
          ) : trace.verificationPassed === false ? (
            <Badge tone="danger">Verification failed</Badge>
          ) : null}
        </div>
        <time dateTime={trace.createdAt} className="ob-model-trace__time">
          {formatDateTime(trace.createdAt)}
        </time>
      </div>
      <div className="ob-model-trace__meta">
        <span className="ob-tables-mono">
          {trace.provider}/{trace.model}
        </span>
        <span aria-hidden="true">·</span>
        <span>
          {MODEL_TRACE_DATA_CLASS_LABELS[trace.inputDataClass]} →{' '}
          {MODEL_TRACE_DATA_CLASS_LABELS[trace.outputDataClass]}
        </span>
        <span aria-hidden="true">·</span>
        <span className="ob-tables-tabular">
          {trace.inputTokens.toLocaleString()} in /{' '}
          {trace.outputTokens.toLocaleString()} out
          {cacheHitLabel ? ` (${cacheHitLabel})` : ''}
        </span>
        <span aria-hidden="true">·</span>
        <span className="ob-tables-tabular">{trace.latencyMs} ms</span>
        <span aria-hidden="true">·</span>
        <span className="ob-tables-tabular">
          {formatCostMicros(trace.costMicros)}
        </span>
        {trace.refusalCode ? (
          <>
            <span aria-hidden="true">·</span>
            <span className="ob-tables-warning-text">
              Refusal: {trace.refusalCode}
            </span>
          </>
        ) : null}
        {trace.errorCode ? (
          <>
            <span aria-hidden="true">·</span>
            <span className="ob-tables-error-text">
              Error: {trace.errorCode}
            </span>
          </>
        ) : null}
      </div>
      <div className="ob-model-trace__hashes">
        <span className="ob-tables-subtle">Hashes</span>
        <span className="ob-sr">Prompt SHA-256: </span>
        <code
          title={`Prompt SHA-256: ${trace.promptSha256}`}
          className="ob-model-trace__hash"
        >
          {truncateSha256(trace.promptSha256)}
        </code>
        <span aria-hidden="true" className="ob-tables-subtle">
          →
        </span>
        {trace.outputSha256 ? (
          <>
            <span className="ob-sr">Output SHA-256: </span>
            <code
              title={`Output SHA-256: ${trace.outputSha256}`}
              className="ob-model-trace__hash"
            >
              {truncateSha256(trace.outputSha256)}
            </code>
          </>
        ) : (
          <span className="ob-tables-subtle">none</span>
        )}
        {trace.evidenceIds.length > 0 ? (
          <span className="ob-tables-subtle">
            {trace.evidenceIds.length}{' '}
            {trace.evidenceIds.length === 1 ? 'authority' : 'authorities'}
          </span>
        ) : null}
        {trace.pseudonymMapId ? (
          <>
            <span aria-hidden="true" className="ob-tables-subtle">
              ·
            </span>
            <span className="ob-tables-subtle">Token map</span>
            <code
              title={`Pseudonym token map ID: ${trace.pseudonymMapId}`}
              className="ob-model-trace__hash"
            >
              {trace.pseudonymMapId}
            </code>
          </>
        ) : null}
      </div>
    </li>
  )
}
