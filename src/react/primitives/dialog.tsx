import { Dialog as BaseDialog } from '@base-ui-components/react/dialog'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { X } from '../icons'
import { cn } from '../lib/cn'

type Size = 'sm' | 'md' | 'lg'
type DialogSurface = 'dialog' | 'palette'

const sizeClasses = {
  sm: 'ob-dialog--sm',
  md: 'ob-dialog--md',
  lg: 'ob-dialog--lg',
} satisfies Record<Size, string>

export function Dialog(
  props: ComponentPropsWithoutRef<typeof BaseDialog.Root>,
) {
  return <BaseDialog.Root {...props} />
}

export function DialogTrigger(
  props: ComponentPropsWithoutRef<typeof BaseDialog.Trigger>,
) {
  return <BaseDialog.Trigger {...props} />
}

export interface DialogContentProps {
  children: ReactNode
  size?: Size
  surface?: DialogSurface
  className?: string
  initialFocus?: ComponentPropsWithoutRef<
    typeof BaseDialog.Popup
  >['initialFocus']
}

export function DialogContent({
  children,
  size = 'md',
  surface = 'dialog',
  className,
  initialFocus,
}: DialogContentProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className="ob-dialog-backdrop" />
      <BaseDialog.Popup
        initialFocus={initialFocus}
        className={cn(
          'ob-dialog',
          surface === 'palette' && 'ob-dialog--palette',
          sizeClasses[size],
          className,
        )}
      >
        {children}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  )
}

export function DialogTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof BaseDialog.Title>) {
  return (
    <BaseDialog.Title
      className={cn('ob-dialog__title', className)}
      {...props}
    />
  )
}

export function DialogDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof BaseDialog.Description>) {
  return (
    <BaseDialog.Description
      className={cn('ob-dialog__description', className)}
      {...props}
    />
  )
}

export function DialogFooter({
  className,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  return <div className={cn('ob-dialog__footer', className)} {...props} />
}

export function DialogClose(
  props: ComponentPropsWithoutRef<typeof BaseDialog.Close>,
) {
  return <BaseDialog.Close {...props} />
}

export function DialogCloseButton() {
  return (
    <BaseDialog.Close aria-label="Close" className="ob-dialog__close">
      <X size={16} aria-hidden="true" />
    </BaseDialog.Close>
  )
}
