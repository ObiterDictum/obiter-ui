import type { FormEvent, ReactNode } from 'react'
import { CheckCircle } from '../../icons'
import { cn } from '../../lib/cn'
import { Card, CardBody } from '../../primitives/card'
import { ObiterMark } from '../../primitives/obiter-mark'
import { ThemeToggle } from '../../theme-toggle'

export const PRIVACY_POLICY_URL = 'https://obiter.si/privacy'
export const TERMS_OF_SERVICE_URL = 'https://obiter.si/terms'

const AUTH_LEGAL_LINKS = [
  { label: 'Privacy policy', href: PRIVACY_POLICY_URL },
  { label: 'Terms of service', href: TERMS_OF_SERVICE_URL },
] as const

export const authCardClassName = 'ob-auth__card'

export function AuthLayout({
  footnote,
  columnClassName,
  children,
  className,
  embedded = false,
  showFooter = true,
}: {
  footnote: ReactNode
  columnClassName?: string
  children: ReactNode
  className?: string
  embedded?: boolean
  showFooter?: boolean
}) {
  const Root = embedded ? 'div' : 'main'
  return (
    <Root className={cn('ob-auth', embedded && 'ob-auth--embedded', className)}>
      <header className="ob-auth__header">
        <span aria-hidden className="ob-auth__header-spacer" />
        <span className="ob-auth__brand">
          <ObiterMark className="ob-auth__mark" title="" />
          <span className="ob-auth__brand-name">Obiter</span>
        </span>
        <span className="ob-auth__theme">
          <ThemeToggle />
        </span>
      </header>

      <div className="ob-auth__body">
        <div className={cn('ob-auth__column', columnClassName)}>{children}</div>
      </div>

      {showFooter ? (
        <footer className="ob-auth__footer">
          <p className="ob-auth__footnote">{footnote}</p>
          <nav aria-label="Legal" className="ob-auth__legal">
            {AUTH_LEGAL_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="ob-auth__legal-link"
              >
                {link.label}
              </a>
            ))}
            <span>© 2026 Obiter</span>
          </nav>
        </footer>
      ) : null}
    </Root>
  )
}

export function AuthHeading({
  title,
  description,
  descriptionClassName,
}: {
  title: ReactNode
  description: ReactNode
  descriptionClassName?: string
}) {
  return (
    <div className="ob-auth__heading">
      <h1 className="ob-auth__title">{title}</h1>
      <p className={cn('ob-auth__description', descriptionClassName)}>
        {description}
      </p>
    </div>
  )
}

export function AuthForm({
  onSubmit,
  children,
  className,
}: {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  children: ReactNode
  className?: string
}) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className={cn(authCardClassName, 'ob-auth__card--form', className)}
    >
      {children}
    </form>
  )
}

export function AuthDone({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div className={cn(authCardClassName, 'ob-auth__done')}>
      <span className="ob-auth__done-icon">
        <CheckCircle size={20} aria-hidden />
      </span>
      <h1 className="ob-auth__title">{title}</h1>
      {children}
    </div>
  )
}

export function AuthFoot({ children }: { children: ReactNode }) {
  return <p className="ob-auth__foot">{children}</p>
}

export function AuthCard({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn(authCardClassName, 'ob-auth__card--stack', className)}>
      {children}
    </div>
  )
}

export interface AuthCardShellProps {
  headerAction?: ReactNode
  children: ReactNode
  productName?: string
  className?: string
}

export function AuthCardShell({
  headerAction,
  children,
  productName = 'Obiter',
  className,
}: AuthCardShellProps) {
  return (
    <div className={cn('ob-auth-shell', className)}>
      <div className="ob-auth-shell__column">
        <Card className="ob-auth-shell__card">
          <CardBody className="ob-auth-shell__body">
            <div className="ob-auth-shell__header">
              <div className="ob-auth-shell__brand">
                <ObiterMark className="ob-auth-shell__mark" title="" />
                <span className="ob-auth-shell__product">{productName}</span>
              </div>
              <div className="ob-auth-shell__actions">
                {headerAction}
                <ThemeToggle />
              </div>
            </div>
            {children}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
