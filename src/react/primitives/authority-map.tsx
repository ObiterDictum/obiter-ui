import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { Card, cardClassName } from './card'
import { StatusLabel } from './status-label'

export type AuthorityRelationship =
  'cites' | 'distinguishes' | 'doubts' | 'overrules'

export type AuthorityTreatmentStatus =
  | 'not_checked'
  | 'no_adverse'
  | 'qualified'
  | 'doubted'
  | 'overruled'
  | 'adverse'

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

const TREATMENT_PRESENTATION = {
  no_adverse: { label: 'No adverse treatment found', tone: 'success' },
  qualified: { label: 'Qualified treatment', tone: 'warning' },
  doubted: { label: 'Treatment doubted', tone: 'warning' },
  overruled: { label: 'Overruled', tone: 'danger' },
  adverse: { label: 'Adverse treatment found', tone: 'danger' },
} as const satisfies Record<
  Exclude<AuthorityTreatmentStatus, 'not_checked'>,
  { label: string; tone: 'success' | 'warning' | 'danger' }
>

export interface TreatmentStatusBadgeProps {
  status?: AuthorityTreatmentStatus
  notCheckedLabel?: string | null
  className?: string
}

export function TreatmentStatusBadge({
  status = 'not_checked',
  notCheckedLabel = null,
  className,
}: TreatmentStatusBadgeProps) {
  if (status === 'not_checked') {
    if (!notCheckedLabel) return null
    return (
      <StatusLabel
        variant="tag"
        tone="neutral"
        className={cn('ob-treatment-badge', className)}
        data-treatment={status}
      >
        {notCheckedLabel}
      </StatusLabel>
    )
  }
  const presentation = TREATMENT_PRESENTATION[status]
  return (
    <StatusLabel
      variant="tag"
      tone={presentation.tone}
      className={cn('ob-treatment-badge', className)}
      data-treatment={status}
    >
      {presentation.label}
    </StatusLabel>
  )
}

export interface AuthorityCardProps {
  title: ReactNode
  citation?: string
  court?: string
  date?: string
  relationship?: AuthorityRelationship
  treatmentStatus?: AuthorityTreatmentStatus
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
  treatmentStatus,
  notCheckedLabel,
  children,
}: AuthorityCardProps) {
  const meta = [citation, court, date].filter(Boolean).join(' · ')
  const showTreatment =
    treatmentStatus !== undefined || Boolean(notCheckedLabel)
  return (
    <>
      {relationship ? (
        <RelationshipConnectorLabel relation={relationship} />
      ) : null}
      <span className="ob-authority-card__title">{title}</span>
      {meta ? <span className="ob-authority-card__meta">{meta}</span> : null}
      {showTreatment ? (
        <TreatmentStatusBadge
          status={treatmentStatus}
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
  const isInteractive = interactive || Boolean(onSelect)
  const classes = cardClassName({
    interactive: isInteractive,
    selected,
    className: cn('ob-authority-card', className),
  })
  if (onSelect) {
    return (
      <button
        type="button"
        className={classes}
        onClick={onSelect}
        aria-pressed={Boolean(selected)}
      >
        <AuthorityCardContent {...props} />
      </button>
    )
  }
  return (
    <Card
      className={cn(
        'ob-authority-card',
        interactive && 'ob-card--interactive',
        selected && 'ob-card--selected',
        className,
      )}
      aria-pressed={interactive ? Boolean(selected) : undefined}
    >
      <AuthorityCardContent {...props} />
    </Card>
  )
}
