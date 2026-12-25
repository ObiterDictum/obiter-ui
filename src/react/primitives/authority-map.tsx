import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { Card, cardClassName } from './card'
import { StatusLabel } from './status-label'

export type AuthorityRelationship =
  'cites' | 'distinguishes' | 'doubts' | 'overrules'

export interface RelationshipConnectorLabelProps {
  relation?: AuthorityRelationship
  label?: string
  className?: string
}

const RELATIONSHIP_TONES = {
  cites: 'neutral',
  distinguishes: 'warning',
  doubts: 'danger',
  overrules: 'danger',
} as const satisfies Record<
  AuthorityRelationship,
  'neutral' | 'warning' | 'danger'
>

export function RelationshipConnectorLabel({
  relation = 'cites',
  label,
  className,
}: RelationshipConnectorLabelProps) {
  return (
    <StatusLabel
      variant="tag"
      tone={RELATIONSHIP_TONES[relation]}
      className={cn('ob-relationship-label', className)}
      data-relation={relation}
    >
      {label ?? relation}
    </StatusLabel>
  )
}

export interface TreatmentStatusBadgeProps {
  checked?: boolean
  notCheckedLabel?: string | null
  className?: string
}

export function TreatmentStatusBadge({
  checked = false,
  notCheckedLabel = null,
  className,
}: TreatmentStatusBadgeProps) {
  if (checked) {
    return (
      <StatusLabel
        variant="tag"
        tone="success"
        className={cn('ob-treatment-badge', className)}
        data-treatment="checked"
      >
        No adverse treatment found
      </StatusLabel>
    )
  }
  if (!notCheckedLabel) return null
  return (
    <StatusLabel
      variant="tag"
      tone="neutral"
      className={cn('ob-treatment-badge', className)}
      data-treatment="not-checked"
    >
      {notCheckedLabel}
    </StatusLabel>
  )
}

export interface AuthorityCardProps {
  title: ReactNode
  citation?: string
  court?: string
  date?: string
  relationship?: AuthorityRelationship
  treatmentChecked?: boolean
  notCheckedLabel?: string | null
  selected?: boolean
  interactive?: boolean
  onSelect?: () => void
  children?: ReactNode
  className?: string
}

function AuthorityCardContent({
  title,
  citation,
  court,
  date,
  relationship,
  treatmentChecked,
  notCheckedLabel,
  children,
}: AuthorityCardProps) {
  const meta = [citation, court, date].filter(Boolean).join(' · ')
  const showTreatment =
    treatmentChecked !== undefined || Boolean(notCheckedLabel)
  return (
    <>
      {relationship ? (
        <RelationshipConnectorLabel relation={relationship} />
      ) : null}
      <span className="ob-authority-card__title">{title}</span>
      {meta ? <span className="ob-authority-card__meta">{meta}</span> : null}
      {showTreatment ? (
        <TreatmentStatusBadge
          checked={treatmentChecked}
          notCheckedLabel={notCheckedLabel}
        />
      ) : null}
      {children ? (
        <span className="ob-authority-card__body">{children}</span>
      ) : null}
    </>
  )
}

export function AuthorityCard(props: AuthorityCardProps) {
  const { selected = false, interactive = false, onSelect, className } = props
  const classes = cardClassName({
    interactive: interactive || Boolean(onSelect),
    selected,
    className: cn('ob-authority-card', className),
  })
  if (onSelect) {
    return (
      <button
        type="button"
        className={classes}
        onClick={onSelect}
        aria-pressed={selected || undefined}
      >
        <AuthorityCardContent {...props} />
      </button>
    )
  }
  return (
    <Card className={cn('ob-authority-card', className)}>
      <AuthorityCardContent {...props} />
    </Card>
  )
}
