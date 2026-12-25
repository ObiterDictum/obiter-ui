import type { ReactNode } from 'react'
import { CheckCircle, Clock, Warning } from '../../icons'
import { Button } from '../../primitives/button'
import { AccountSetupForm } from './account-setup-form'
import { AuthHeading, AuthLayout, authCardClassName } from './auth-layout'
import { cn } from '../../lib/cn'

export type AccessConfirmOutcome =
  | { status: 'verified'; next: 'sign_in' | 'create_account' }
  | { status: 'pending_review' }
  | { status: 'expired' }
  | { status: 'invalid' }

export interface RequestAccessConfirmRouteViewProps {
  embedded?: boolean
  outcome?: AccessConfirmOutcome
  approvedEmail?: string
  loading?: boolean
  error?: string | null
  missingToken?: boolean
  onRetry?: () => void
  onRequestAgain?: () => void
  onSignIn?: () => void
  onCreateAccount?: (input: {
    name: string
    email: string
    password: string
    pendingOrganisationName?: string
  }) => void | Promise<void>
}

const invalidBody =
  'Check that you opened the newest link from your email, or request access again.'

export function RequestAccessConfirmRouteView({
  embedded = false,
  outcome,
  approvedEmail,
  loading = false,
  error = null,
  missingToken = false,
  onRetry,
  onRequestAgain,
  onSignIn,
  onCreateAccount,
}: RequestAccessConfirmRouteViewProps) {
  return (
    <AuthLayout
      embedded={embedded}
      footnote="Need help? Contact your firm administrator."
    >
      {missingToken ? (
        <Outcome
          icon={<Warning size={20} aria-hidden />}
          tone="danger"
          title="This link is not valid"
          body={invalidBody}
        >
          <Button variant="secondary" onClick={onRequestAgain}>
            Request access
          </Button>
        </Outcome>
      ) : loading ? (
        <AuthHeading
          title="Confirming your access"
          description="We are checking this link with the address you gave us."
        />
      ) : error ? (
        <Outcome
          icon={<Warning size={20} aria-hidden />}
          tone="danger"
          title="We could not check this link"
          body="The link has not been used. Check your connection and try again, or open the newest link from your email."
        >
          <Button onClick={onRetry}>Try again</Button>
          <Button variant="secondary" onClick={onRequestAgain}>
            Request access
          </Button>
        </Outcome>
      ) : outcome ? (
        <ConfirmationOutcome
          outcome={outcome}
          approvedEmail={approvedEmail}
          onRequestAgain={onRequestAgain}
          onSignIn={onSignIn}
          onCreateAccount={onCreateAccount}
        />
      ) : null}
    </AuthLayout>
  )
}

function ConfirmationOutcome({
  outcome,
  approvedEmail,
  onRequestAgain,
  onSignIn,
  onCreateAccount,
}: {
  outcome: AccessConfirmOutcome
  approvedEmail?: string
  onRequestAgain?: () => void
  onSignIn?: () => void
  onCreateAccount?: RequestAccessConfirmRouteViewProps['onCreateAccount']
}) {
  switch (outcome.status) {
    case 'verified':
      return outcome.next === 'sign_in' ? (
        <Outcome
          icon={<CheckCircle size={20} aria-hidden />}
          tone="success"
          title="You're verified"
          body="Your access to Obiter is confirmed. Sign in to start working."
        >
          <Button size="lg" onClick={onSignIn}>
            Continue to sign in
          </Button>
        </Outcome>
      ) : (
        <Outcome
          icon={<CheckCircle size={20} aria-hidden />}
          tone="success"
          title="You're verified"
          body="Your access is confirmed. Create your account with the address you confirmed and a password."
        >
          <AccountSetupForm
            approvedEmail={approvedEmail}
            onCreate={onCreateAccount}
          />
        </Outcome>
      )
    case 'pending_review':
      return (
        <Outcome
          icon={<Clock size={20} aria-hidden />}
          tone="info"
          title="We're confirming your organisation"
          body="Thanks. We check each new organisation once, usually within one working day, and we will email you when yours is done."
        />
      )
    case 'expired':
      return (
        <Outcome
          icon={<Clock size={20} aria-hidden />}
          tone="warning"
          title="This link has expired"
          body="Links stop working after a while. Enter your details again and we will send a new one."
        >
          <Button onClick={onRequestAgain}>Request a new link</Button>
        </Outcome>
      )
    case 'invalid':
      return (
        <Outcome
          icon={<Warning size={20} aria-hidden />}
          tone="danger"
          title="This link is not valid"
          body={invalidBody}
        >
          <Button variant="secondary" onClick={onRequestAgain}>
            Request access
          </Button>
        </Outcome>
      )
  }
}

const OUTCOME_TONE = {
  success: 'is-success',
  info: 'is-info',
  warning: 'is-warning',
  danger: 'is-danger',
} as const

export function Outcome({
  icon,
  tone,
  title,
  body,
  children,
}: {
  icon: ReactNode
  tone: keyof typeof OUTCOME_TONE
  title: string
  body: string
  children?: ReactNode
}) {
  return (
    <div className={cn(authCardClassName, 'ob-auth__outcome')}>
      <span className={cn('ob-auth__outcome-icon', OUTCOME_TONE[tone])}>
        {icon}
      </span>
      <h1 className="ob-auth__title">{title}</h1>
      <p className="ob-auth__copy ob-auth__copy--center">{body}</p>
      {children}
    </div>
  )
}
