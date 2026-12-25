import { Tooltip as BaseTooltip } from '@base-ui-components/react/tooltip'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '../lib/cn'

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left'

export function Tooltip(
  props: ComponentPropsWithoutRef<typeof BaseTooltip.Root>,
) {
  return <BaseTooltip.Root {...props} />
}

export function TooltipTrigger(
  props: ComponentPropsWithoutRef<typeof BaseTooltip.Trigger>,
) {
  return <BaseTooltip.Trigger {...props} />
}

export interface TooltipContentProps {
  children: ReactNode
  className?: string
  side?: TooltipSide
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
}

export function TooltipContent({
  children,
  className,
  side = 'top',
  align = 'center',
  sideOffset = 8,
}: TooltipContentProps) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="ob-tooltip-positioner"
      >
        <BaseTooltip.Popup
          role="tooltip"
          className={cn('ob-tooltip', className)}
        >
          {children}
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  )
}
