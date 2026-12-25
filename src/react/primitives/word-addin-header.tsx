import { cn } from '../lib/cn'
import { Select } from './select'

export interface WorkspaceHeaderOrganisation {
  id: string
  name: string
  kind?: string
}

export interface WorkspaceHeaderMatter {
  id: string
  name: string
}

export interface WorkspaceHeaderProps {
  userLabel: string
  organisations: readonly WorkspaceHeaderOrganisation[]
  activeOrganisationId?: string | null
  matters: readonly WorkspaceHeaderMatter[]
  activeMatterId?: string
  switchingWorkspace?: boolean
  onSwitchWorkspace: (organisationId: string) => void
  onSelectMatter: (matterId: string) => void
  productName?: string
  workspaceLabel?: string
  matterLabel?: string
  className?: string
}

export function WorkspaceHeader({
  userLabel,
  organisations,
  activeOrganisationId = null,
  matters,
  activeMatterId = '',
  switchingWorkspace = false,
  onSwitchWorkspace,
  onSelectMatter,
  productName = 'Obiter',
  workspaceLabel = 'Workspace',
  matterLabel = 'Matter',
  className,
}: WorkspaceHeaderProps) {
  const organisationOptions = organisations.map((organisation) => ({
    value: organisation.id,
    label:
      organisation.kind === 'personal'
        ? `${organisation.name} (Personal)`
        : organisation.name,
  }))
  const matterOptions =
    matters.length > 0
      ? matters.map((matter) => ({ value: matter.id, label: matter.name }))
      : [{ value: '', label: 'No matters' }]
  return (
    <header className={cn('ob-word-addin-header', className)}>
      <div className="ob-word-addin-header__top">
        <span className="ob-word-addin-header__brand">{productName}</span>
        <span className="ob-word-addin-header__user">{userLabel}</span>
      </div>
      <div className="ob-word-addin-header__selects">
        <Select
          label={workspaceLabel}
          options={organisationOptions}
          value={activeOrganisationId ?? ''}
          placeholder="No workspace"
          disabled={switchingWorkspace || organisations.length === 0}
          onValueChange={(next) => {
            if (next !== null) onSwitchWorkspace(next)
          }}
        />
        <Select
          label={matterLabel}
          options={matterOptions}
          value={activeMatterId}
          placeholder="No matters"
          disabled={matters.length === 0}
          onValueChange={(next) => {
            if (next !== null) onSelectMatter(next)
          }}
        />
      </div>
    </header>
  )
}
