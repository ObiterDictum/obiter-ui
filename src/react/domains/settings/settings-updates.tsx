import { Switch } from '../../primitives/switch'
import { ErrorNotice, SectionHeading } from './settings-fields'
import type { UserRole } from './types'

export interface OrganisationUpdatesProps {
  role?: UserRole | null
  requireUpdates?: boolean
  loading?: boolean
  error?: string | null
  onChange?: (requireUpdates: boolean) => void | Promise<void>
}

export function OrganisationUpdates({
  role = 'owner',
  requireUpdates = false,
  loading = false,
  error = null,
  onChange,
}: OrganisationUpdatesProps) {
  const canChange = role === 'owner' || role === 'admin'
  return (
    <section className="ob-settings-block ob-settings-divider ob-settings-form">
      <SectionHeading
        id="settings-updates-heading"
        level="h2"
        title="Updates"
        description="When a new version is ready, everyone in the organisation must update before continuing. Unsaved work is saved first."
      />
      <Switch
        label="Require updates"
        checked={requireUpdates}
        disabled={loading || !canChange}
        onCheckedChange={(checked) => void onChange?.(checked)}
      >
        Require updates
      </Switch>
      {error ? <ErrorNotice message={error} /> : null}
    </section>
  )
}
