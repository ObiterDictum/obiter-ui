import { Menu as BaseMenu } from '@base-ui-components/react/menu'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '../lib/cn'

export function Menu(props: ComponentPropsWithoutRef<typeof BaseMenu.Root>) {
  return <BaseMenu.Root {...props} />
}

export function MenuTrigger(
  props: ComponentPropsWithoutRef<typeof BaseMenu.Trigger>,
) {
  return <BaseMenu.Trigger {...props} />
}

export function MenuContent({
  className,
  align = 'end',
  ...props
}: ComponentPropsWithoutRef<typeof BaseMenu.Popup> & {
  align?: 'start' | 'center' | 'end'
}) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        sideOffset={8}
        align={align}
        className="ob-menu-positioner"
      >
        <BaseMenu.Popup className={cn('ob-menu', className)} {...props} />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  )
}

export function MenuItem({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof BaseMenu.Item>) {
  return <BaseMenu.Item className={cn('ob-menu-item', className)} {...props} />
}

export function MenuSeparator({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof BaseMenu.Separator>) {
  return (
    <BaseMenu.Separator
      className={cn('ob-menu-separator', className)}
      {...props}
    />
  )
}

export function MenuRadioGroup(
  props: ComponentPropsWithoutRef<typeof BaseMenu.RadioGroup>,
) {
  return <BaseMenu.RadioGroup {...props} />
}

export function MenuCheckboxItem({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof BaseMenu.CheckboxItem>) {
  return (
    <BaseMenu.CheckboxItem
      className={cn('ob-menu-item', className)}
      {...props}
    />
  )
}

export function MenuRadioItem({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof BaseMenu.RadioItem>) {
  return (
    <BaseMenu.RadioItem className={cn('ob-menu-item', className)} {...props} />
  )
}
