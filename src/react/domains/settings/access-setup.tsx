import type { ReactNode } from 'react'
import { AccountSetupForm } from './account-setup-form'
import { AuthHeading, AuthLayout } from './auth-layout'

export interface AccessSetupRouteViewProps {
  status?: 'checking' | 'verified' | 'invalid'
  embedded?: boolean
  approvedEmail?: string
  onCreate?: (input: {
    name: string
    email: string
    password: string
    pendingOrganisationName?: string
  }) => void | Promise<void>
  children?: ReactNode
}

export function AccessSetupRouteView({
  status = 'verified',
  embedded = false,
  approvedEmail,
  onCreate,
  children,
}: AccessSetupRouteViewProps) {
  return (
    <AuthLayout
      embedded={embedded}
      footnote="Need help? Reply to your approval email."
    >
      <AuthHeading
        title="Set up your account"
        description="Create your Obiter account with your approved email address."
      />
      {status === 'verified' ? (
        (children ?? (
          <AccountSetupForm approvedEmail={approvedEmail} onCreate={onCreate} />
        ))
      ) : (
        <p role="status" className="ob-auth__status">
          {status === 'checking'
            ? 'Checking your setup link…'
            : 'This link is invalid, expired or already used. Request a new access link.'}
        </p>
      )}
    </AuthLayout>
  )
}
