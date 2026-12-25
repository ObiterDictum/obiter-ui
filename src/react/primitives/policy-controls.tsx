import type { HTMLAttributes, ReactNode } from 'react'
import { Lock } from '../icons'
import { cn } from '../lib/cn'
import { Badge, type BadgeTone } from './badge'
import { Switch } from './switch'

export interface LockBadgeProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  'children'
> {
  tone?: BadgeTone
  children: ReactNode
  icon?: ReactNode | false
}

export function LockBadge({
  tone = 'neutral',
  children,
  icon,
  className,
  ...props
}: LockBadgeProps) {
  return (
    <Badge tone={tone} className={cn('ob-lock-badge', className)} {...props}>
      {icon === false ? null : (
        <span aria-hidden="true" className="ob-lock-badge__icon">
          {icon ?? <Lock size={12} aria-hidden="true" />}
        </span>
      )}
      {children}
    </Badge>
  )
}

export interface PolicySwitchProps {
  label: string
  description?: ReactNode
  note?: ReactNode
  switchLabel?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  onLabel?: ReactNode
  offLabel?: ReactNode
  disabled?: boolean
  locked?: boolean
  status?: ReactNode
  className?: string
}

export function PolicySwitch({
  label,
  description,
  note,
  switchLabel,
  checked,
  onCheckedChange,
  onLabel = 'Enabled',
  offLabel = 'Disabled',
  disabled = false,
  locked = false,
  status,
  className,
}: PolicySwitchProps) {
  return (
    <div
      className={cn(
        'ob-policy-switch',
        (disabled || locked) && 'is-disabled',
        className,
      )}
    >
      <div className="ob-policy-switch__text">
        <p className="ob-policy-switch__label">{label}</p>
        {description ? (
          <p className="ob-policy-switch__description">{description}</p>
        ) : null}
        {note ? <p className="ob-policy-switch__note">{note}</p> : null}
      </div>
      <div className="ob-policy-switch__control">
        {status}
        {locked && !status ? (
          <LockBadge tone="warning">Read-only</LockBadge>
        ) : null}
        <Switch
          label={switchLabel ?? label}
          checked={checked}
          disabled={disabled || locked}
          onCheckedChange={onCheckedChange}
        >
          {checked ? onLabel : offLabel}
        </Switch>
      </div>
    </div>
  )
}
