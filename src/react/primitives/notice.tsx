import type { HTMLAttributes, ReactNode } from 'react'
import { Warning } from '../icons'
import { cn } from '../lib/cn'

export type NoticeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export interface NoticeProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title'
> {
  tone?: NoticeTone
  title?: ReactNode
  icon?: ReactNode
  action?: ReactNode
  children?: ReactNode
}

export function Notice({
  tone = 'info',
  title,
  icon,
  action,
  children,
  className,
  role,
  ...props
}: NoticeProps) {
  return (
    <div
      {...props}
      role={role ?? (tone === 'danger' ? 'alert' : 'status')}
      data-tone={tone}
      className={cn('ob-notice', `is-${tone}`, className)}
    >
      {icon ? (
        <span aria-hidden="true" className="ob-notice__icon">
          {icon}
        </span>
      ) : null}
      <div className="ob-notice__body">
        {title ? <p className="ob-notice__title">{title}</p> : null}
        {children ? <div className="ob-notice__text">{children}</div> : null}
      </div>
      {action ? <div className="ob-notice__action">{action}</div> : null}
    </div>
  )
}

export interface InlineNoticeProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title' | 'children'
> {
  message?: ReactNode
  children?: ReactNode
}

export function ErrorNotice({
  message,
  children,
  className,
  ...props
}: InlineNoticeProps) {
  return (
    <Notice
      {...props}
      tone="danger"
      role="alert"
      icon={<Warning size={16} aria-hidden="true" />}
      className={cn('ob-notice--inline', className)}
    >
      {message ?? children}
    </Notice>
  )
}

export function WarningNotice({
  message,
  children,
  className,
  ...props
}: InlineNoticeProps) {
  return (
    <Notice
      {...props}
      tone="warning"
      role="status"
      icon={<Warning size={16} aria-hidden="true" />}
      className={cn('ob-notice--inline', className)}
    >
      {message ?? children}
    </Notice>
  )
}
