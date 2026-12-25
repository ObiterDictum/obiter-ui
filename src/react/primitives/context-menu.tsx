import { ContextMenu as BaseContextMenu } from '@base-ui-components/react/context-menu'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '../lib/cn'

export function ContextMenu(
  props: ComponentPropsWithoutRef<typeof BaseContextMenu.Root>,
) {
  return <BaseContextMenu.Root {...props} />
}

export function ContextMenuTrigger(
  props: ComponentPropsWithoutRef<typeof BaseContextMenu.Trigger>,
) {
  return <BaseContextMenu.Trigger {...props} />
}

export function ContextMenuContent({
  className,
  align = 'start',
  ...props
}: ComponentPropsWithoutRef<typeof BaseContextMenu.Popup> & {
  align?: 'start' | 'center' | 'end'
}) {
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner
        sideOffset={4}
        align={align}
        className="ob-menu-positioner"
      >
        <BaseContextMenu.Popup
          className={cn('ob-menu', className)}
          {...props}
        />
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  )
}

export function ContextMenuItem({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof BaseContextMenu.Item>) {
  return (
    <BaseContextMenu.Item
      className={cn('ob-menu-item', className)}
      {...props}
    />
  )
}

export function ContextMenuSeparator({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof BaseContextMenu.Separator>) {
  return (
    <BaseContextMenu.Separator
      className={cn('ob-menu-separator', className)}
      {...props}
    />
  )
}
