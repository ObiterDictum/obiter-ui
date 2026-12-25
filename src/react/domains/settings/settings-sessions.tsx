import { useState } from 'react'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '../../primitives/dialog'
import { Skeleton } from '../../primitives/skeleton'
import { Table, TBody, TD, TH, THead, TR } from '../../primitives/table'
import { formatDate, formatDateTime } from './format'
import { ErrorNotice, SectionHeading } from './settings-fields'
import type { SettingsSession } from './types'

export function describeUserAgent(userAgent: string | null): string {
  if (!userAgent) return 'Unknown device'
  const browser = /Electron|Obiter/.test(userAgent)
    ? 'Obiter'
    : /Edg\//.test(userAgent)
      ? 'Edge'
      : /Firefox\//.test(userAgent)
        ? 'Firefox'
        : /Chrome\//.test(userAgent) || /Chromium\//.test(userAgent)
          ? 'Chrome'
          : /Safari\//.test(userAgent)
            ? 'Safari'
            : 'Browser'
  const system = /Windows/.test(userAgent)
    ? 'Windows'
    : /Mac OS X|Macintosh/.test(userAgent)
      ? 'macOS'
      : /Android/.test(userAgent)
        ? 'Android'
        : /iPhone|iPad/.test(userAgent)
          ? 'iOS'
          : /Linux/.test(userAgent)
            ? 'Linux'
            : 'an unknown system'
  if (browser === 'Obiter') return 'Obiter desktop app'
  return `${browser} on ${system}`
}

export interface SignedInDevicesProps {
  sessions?: readonly SettingsSession[]
  currentSessionId?: string
  active?: boolean
  loading?: boolean
  error?: string | null
  onRevoke?: (token: string) => void | Promise<void>
  onRevokeOthers?: () => void | Promise<void>
}

export function SignedInDevices({
  sessions = [],
  currentSessionId,
  loading = false,
  error = null,
  onRevoke,
  onRevokeOthers,
}: SignedInDevicesProps) {
  const [confirming, setConfirming] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [pendingToken, setPendingToken] = useState<string | null>(null)
  const [pendingOthers, setPendingOthers] = useState(false)
  const others = sessions.filter((item) => item.id !== currentSessionId)

  async function signOut(token: string) {
    setActionError(null)
    setPendingToken(token)
    try {
      await onRevoke?.(token)
    } catch {
      setActionError('Could not sign out that device. Try again.')
    } finally {
      setPendingToken(null)
    }
  }

  async function signOutOthers() {
    setActionError(null)
    setPendingOthers(true)
    try {
      await onRevokeOthers?.()
      setConfirming(false)
    } catch {
      setActionError('Could not sign out the other devices. Try again.')
    } finally {
      setPendingOthers(false)
    }
  }

  return (
    <section aria-label="Signed-in devices" className="ob-settings-subsection">
      <SectionHeading
        id="settings-devices-heading"
        level="h2"
        title="Signed-in devices"
        description="Every browser and app signed in to your account."
      />
      {loading ? (
        <Skeleton className="ob-settings-skeleton" />
      ) : error ? (
        <ErrorNotice message={error} />
      ) : sessions.length > 0 ? (
        <>
          <div className="ob-settings-table-scroll">
            <Table>
              <THead>
                <TR>
                  <TH>Device</TH>
                  <TH>Signed in</TH>
                  <TH>Last used</TH>
                  <TH align="end">
                    <span className="ob-sr">Actions</span>
                  </TH>
                </TR>
              </THead>
              <TBody>
                {sessions.map((item) => (
                  <TR key={item.id}>
                    <TD>
                      <span className="ob-settings-inline">
                        <span className="ob-settings-cell-main">
                          {describeUserAgent(item.userAgent)}
                        </span>
                        {item.id === currentSessionId ? (
                          <Badge tone="brand">This device</Badge>
                        ) : null}
                      </span>
                    </TD>
                    <TD className="ob-settings-muted">
                      {formatDate(item.createdAt)}
                    </TD>
                    <TD className="ob-settings-muted">
                      {formatDateTime(item.updatedAt)}
                    </TD>
                    <TD className="ob-settings-cell-end">
                      {item.id === currentSessionId ? null : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          loading={pendingToken === item.token}
                          onClick={() => void signOut(item.token)}
                        >
                          Sign out
                        </Button>
                      )}
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </div>
          {actionError ? <ErrorNotice message={actionError} /> : null}
          {others.length > 0 ? (
            <div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setConfirming(true)}
              >
                Sign out of all other devices
              </Button>
            </div>
          ) : null}
        </>
      ) : (
        <p className="ob-settings-muted">No signed-in devices to show.</p>
      )}
      {confirming ? (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !pendingOthers) setConfirming(false)
          }}
        >
          <DialogContent size="sm">
            <DialogTitle>Sign out of all other devices</DialogTitle>
            <DialogDescription>
              Every other browser and app will be signed out of your account.
              This device stays signed in.
            </DialogDescription>
            {actionError ? <ErrorNotice message={actionError} /> : null}
            <DialogFooter>
              <DialogClose
                render={
                  <Button variant="secondary" disabled={pendingOthers}>
                    Cancel
                  </Button>
                }
              />
              <Button
                variant="danger"
                loading={pendingOthers}
                onClick={() => void signOutOthers()}
              >
                Sign out other devices
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
    </section>
  )
}
