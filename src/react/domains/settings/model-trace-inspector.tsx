import { useState } from 'react'
import { DownloadSimple, ShieldCheck } from '../../icons'
import { Badge, type BadgeTone } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { EmptyState } from '../../primitives/empty-state'
import { cn } from '../../lib/cn'
import { formatDateTime } from './format'
import { ErrorNotice } from './settings-fields'
import type {
  ModelCallTrace,
  ModelTraceDataClass,
  ModelTraceOutcome,
  ModelTraceRouteOwner,
  ModuleId,
} from './types'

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

const DATA_CLASS_LABELS = {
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
} satisfies Record<ModuleId, string>

export type CertificateOutcome =
  | { state: 'idle' }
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

export interface ModelTraceInspectorProps {
  traces: readonly ModelCallTrace[]
  matterId?: string
  emptyTitle?: string
  emptyBody?: string
  compact?: boolean
  className?: string
  onExportCertificate?: () =>
    | Promise<
        | { signed: true; keyId: string; traceCount: number }
        | { signed: false; traceCount: number }
      >
    | { signed: true; keyId: string; traceCount: number }
    | { signed: false; traceCount: number }
}

export function ModelTraceInspector({
  traces,
  matterId,
  emptyTitle = 'No model calls recorded yet',
  emptyBody = 'AI model calls across Agent, Redact and Verify will appear here with content-free cryptographic hashes and egress metadata.',
  compact = false,
  className,
  onExportCertificate,
}: ModelTraceInspectorProps) {
  return (
    <div className={cn('ob-settings-stack', className)}>
      {matterId ? (
        <ExportCertificateBar onExportCertificate={onExportCertificate} />
      ) : null}

      {traces.length === 0 ? (
        <EmptyState title={emptyTitle} body={emptyBody} />
      ) : (
        <ol className="ob-trace-list">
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
  trace: ModelCallTrace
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
    <li
      className={cn(
        'ob-trace-list__row',
        compact && 'ob-trace-list__row--compact',
      )}
    >
      <div className="ob-settings-spread">
        <div className="ob-settings-inline">
          <Badge tone="neutral">{moduleLabel}</Badge>
          <span className="ob-settings-trace-title">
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
        <time
          dateTime={trace.createdAt}
          className="ob-settings-caption ob-settings-nowrap"
        >
          {formatDateTime(trace.createdAt)}
        </time>
      </div>

      <div className="ob-settings-meta-row">
        <span className="ob-settings-mono ob-settings-item">
          {trace.provider}/{trace.model}
        </span>
        <span aria-hidden>·</span>
        <span>
          {DATA_CLASS_LABELS[trace.inputDataClass]} →{' '}
          {DATA_CLASS_LABELS[trace.outputDataClass]}
        </span>
        <span aria-hidden>·</span>
        <span>
          {trace.inputTokens.toLocaleString()} in /{' '}
          {trace.outputTokens.toLocaleString()} out
          {cacheHitLabel ? ` (${cacheHitLabel})` : ''}
        </span>
        <span aria-hidden>·</span>
        <span>{trace.latencyMs} ms</span>
        <span aria-hidden>·</span>
        <span>{formatCostMicros(trace.costMicros)}</span>
        {trace.refusalCode ? (
          <>
            <span aria-hidden>·</span>
            <span className="ob-settings-warning">
              Refusal: {trace.refusalCode}
            </span>
          </>
        ) : null}
        {trace.errorCode ? (
          <>
            <span aria-hidden>·</span>
            <span className="ob-settings-danger">Error: {trace.errorCode}</span>
          </>
        ) : null}
      </div>

      <div className="ob-settings-meta-row">
        <span className="ob-settings-subtle">Hashes</span>
        <code
          title={`Prompt SHA-256: ${trace.promptSha256}`}
          className="ob-trace-hash"
        >
          {truncateSha256(trace.promptSha256)}
        </code>
        <span aria-hidden className="ob-settings-subtle">
          →
        </span>
        {trace.outputSha256 ? (
          <code
            title={`Output SHA-256: ${trace.outputSha256}`}
            className="ob-trace-hash"
          >
            {truncateSha256(trace.outputSha256)}
          </code>
        ) : (
          <span className="ob-settings-subtle">none</span>
        )}
        {trace.evidenceIds.length > 0 ? (
          <span className="ob-settings-subtle">
            {trace.evidenceIds.length}{' '}
            {trace.evidenceIds.length === 1 ? 'authority' : 'authorities'}
          </span>
        ) : null}
        {trace.pseudonymMapId ? (
          <>
            <span aria-hidden className="ob-settings-subtle">
              ·
            </span>
            <span className="ob-settings-subtle">Token map</span>
            <code
              title={`Pseudonym token map ID: ${trace.pseudonymMapId}`}
              className="ob-trace-hash"
            >
              {trace.pseudonymMapId}
            </code>
          </>
        ) : null}
      </div>
    </li>
  )
}

export function ExportCertificateBar({
  onExportCertificate,
}: {
  onExportCertificate?: ModelTraceInspectorProps['onExportCertificate']
}) {
  const [loading, setLoading] = useState(false)
  const [outcome, setOutcome] = useState<CertificateOutcome>({ state: 'idle' })

  async function handleExport() {
    setLoading(true)
    setOutcome({ state: 'idle' })
    try {
      const result = await onExportCertificate?.()
      if (!result) {
        setOutcome({
          state: 'error',
          message:
            'AI provenance certificate export is not available on this server yet.',
        })
        return
      }
      setOutcome(
        result.signed
          ? {
              state: 'signed',
              keyId: result.keyId,
              traceCount: result.traceCount,
            }
          : { state: 'unsigned', traceCount: result.traceCount },
      )
    } catch {
      setOutcome({
        state: 'error',
        message: 'Could not export the AI provenance certificate.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ob-settings-stack ob-settings-stack--tight">
      <div className="ob-settings-panel ob-settings-spread">
        <div className="ob-settings-inline">
          <ShieldCheck
            size={16}
            aria-hidden
            className="ob-settings-brand-icon"
          />
          <div className="ob-settings-stack ob-settings-stack--tight">
            <p className="ob-settings-item">
              AI provenance &amp; verification certificate
            </p>
            <p className="ob-settings-caption">
              One-click summary of every model call, data class,
              pseudonymisation status and verification result for this matter.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={loading}
          onClick={() => void handleExport()}
          iconStart={<DownloadSimple size={14} aria-hidden />}
        >
          Export certificate
        </Button>
      </div>

      {outcome.state === 'signed' ? (
        <p role="status" className="ob-settings-caption">
          Exported Ed25519-signed certificate covering {outcome.traceCount}{' '}
          {outcome.traceCount === 1 ? 'model call' : 'model calls'} (key{' '}
          <code className="ob-settings-mono">{outcome.keyId}</code>).
        </p>
      ) : outcome.state === 'unsigned' ? (
        <p role="status" className="ob-settings-caption">
          Exported unsigned certificate covering {outcome.traceCount}{' '}
          {outcome.traceCount === 1 ? 'model call' : 'model calls'} (signing key
          is not configured on this server).
        </p>
      ) : outcome.state === 'error' ? (
        <ErrorNotice message={outcome.message} />
      ) : null}
    </div>
  )
}
