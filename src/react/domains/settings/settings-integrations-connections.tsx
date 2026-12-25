import { useState } from 'react'
import {
  Link as LinkIcon,
  Lock,
  Plus,
  ShieldCheck,
  Trash,
  User,
  Users,
  Warning,
} from '../../icons'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { Card, CardBody, CardHead } from '../../primitives/card'
import { Switch } from '../../primitives/switch'
import {
  ConnectIntegrationForm,
  LinkIdentityForm,
  PLATFORM_LABELS,
  providerLabel,
} from './settings-integrations-connections-forms'
import { ErrorNotice } from './settings-fields'
import type {
  ChannelIdentity,
  IntegrationConnection,
  IntegrationConnectionScope,
} from './types'

function hasGatedWritePolicy(connection: IntegrationConnection): boolean {
  return Object.values(connection.toolPolicy).some((allowed) => !allowed)
}

export interface GovernedConnectionsPanelProps {
  connections?: readonly IntegrationConnection[]
  identities?: readonly ChannelIdentity[]
  loading?: boolean
  error?: string | null
  canManage?: boolean
  pending?: boolean
  onUpdatePolicy?: (
    connectionId: string,
    readOnlyOverride: boolean,
  ) => void | Promise<void>
  onRevokeConnection?: (connectionId: string) => void | Promise<void>
  onCreateConnection?: (input: {
    provider: string
    scope: IntegrationConnectionScope
    displayLabel: string
    credentials: { token: string; endpoint?: string }
    readOnlyOverride: boolean
  }) => void | Promise<void>
  onDeleteIdentity?: (identityId: string) => void | Promise<void>
  onCreateIdentity?: (
    input: Omit<ChannelIdentity, 'id'>,
  ) => void | Promise<void>
}

export function GovernedConnectionsPanel({
  connections = [],
  identities = [],
  loading = false,
  error = null,
  canManage = false,
  pending = false,
  onUpdatePolicy,
  onRevokeConnection,
  onCreateConnection,
  onDeleteIdentity,
  onCreateIdentity,
}: GovernedConnectionsPanelProps) {
  const [showForm, setShowForm] = useState(false)
  const [showIdentityForm, setShowIdentityForm] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  async function updatePolicy(connectionId: string, checked: boolean) {
    setActionError(null)
    try {
      await onUpdatePolicy?.(connectionId, checked)
    } catch {
      setActionError('Could not update connection policy.')
    }
  }

  async function revoke(connectionId: string) {
    setActionError(null)
    try {
      await onRevokeConnection?.(connectionId)
    } catch {
      setActionError('Could not revoke connection.')
    }
  }

  async function deleteIdentity(identityId: string) {
    setActionError(null)
    try {
      await onDeleteIdentity?.(identityId)
    } catch {
      setActionError('Could not unlink identity.')
    }
  }

  return (
    <div className="ob-settings-stack ob-settings-stack--loose">
      {error || actionError ? (
        <ErrorNotice message={actionError ?? error ?? ''} />
      ) : null}
      <Card className="ob-settings-card">
        <CardHead
          titleId="active-connections-heading"
          title={
            <span className="ob-settings-inline">
              <span>Active connections</span>
              <Badge tone="neutral">{connections.length}</Badge>
            </span>
          }
        >
          <Button
            size="sm"
            variant={showForm ? 'secondary' : 'primary'}
            onClick={() => setShowForm((open) => !open)}
          >
            <Plus size={14} aria-hidden />
            {showForm ? 'Close' : 'Connect'}
          </Button>
        </CardHead>
        <CardBody className="ob-settings-stack">
          <p className="ob-settings-muted">
            Governed connectors bind credentials per member or organisation.
            Read-only mode blocks write tools by default until explicitly
            lifted.
          </p>

          {showForm ? (
            <ConnectIntegrationForm
              canManage={canManage}
              pending={pending}
              onClose={() => setShowForm(false)}
              onCreate={onCreateConnection}
            />
          ) : null}

          {loading ? (
            <p className="ob-settings-subtle">Loading active connections…</p>
          ) : connections.length === 0 ? (
            <div className="ob-settings-empty">
              No governed connections configured yet. Use Connect to add
              Microsoft 365, Slack, IMAP/SMTP, or a custom MCP server.
            </div>
          ) : (
            <ul className="ob-settings-list ob-settings-list--bordered">
              {connections.map((connection) => {
                const lockedByRole = connection.scope === 'org' && !canManage
                const isRevoked = connection.status === 'revoked'
                const isDisabled = lockedByRole || isRevoked || pending
                const gatedWrites =
                  !connection.readOnlyOverride &&
                  hasGatedWritePolicy(connection)
                return (
                  <li key={connection.id} className="ob-integration-connection">
                    <div className="ob-settings-stack ob-settings-stack--tight">
                      <div className="ob-settings-inline">
                        <span className="ob-settings-card-title">
                          {connection.displayLabel}
                        </span>
                        <Badge
                          tone={
                            connection.scope === 'org' ? 'brand' : 'neutral'
                          }
                        >
                          {connection.scope === 'org' ? (
                            <Users size={12} aria-hidden />
                          ) : (
                            <User size={12} aria-hidden />
                          )}
                          {connection.scope === 'org'
                            ? 'Organisation'
                            : 'Personal'}
                        </Badge>
                        {connection.status === 'connected' ? (
                          <Badge
                            tone={
                              connection.readOnlyOverride
                                ? 'success'
                                : 'warning'
                            }
                          >
                            {connection.readOnlyOverride ? (
                              <Lock size={12} aria-hidden />
                            ) : (
                              <Warning size={12} aria-hidden />
                            )}
                            {connection.readOnlyOverride
                              ? 'Read-only'
                              : gatedWrites
                                ? 'Writes gated'
                                : 'Writes enabled'}
                          </Badge>
                        ) : (
                          <Badge
                            tone={
                              connection.status === 'error'
                                ? 'danger'
                                : 'neutral'
                            }
                          >
                            {connection.status === 'error'
                              ? 'Error'
                              : 'Revoked'}
                          </Badge>
                        )}
                      </div>
                      <p className="ob-settings-caption">
                        {providerLabel(connection.provider)}
                        {connection.hasCredentials
                          ? ' · Encrypted credentials stored'
                          : ' · Credentials wiped'}
                      </p>
                    </div>

                    <div className="ob-settings-inline">
                      <Switch
                        label={`Read-only mode for ${connection.displayLabel}`}
                        checked={connection.readOnlyOverride}
                        disabled={isDisabled}
                        onCheckedChange={(checked) =>
                          void updatePolicy(connection.id, checked)
                        }
                      >
                        {connection.readOnlyOverride
                          ? 'Read-only'
                          : 'Writes enabled'}
                      </Switch>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={isDisabled}
                        aria-label={`Revoke ${connection.displayLabel}`}
                        onClick={() => void revoke(connection.id)}
                      >
                        <Trash size={14} aria-hidden />
                        Revoke
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </CardBody>
      </Card>

      <Card className="ob-settings-card">
        <CardHead
          titleId="channel-identities-heading"
          title={
            <span className="ob-settings-inline">
              <span>Verified channel identities</span>
              <Badge tone="neutral">{identities.length}</Badge>
            </span>
          }
        >
          <Button
            size="sm"
            variant={showIdentityForm ? 'secondary' : 'primary'}
            onClick={() => setShowIdentityForm((open) => !open)}
          >
            <LinkIcon size={14} aria-hidden />
            {showIdentityForm ? 'Close' : 'Link identity'}
          </Button>
        </CardHead>
        <CardBody className="ob-settings-stack">
          <p className="ob-settings-muted">
            Link your Slack, Microsoft Teams, or Discord account so incoming
            channel requests bind strictly to your Obiter actor and fail closed
            for unverified senders.
          </p>

          {showIdentityForm ? (
            <LinkIdentityForm
              pending={pending}
              onClose={() => setShowIdentityForm(false)}
              onCreate={onCreateIdentity}
            />
          ) : null}

          {loading ? (
            <p className="ob-settings-subtle">
              Loading verified channel identities…
            </p>
          ) : identities.length === 0 ? (
            <div className="ob-settings-empty">
              No channel identities linked yet. Link your Slack, Microsoft
              Teams, or Discord handle to authorise channel-triggered actions.
            </div>
          ) : (
            <ul className="ob-settings-list ob-settings-list--bordered">
              {identities.map((identity) => (
                <li key={identity.id} className="ob-integration-identity">
                  <div className="ob-settings-stack ob-settings-stack--tight">
                    <div className="ob-settings-inline">
                      <Badge tone="brand">
                        {PLATFORM_LABELS[identity.platform]}
                      </Badge>
                      <span className="ob-settings-card-title">
                        {identity.externalHandle}
                      </span>
                      <Badge tone="success">
                        <ShieldCheck size={12} aria-hidden />
                        Verified
                      </Badge>
                    </div>
                    <p className="ob-settings-caption ob-settings-mono">
                      Tenant {identity.externalTenantId} · User{' '}
                      {identity.externalUserId}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={pending}
                    aria-label={`Unlink ${identity.externalHandle}`}
                    onClick={() => void deleteIdentity(identity.id)}
                  >
                    <Trash size={14} aria-hidden />
                    Unlink
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
