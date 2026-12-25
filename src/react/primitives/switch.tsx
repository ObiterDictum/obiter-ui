import { Switch as BaseSwitch } from '@base-ui-components/react/switch'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

export function Switch({
  label,
  checked,
  onCheckedChange,
  disabled,
  className,
  children,
}: {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <BaseSwitch.Root
      aria-label={label}
      checked={checked}
      disabled={disabled}
      onCheckedChange={(next) => onCheckedChange(next)}
      className={cn('ob-switch-row', className)}
    >
      <span aria-hidden="true" className="ob-switch">
        <span className="ob-switch__thumb" />
      </span>
      {children}
    </BaseSwitch.Root>
  )
}
