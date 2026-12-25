import { EmptyState } from '../../primitives/empty-state'
import { Skeleton } from '../../primitives/skeleton'
import { AuditTimeline } from './audit-timeline'
import { ErrorNotice, SectionHeading } from './settings-fields'
import type { AuditEvent } from './types'

export interface MyActivitySectionProps {
  events?: readonly AuditEvent[]
  active?: boolean
  loading?: boolean
  error?: string | null
  notAvailable?: boolean
}

export function MyActivitySection({
  events = [],
  active = true,
  loading = false,
  error = null,
  notAvailable = false,
}: MyActivitySectionProps) {
  return (
    <section
      hidden={!active}
      aria-label="My activity"
      className="ob-settings-section"
    >
      <SectionHeading
        id="settings-my-activity-heading"
        level="h2"
        title="My activity"
        description="Your recent auditable actions across web, desktop, Word add-in, and agent surfaces. Titles of private items you no longer have access to are redacted."
      />

      {error ? <ErrorNotice message={error} /> : null}

      {loading ? (
        <Skeleton className="ob-settings-skeleton ob-settings-skeleton--tall" />
      ) : notAvailable ? (
        <EmptyState
          title="Activity history is not available yet"
          body="Personal activity history is not enabled on this server yet. Your actions will appear here once the update is deployed."
        />
      ) : (
        <AuditTimeline
          events={events}
          showActor={false}
          emptyTitle="No recent activity"
          emptyBody="Your auditable actions will appear here as you work."
        />
      )}
    </section>
  )
}
