import { Skeleton } from '../../../primitives/skeleton'
import { cn } from '../../../lib/cn'
import type { IntegrationStatus } from '../types'

const LABELS = {
  connected: 'Connected',
  available: 'Available',
  planned: 'Planned',
  checking: 'Checking',
} as const satisfies Record<IntegrationStatus, string>

const TONES = {
  connected: 'is-connected',
  available: 'is-available',
  planned: 'is-planned',
  checking: 'is-planned',
} as const satisfies Record<IntegrationStatus, string>

export function IntegrationStatusBadge({
  status,
}: {
  status: IntegrationStatus
}) {
  if (status === 'checking') {
    return <Skeleton className="ob-integration-skeleton" />
  }
  return (
    <span className={cn('ob-integration-status-badge', TONES[status])}>
      <span aria-hidden className="ob-integration-status-badge__dot" />
      {LABELS[status]}
    </span>
  )
}

export function IntegrationStatusChip({
  status,
  className,
}: {
  status: IntegrationStatus
  className?: string
}) {
  if (status === 'checking') {
    return (
      <Skeleton className="ob-integration-skeleton ob-integration-skeleton--sm" />
    )
  }
  return (
    <span
      className={cn('ob-integration-status-chip', TONES[status], className)}
    >
      <span aria-hidden className="ob-integration-status-chip__dot" />
      <span>{LABELS[status]}</span>
    </span>
  )
}
