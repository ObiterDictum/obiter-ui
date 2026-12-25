import { useId, type ReactNode } from 'react'
import { FileText, Folders, X } from '../../icons'
import { Badge } from '../../primitives/badge'
import { Skeleton } from '../../primitives/skeleton'
import { agentRunStatusLabel, agentRunStatusTone } from './agent-timeline'
import type { AgentRun } from './types'

function Chip({
  icon,
  label,
  onRemove,
}: {
  icon: ReactNode
  label: string
  onRemove?: () => void
}) {
  return (
    <span className="ob-agent-chip">
      {icon}
      <span className="ob-agent-chip__label">{label}</span>
      {onRemove ? (
        <button
          type="button"
          aria-label={`Remove ${label}`}
          onClick={onRemove}
          className="ob-agent-chip__remove"
        >
          <X size={10} aria-hidden="true" />
        </button>
      ) : null}
    </span>
  )
}

export function MatterChip({ matterName }: { matterName: string }) {
  return (
    <Chip icon={<Folders size={12} aria-hidden="true" />} label={matterName} />
  )
}

export function DocumentChip({
  documentName,
  onRemove,
}: {
  documentName: string
  onRemove?: () => void
}) {
  return (
    <Chip
      icon={<FileText size={12} aria-hidden="true" />}
      label={documentName}
      onRemove={onRemove}
    />
  )
}

export interface MatterTextNoteProps {
  documentAttached: boolean
  lawOnly?: boolean
  modelConfigured?: boolean
  providerLabel?: string
  matterTextToModel?: boolean
  localOllama?: boolean
  className?: string
}

export function MatterTextNote({
  documentAttached,
  lawOnly = false,
  modelConfigured = true,
  providerLabel,
  matterTextToModel = false,
  localOllama = false,
  className,
}: MatterTextNoteProps) {
  if (!modelConfigured)
    return (
      <p
        className={
          className
            ? `ob-agent-privacy-note ${className}`
            : 'ob-agent-privacy-note'
        }
      >
        No agent model is set for this organisation. An owner or admin can set
        one in Settings.
      </p>
    )
  if (lawOnly || !providerLabel) return null
  if (localOllama)
    return (
      <p
        className={
          className
            ? `ob-agent-privacy-note ${className}`
            : 'ob-agent-privacy-note'
        }
      >
        Zero egress · Local Ollama: matter text stays on your machine or private
        network.
      </p>
    )
  const text = matterTextToModel
    ? `Your question and the documents it reads go to ${providerLabel}.`
    : documentAttached
      ? 'Matter documents are not sent to the model provider. Ask about the law, or an owner can allow it in Settings.'
      : `Your question goes to ${providerLabel}. Matter documents are not sent.`
  return (
    <p
      className={
        className
          ? `ob-agent-privacy-note ${className}`
          : 'ob-agent-privacy-note'
      }
    >
      {text}
    </p>
  )
}

export interface RunsListProps {
  runs: readonly AgentRun[]
  loading?: boolean
  error?: string | null
  onSelect: (runId: string) => void
  heading?: string
  className?: string
}

export function RunsList({
  runs,
  loading = false,
  error,
  onSelect,
  heading = 'Earlier runs',
  className,
}: RunsListProps) {
  const headingId = useId()
  if (loading)
    return (
      <div className={className}>
        <Skeleton className="ob-agent-runs__skeleton" />
      </div>
    )
  if (error) {
    return (
      <p role="alert" className="ob-agent-runs__error">
        {error}
      </p>
    )
  }
  if (runs.length === 0) return null
  return (
    <div
      role="group"
      aria-labelledby={headingId}
      className={className ? `ob-agent-runs ${className}` : 'ob-agent-runs'}
    >
      <h3 id={headingId} className="ob-agent-runs__heading">
        {heading}
      </h3>
      <ul className="ob-agent-runs__list">
        {runs.map((run) => (
          <li key={run.id}>
            <button
              type="button"
              onClick={() => onSelect(run.id)}
              className="ob-agent-runs__run"
            >
              <span className="ob-agent-runs__goal">{run.goal}</span>
              <span className="ob-agent-runs__meta">
                <Badge tone={agentRunStatusTone(run)}>
                  {agentRunStatusLabel(run)}
                </Badge>
                <time dateTime={run.createdAt} className="ob-agent-runs__time">
                  {new Date(run.createdAt).toLocaleString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </time>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
