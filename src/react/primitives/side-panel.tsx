import { Dialog as BaseDialog } from '@base-ui-components/react/dialog'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

export interface SidePanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  action?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
}

export function SidePanel({
  open,
  onOpenChange,
  title,
  action,
  footer,
  children,
  className,
}: SidePanelProps) {
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="ob-dialog-backdrop" />
        <BaseDialog.Popup className={cn('ob-side-panel', className)}>
          <div className="ob-side-panel__head">
            <BaseDialog.Title className="ob-side-panel__title">
              {title}
            </BaseDialog.Title>
            {action}
          </div>
          <div className="ob-side-panel__body">{children}</div>
          {footer ? <div className="ob-side-panel__foot">{footer}</div> : null}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}
