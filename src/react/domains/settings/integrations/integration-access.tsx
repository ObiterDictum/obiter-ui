import type { ReactNode } from 'react'
import { Switch } from '../../../primitives/switch'
import { SectionHeading } from '../settings-fields'
import { BARE_SWITCH } from './integration-capabilities'
import type { Integration } from '../types'

const APPROVAL = 'Ask before the agent sends or changes anything'
const AUDIT_NOTE =
  'Every action the agent takes through this integration is recorded in the matter history.'

function ignore() {}

export function IntegrationAccess({
  integration,
  organisationName,
  canManage,
  approvalOn,
}: {
  integration: Integration
  organisationName: string
  canManage: boolean
  approvalOn: boolean
}) {
  return (
    <aside
      aria-labelledby="integration-access-heading"
      className="ob-integration-access"
    >
      <SectionHeading
        id="integration-access-heading"
        level="h3"
        title="Access and safety"
        description="Who may use it, and what leaves Obiter."
      />
      <div className="ob-integration-access__rows">
        <AccessRow
          title="Who can use it"
          detail={`All members of ${organisationName}`}
          note={
            canManage ? undefined : 'Only an owner or admin can change this.'
          }
        />
        <AccessRow
          title={APPROVAL}
          detail="The agent asks first, every time."
          control={
            <Switch
              label={APPROVAL}
              checked
              onCheckedChange={ignore}
              disabled
              className={`${BARE_SWITCH} ${approvalOn ? '' : 'ob-settings-switch--dim'}`}
            />
          }
        />
        <AccessRow title="What leaves Obiter" detail={integration.dataLeaves} />
      </div>
      <p className="ob-settings-caption">{AUDIT_NOTE}</p>
    </aside>
  )
}

function AccessRow({
  title,
  detail,
  note,
  control,
}: {
  title: string
  detail: string
  note?: string
  control?: ReactNode
}) {
  return (
    <div className="ob-integration-access__row">
      <div className="ob-settings-stack ob-settings-stack--tight">
        <p className="ob-settings-item">{title}</p>
        <p className="ob-settings-caption">{detail}</p>
        {note ? <p className="ob-settings-caption">{note}</p> : null}
      </div>
      {control ? (
        <div className="ob-integration-access__control">{control}</div>
      ) : null}
    </div>
  )
}
