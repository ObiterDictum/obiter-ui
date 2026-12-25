import { useSyncExternalStore, type ReactNode } from 'react'
import {
  ArrowClockwise,
  House,
  Lock,
  MagnifyingGlass,
  Warning,
} from '../icons/shell'
import { Button } from '../primitives/button'
import { EmptyState } from '../primitives/empty-state'
import { ObiterMark } from '../primitives/obiter-mark'
import { Skeleton } from '../primitives/skeleton'
import { cn } from '../lib/cn'
import { ContentFrame } from './content-frame'

function subscribeOffline(callback: () => void) {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

function isOffline() {
  if (typeof window === 'undefined') return false
  return !window.navigator.onLine
}

export function useOffline(): boolean {
  return useSyncExternalStore(subscribeOffline, isOffline, () => false)
}

export function ShellOfflineBanner({
  offline,
  title = 'You are offline',
  message = 'Obiter cannot reach the server. Pages already open stay readable; saving, uploads and search will fail until the connection returns.',
  className,
}: {
  offline?: boolean
  title?: string
  message?: string
  className?: string
}) {
  const detected = useOffline()
  const active = offline ?? detected
  if (!active) return null
  return (
    <ContentFrame className={cn('ob-shell-offline-frame', className)}>
      <div role="status" className="ob-shell-offline">
        <Warning size={16} aria-hidden className="ob-shell-offline__icon" />
        <div className="ob-shell-offline__body">
          <p className="ob-shell-offline__title">{title}</p>
          <p className="ob-shell-offline__text">{message}</p>
        </div>
      </div>
    </ContentFrame>
  )
}

export function ShellBootLoading({
  label = 'Checking your session…',
}: {
  label?: string
}) {
  return (
    <div className="ob-shell-boot">
      <ObiterMark className="ob-shell-boot__mark" />
      <p role="status" className="ob-shell-boot__status">
        {label}
      </p>
      <Skeleton className="ob-shell-boot__skeleton" />
    </div>
  )
}

const NOT_FOUND_BODY =
  'It may have been removed, or you may not have access to it.'

export type ShellFailure = 'error' | 'not-found' | 'forbidden'

function StatePage({
  tone,
  icon,
  title,
  description,
  actions,
  footer,
}: {
  tone: 'neutral' | 'warning' | 'danger'
  icon: ReactNode
  title: ReactNode
  description: ReactNode
  actions: ReactNode
  footer?: ReactNode
}) {
  return (
    <ContentFrame className="ob-shell-state">
      <span aria-hidden className={cn('ob-shell-state__icon', `is-${tone}`)}>
        {icon}
      </span>
      <h1 className="ob-shell-state__title">{title}</h1>
      <p className="ob-shell-state__description">{description}</p>
      <div className="ob-shell-state__actions">{actions}</div>
      {footer ? <p className="ob-shell-state__footer">{footer}</p> : null}
    </ContentFrame>
  )
}

export interface ShellNotFoundProps {
  entity?: string
  title?: ReactNode
  description?: ReactNode
  footer?: ReactNode
  homeHref?: string
  onHome?: () => void
  backLabel?: string
  backHref?: string
  onBack?: () => void
  showBack?: boolean
  showMattersLink?: boolean
  mattersHref?: string
  onMatters?: () => void
}

export function ShellNotFound({
  entity,
  title,
  description,
  footer,
  homeHref = '#home',
  onHome,
  backLabel,
  backHref = '#matters',
  onBack,
  showBack = true,
  showMattersLink = false,
  mattersHref = '#matters',
  onMatters,
}: ShellNotFoundProps) {
  if (entity) {
    const resolvedBack =
      backLabel ?? `Back to ${entity === 'matter' ? 'matters' : entity}`
    return (
      <StatePage
        tone="neutral"
        icon={<MagnifyingGlass size={20} aria-hidden />}
        title={title ?? `This ${entity} does not exist`}
        description={description ?? NOT_FOUND_BODY}
        actions={
          showBack ? (
            <>
              <a
                href={backHref}
                onClick={onBack}
                className="ob-btn ob-btn--primary"
              >
                {resolvedBack}
              </a>
              <a
                href={homeHref}
                onClick={onHome}
                className="ob-btn ob-btn--secondary"
              >
                Go to Home
              </a>
            </>
          ) : (
            <a
              href={homeHref}
              onClick={onHome}
              className="ob-btn ob-btn--primary"
            >
              Go to Home
            </a>
          )
        }
        footer={footer}
      />
    )
  }
  return (
    <StatePage
      tone="neutral"
      icon={<MagnifyingGlass size={20} aria-hidden />}
      title={title ?? 'We cannot find that page'}
      description={
        description ??
        'The link may be out of date, or the page may have moved. Nothing in your matters has changed.'
      }
      actions={
        <>
          <a
            href={homeHref}
            onClick={onHome}
            className="ob-btn ob-btn--primary"
          >
            Go to Home
          </a>
          {showMattersLink ? (
            <a
              href={mattersHref}
              onClick={onMatters}
              className="ob-btn ob-btn--secondary"
            >
              Open your matters
            </a>
          ) : null}
        </>
      }
      footer={
        footer ??
        'Check the address, or use the sidebar to reach the page you need.'
      }
    />
  )
}

export interface ShellQueryErrorProps {
  label: string
  failure?: ShellFailure
  title?: ReactNode
  body?: ReactNode
  message?: string
  backAction?: ReactNode
}

export function ShellQueryError({
  label,
  failure = 'error',
  title,
  body,
  message,
  backAction,
}: ShellQueryErrorProps) {
  const missing = failure === 'not-found' || failure === 'forbidden'
  const resolvedTitle =
    title ??
    (!missing
      ? `This ${label} could not be loaded`
      : failure === 'forbidden'
        ? `You do not have access to this ${label}`
        : `This ${label} does not exist`)
  const resolvedBody =
    body ??
    (missing
      ? NOT_FOUND_BODY
      : (message ?? 'The request failed. Try again in a moment.'))
  return (
    <EmptyState title={resolvedTitle} body={resolvedBody} action={backAction} />
  )
}

export interface ShellPermissionDeniedProps {
  title?: ReactNode
  description?: ReactNode
  footer?: ReactNode
  showMattersLink?: boolean
  mattersHref?: string
  onMatters?: () => void
  homeHref?: string
  onHome?: () => void
}

export function ShellPermissionDenied({
  title,
  description,
  footer,
  showMattersLink = false,
  mattersHref = '#matters',
  onMatters,
  homeHref = '#home',
  onHome,
}: ShellPermissionDeniedProps) {
  return (
    <StatePage
      tone="warning"
      icon={<Lock size={20} aria-hidden />}
      title={title ?? 'You do not have access to this page'}
      description={
        description ??
        'This page is restricted in your organisation. Ask the team that owns it to approve your access.'
      }
      actions={
        showMattersLink ? (
          <>
            <a
              href={mattersHref}
              onClick={onMatters}
              className="ob-btn ob-btn--primary"
            >
              Back to matters
            </a>
            <a
              href={homeHref}
              onClick={onHome}
              className="ob-btn ob-btn--secondary"
            >
              Go to Home
            </a>
          </>
        ) : (
          <a
            href={homeHref}
            onClick={onHome}
            className="ob-btn ob-btn--primary"
          >
            Go to Home
          </a>
        )
      }
      footer={footer}
    />
  )
}

export interface ShellErrorProps {
  failure?: ShellFailure
  title?: ReactNode
  description?: ReactNode
  footer?: ReactNode
  onRetry?: () => void
  homeHref?: string
  onHome?: () => void
  notFound?: ShellNotFoundProps
  permissionDenied?: ShellPermissionDeniedProps
}

export function ShellError({
  failure = 'error',
  title,
  description,
  footer,
  onRetry,
  homeHref = '#home',
  onHome,
  notFound,
  permissionDenied,
}: ShellErrorProps) {
  if (failure === 'not-found') return <ShellNotFound {...notFound} />
  if (failure === 'forbidden')
    return <ShellPermissionDenied {...permissionDenied} />
  return (
    <StatePage
      tone="danger"
      icon={<Warning size={20} aria-hidden />}
      title={title ?? 'This page did not load'}
      description={
        description ??
        'Something went wrong at our end. Nothing you had saved was changed.'
      }
      actions={
        <>
          <Button
            type="button"
            onClick={onRetry}
            disabled={!onRetry}
            iconStart={<ArrowClockwise size={16} />}
          >
            Try again
          </Button>
          <a
            href={homeHref}
            onClick={onHome}
            className="ob-btn ob-btn--secondary"
          >
            <House size={16} aria-hidden />
            Go to Home
          </a>
        </>
      }
      footer={footer ?? 'If this keeps happening, tell your administrator.'}
    />
  )
}
