import { Popover as BasePopover } from '@base-ui-components/react/popover'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '../lib/cn'

export function Popover(
  props: ComponentPropsWithoutRef<typeof BasePopover.Root>,
) {
  return <BasePopover.Root {...props} />
}

export function PopoverTrigger(
  props: ComponentPropsWithoutRef<typeof BasePopover.Trigger>,
) {
  return <BasePopover.Trigger {...props} />
}

export function PopoverPortal({ children }: { children: ReactNode }) {
  return <BasePopover.Portal>{children}</BasePopover.Portal>
}

export function PopoverPositioner({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof BasePopover.Positioner>) {
  return (
    <BasePopover.Positioner
      className={cn('ob-popover-positioner', className)}
      collisionAvoidance={{ side: 'flip', align: 'shift' }}
      collisionPadding={12}
      sticky
      {...props}
    />
  )
}

export function PopoverPopup({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof BasePopover.Popup>) {
  return (
    <BasePopover.Popup className={cn('ob-popover', className)} {...props} />
  )
}
