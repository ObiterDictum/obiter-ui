import { useState } from 'react'
import { Warning } from '../../icons'
import { Button } from '../../primitives/button'
import { AccountSetupForm } from './account-setup-form'
import { AuthCard, AuthHeading, AuthLayout } from './auth-layout'
import { ResendVerificationControl } from './sign-in'

export interface InvitePreview {
  organisationName: string
  invitedByName: string
  invitedEmail?: string
  hasAccount?: boolean
  canRegister?: boolean
  matchesSessionEmail?: boolean
}

export type AcceptFailure =
  | { kind: 'missing_token' }
  | { kind: 'not_empty'; message: string }
  | { kind: 'invite_not_found' }
  | { kind: 'invite_expired' }
  | { kind: 'invite_revoked' }
  | { kind: 'invite_already_accepted' }
  | { kind: 'wrong_email' }
  | { kind: 'unverified' }
  | { kind: 'already_member' }
  | { kind: 'other'; message: string }

interface FailureCopy {
  title: string
  body: string
  next?: string
  newInvite?: boolean
}

export function failureCopy(failure: AcceptFailure): FailureCopy {
  switch (failure.kind) {
    case 'missing_token':
      return {
        title: 'This invite link is incomplete',
        body: 'The link is missing the token that identifies the invitation, so there is nothing here to accept.',
        newInvite: true,
      }
    case 'invite_not_found':
      return {
        title: 'We cannot find that invite',
        body: 'It may have been deleted or replaced, or the link in your email may be out of date.',
        newInvite: true,
      }
    case 'invite_expired':
      return {
        title: 'This invite has expired',
        body: 'Invitations can be accepted for seven days after they are sent.',
        newInvite: true,
      }
    case 'invite_revoked':
      return {
        title: 'This invite has been revoked',
        body: 'The organisation withdrew this invitation, so it can no longer be accepted.',
        newInvite: true,
      }
    case 'invite_already_accepted':
      return {
        title: 'This invite has already been accepted',
        body: 'Sign in to open your workspace if you already joined this organisation.',
      }
    case 'wrong_email':
      return {
        title: 'This invite was sent to a different email address',
        body: 'Sign in with the address the invite was sent to.',
        newInvite: true,
      }
    case 'unverified':
      return {
        title: 'Verify your email before accepting',
        body: 'An invite can only be accepted by a verified address.',
      }
    case 'already_member':
      return {
        title: 'You already belong to this organisation',
        body: 'There is nothing to accept: your account is already a member.',
      }
    case 'not_empty':
      return {
        title: 'This invite cannot be accepted yet',
        body: failure.message,
        next: 'Revoke your own pending invites first, then open this link again.',
      }
    case 'other':
      return {
        title: 'The invite could not be accepted',
        body:
          failure.message ||
          'The invite could not be loaded. Open the link from your email again.',
      }
  }
}

export interface InviteFailureNoticeProps {
  failure: AcceptFailure
  token?: string
  onSignOut?: () => void
  onBackToSignIn?: () => void
}

export function InviteFailureNotice({
  failure,
  token,
  onSignOut,
  onBackToSignIn,
}: InviteFailureNoticeProps) {
  const copy = failureCopy(failure)
  return (
    <div role="alert" className="ob-auth__failure">
      <span aria-hidden className="ob-auth__failure-icon">
        <Warning size={16} />
      </span>
      <div className="ob-settings-stack ob-settings-stack--tight">
        <p className="ob-settings-item">{copy.title}</p>
        <p className="ob-settings-muted">{copy.body}</p>
        {copy.next ? <p className="ob-settings-muted">{copy.next}</p> : null}
      </div>
      <div className="ob-settings-inline">
        {onSignOut ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onSignOut}
          >
            Sign out and switch account
          </Button>
        ) : null}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onBackToSignIn}
        >
          Back to sign in
        </Button>
      </div>
      {copy.newInvite ? (
        <p className="ob-settings-caption">
          Ask your administrator for a new invite.
        </p>
      ) : null}
      <span className="ob-sr">{token ? `Invite token ${token}` : ''}</span>
    </div>
  )
}

export interface AcceptInviteRouteViewProps {
  embedded?: boolean
  platform?: 'web' | 'desktop'
  token?: string
  signedIn?: boolean
  sessionEmail?: string
  checking?: boolean
  preview?: InvitePreview | null
  previewError?: boolean
  registrationPending?: boolean
  failure?: AcceptFailure | null
  submitting?: boolean
  onAccept?: () => void | Promise<void>
  onRegister?: (input: {
    name: string
    email: string
    password: string
    pendingOrganisationName?: string
  }) => void | Promise<void>
  onSignOut?: () => void
  onRequestAccess?: () => void
  onSignIn?: () => void
  onBackToSignIn?: () => void
  onResendVerification?: (
    email: string,
    callbackURL?: string,
  ) =>
    | Promise<{ ok: boolean; message?: string }>
    | { ok: boolean; message?: string }
}

export function AcceptInviteRouteView({
  embedded = false,
  platform = 'web',
  token,
  signedIn = false,
  preview = null,
  checking = false,
  previewError = false,
  registrationPending = false,
  failure = null,
  submitting = false,
  onAccept,
  onRegister,
  onSignOut,
  onRequestAccess,
  onSignIn,
  onBackToSignIn,
  onResendVerification,
}: AcceptInviteRouteViewProps) {
  const [submittingLocal, setSubmittingLocal] = useState(false)
  const hasToken = token !== undefined && token.length > 0
  const pageFailure: AcceptFailure | null = !hasToken
    ? { kind: 'missing_token' }
    : failure
  const signedOutPreview = !signedIn && preview ? preview : null
  const registerEmail =
    signedOutPreview?.canRegister && signedOutPreview.invitedEmail
      ? signedOutPreview.invitedEmail
      : null
  const requiresSignIn = signedOutPreview?.hasAccount || registrationPending
  const differentEmail =
    signedIn && preview && preview.matchesSessionEmail === false
  const showAccept =
    signedIn &&
    Boolean(preview) &&
    hasToken &&
    !differentEmail &&
    !failure &&
    !checking &&
    !previewError

  async function handleAccept() {
    setSubmittingLocal(true)
    try {
      await onAccept?.()
    } finally {
      setSubmittingLocal(false)
    }
  }

  const busy = submitting || submittingLocal

  return (
    <AuthLayout
      embedded={embedded}
      footnote="Invitations can be accepted once and expire after 7 days."
    >
      <AuthHeading
        title={
          registerEmail && signedOutPreview
            ? `Join ${signedOutPreview.organisationName}`
            : 'Accept organisation invite'
        }
        description={
          registerEmail && signedOutPreview
            ? `${signedOutPreview.invitedByName} invited you`
            : preview
              ? `Join ${preview.organisationName}. ${preview.invitedByName} invited you to join this organisation.`
              : ''
        }
      />

      <AuthCard>
        {checking ? (
          <p className="ob-settings-muted">Checking this invite…</p>
        ) : pageFailure ? (
          <InviteFailureNotice
            failure={pageFailure}
            token={token}
            onSignOut={onSignOut}
            onBackToSignIn={onBackToSignIn}
          />
        ) : previewError ? (
          <InviteFailureNotice
            failure={{
              kind: 'other',
              message: 'The invite could not be loaded.',
            }}
            token={token}
            onBackToSignIn={onBackToSignIn}
          />
        ) : signedOutPreview && requiresSignIn ? (
          <Button size="lg" className="ob-auth__submit" onClick={onSignIn}>
            Sign in to accept
          </Button>
        ) : registerEmail && signedOutPreview ? (
          platform === 'web' ? (
            <AccountSetupForm
              key={token ?? 'invite'}
              approvedEmail={registerEmail}
              inviteMode
              onCreate={onRegister}
            />
          ) : (
            <Button size="lg" className="ob-auth__submit" onClick={onSignIn}>
              Create account on the web
            </Button>
          )
        ) : signedOutPreview ? (
          <>
            <p className="ob-auth__copy">
              Obiter accounts are opened to verified people only. Request access
              with the address this invite was sent to, then open the invite
              link again once your access is confirmed.
            </p>
            <Button
              size="lg"
              className="ob-auth__submit"
              onClick={onRequestAccess}
            >
              Request access
            </Button>
            <p className="ob-settings-caption ob-auth__center">
              Already have an account?{' '}
              <button
                type="button"
                className="ob-auth__link ob-auth__link--strong"
                onClick={onSignIn}
              >
                Sign in
              </button>
            </p>
          </>
        ) : (
          <>
            {differentEmail ? (
              <InviteFailureNotice
                failure={{ kind: 'wrong_email' }}
                token={token}
                onSignOut={onSignOut}
                onBackToSignIn={onBackToSignIn}
              />
            ) : null}
            {failure?.kind === 'unverified' && preview?.invitedEmail ? (
              <ResendVerificationControl
                email={preview.invitedEmail}
                callbackURL={token}
                onResend={onResendVerification}
              />
            ) : null}
            {showAccept ? (
              <Button
                type="button"
                size="lg"
                loading={busy}
                onClick={() => void handleAccept()}
                className="ob-auth__submit"
              >
                Accept invite
              </Button>
            ) : null}
          </>
        )}
      </AuthCard>
    </AuthLayout>
  )
}
