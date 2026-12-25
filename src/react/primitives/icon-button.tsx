import type { ReactNode } from 'react'
import { Button, type ButtonProps } from './button'
import { cn } from '../lib/cn'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  type TooltipSide,
} from './tooltip'

export interface IconButtonProps extends Omit<ButtonProps, 'aria-label'> {
  label: string
  icon: ReactNode
  pressed?: boolean
  tooltip?: ReactNode | false
  tooltipSide?: TooltipSide
  shortcut?: string
}

export function IconButton({
  label,
  icon,
  variant = 'ghost',
  size = 'sm',
  pressed,
  tooltip,
  tooltipSide = 'top',
  shortcut,
  className,
  disabled,
  loading,
  title,
  ...props
}: IconButtonProps) {
  const tooltipText =
    tooltip === undefined
      ? shortcut
        ? `${label} (${shortcut})`
        : label
      : tooltip
  const button = (
    <Button
      {...props}
      variant={variant}
      size={size}
      className={cn('ob-btn--icon', className)}
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      loading={loading}
      title={disabled && typeof tooltipText === 'string' ? tooltipText : title}
      iconStart={icon}
    />
  )
  if (tooltipText === false) return button
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side={tooltipSide}>{tooltipText}</TooltipContent>
    </Tooltip>
  )
}
