import type { ReactNode } from 'react'
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '../primitives/menu'
import { Skeleton } from '../primitives/skeleton'
import { cn } from '../lib/cn'
import type { AccountUser, AppPlatform, ShellAccountActions } from './types'

export function initialsOf(name: string) {
  const words = name
    .split(/\s+/)
    .map((word) => [...word].filter((char) => /\p{L}/u.test(char)).join(''))
    .filter(Boolean)
  const first = words[0]?.[0] ?? '?'
  const last = words.length > 1 ? words[words.length - 1][0] : ''
  return `${first}${last}`.toUpperCase()
}

function accountContext(user: AccountUser) {
  const role = user.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : null
  return [role, user.organisationName].filter(Boolean).join(' · ')
}

export function AccountMenu({
  user,
  platform = 'web',
  actions = {},
  loading = false,
  className,
}: {
  user?: AccountUser | null
  platform?: AppPlatform
  actions?: ShellAccountActions
  loading?: boolean
  className?: string
}) {
  if (loading || !user) {
    return <Skeleton className={cn('ob-shell-account__skeleton', className)} />
  }
  const initials = initialsOf(user.name)
  const context = accountContext(user)
  return (
    <Menu>
      <MenuTrigger
        aria-label={`Account menu, ${initials} (${user.name})`}
        className={cn('ob-shell-account__trigger', className)}
      >
        {initials}
      </MenuTrigger>
      <MenuContent aria-label="Account" className="ob-shell-account__menu">
        <div role="presentation" className="ob-shell-account__profile">
          <p className="ob-shell-account__name">{user.name}</p>
          <p className="ob-shell-account__email">{user.email}</p>
          {context ? (
            <p className="ob-shell-account__context">{context}</p>
          ) : null}
        </div>
        <MenuSeparator />
        <MenuItem onClick={actions.onAccountSettings}>
          Account settings
        </MenuItem>
        <MenuItem onClick={actions.onSendFeedback}>Send feedback</MenuItem>
        <MenuItem onClick={actions.onWelcomeGuide}>Welcome guide</MenuItem>
        <MenuItem onClick={actions.onSignOut}>Sign out</MenuItem>
        <p role="presentation" className="ob-shell-account__platform">
          Obiter · {platform === 'desktop' ? 'Desktop' : 'Web'}
        </p>
      </MenuContent>
    </Menu>
  )
}
