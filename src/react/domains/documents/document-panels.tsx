import type { ReactNode } from 'react'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { Notice } from '../../primitives/notice'
import { StatusDot, type StatusTone } from '../../primitives/status-dot'
import { cn } from '../../lib/cn'
import { ArrowCounterClockwise, FileText } from '../../icons'
import { formatBytes } from './redaction/span-copy'
import type { SpanCategory } from './redaction/types'

type HeadingLevel = 2 | 3 | 4

function Heading({
  level,
  id,
  className,
  children,
}: {
  level: HeadingLevel
  id?: string
  className?: string
  children: ReactNode
}) {
  const Tag = (level === 2 ? 'h2' : level === 4 ? 'h4' : 'h3') as
    'h2' | 'h3' | 'h4'
  return (
    <Tag id={id} className={className}>
      {children}
    </Tag>
  )
}

export interface DocumentTitleProps {
  title: string
  fileName?: string
  versionLabel?: string
  status?: { label: string; tone?: StatusTone }
  titleAs?: 'h2' | 'h3' | 'p'
  className?: string
}

export function DocumentTitle({
  title,
  fileName,
  versionLabel,
  status,
  titleAs = 'h3',
  className,
}: DocumentTitleProps) {
  const Title = titleAs === 'p' ? 'p' : titleAs === 'h2' ? 'h2' : 'h3'
  return (
    <div className={cn('ob-doc-title', className)}>
      <div className="ob-doc-title__row">
        <Title className="ob-doc-title__name">{title}</Title>
        {versionLabel ? <Badge tone="neutral">{versionLabel}</Badge> : null}
        {status ? (
          <StatusDot tone={status.tone ?? 'neutral'}>{status.label}</StatusDot>
        ) : null}
      </div>
      {fileName ? <p className="ob-doc-title__file">{fileName}</p> : null}
    </div>
  )
}

export interface DocumentInfoPanelProps {
  file: {
    name: string
    kind: string
    version: string
    pages: number
    sizeBytes?: number
    updated?: string
    sha256?: string
    author?: string
    status?: string
  }
  headingLevel?: HeadingLevel
  className?: string
}

export function DocumentInfoPanel({
  file,
  headingLevel = 3,
  className,
}: DocumentInfoPanelProps) {
  return (
    <section
      className={cn('ob-doc-panel', className)}
      aria-label="Document information"
    >
      <Heading level={headingLevel} className="ob-doc-panel__title">
        Document information
      </Heading>
      <dl className="ob-doc-details">
        <div>
          <dt>File</dt>
          <dd>{file.name}</dd>
        </div>
        <div>
          <dt>Type</dt>
          <dd>{file.kind}</dd>
        </div>
        <div>
          <dt>Version</dt>
          <dd>{file.version}</dd>
        </div>
        <div>
          <dt>Pages</dt>
          <dd>{file.pages}</dd>
        </div>
        {file.sizeBytes !== undefined ? (
          <div>
            <dt>Size</dt>
            <dd>{formatBytes(file.sizeBytes)}</dd>
          </div>
        ) : null}
        {file.updated ? (
          <div>
            <dt>Updated</dt>
            <dd>{file.updated}</dd>
          </div>
        ) : null}
        {file.author ? (
          <div>
            <dt>Last edited by</dt>
            <dd>{file.author}</dd>
          </div>
        ) : null}
        {file.status ? (
          <div>
            <dt>Status</dt>
            <dd>{file.status}</dd>
          </div>
        ) : null}
        {file.sha256 ? (
          <div>
            <dt>SHA-256</dt>
            <dd className="ob-doc-mono">{file.sha256}</dd>
          </div>
        ) : null}
      </dl>
    </section>
  )
}

export interface RestoreVersionButtonProps {
  onRestore?: () => void
  restoring?: boolean
  disabled?: boolean
  label?: string
  className?: string
}

export function RestoreVersionButton({
  onRestore,
  restoring = false,
  disabled = false,
  label = 'Restore version',
  className,
}: RestoreVersionButtonProps) {
  return (
    <Button
      variant="secondary"
      size="sm"
      className={className}
      loading={restoring}
      disabled={disabled || restoring || !onRestore}
      onClick={onRestore}
      iconStart={<ArrowCounterClockwise size={14} aria-hidden="true" />}
    >
      {label}
    </Button>
  )
}

export interface VersionSummaryProps {
  label: string
  time: string
  author?: string
  current?: boolean
  detail?: string
  action?: ReactNode
  className?: string
}

export function VersionSummary({
  label,
  time,
  author,
  current = false,
  detail,
  action,
  className,
}: VersionSummaryProps) {
  return (
    <li className={cn('ob-doc-version', className)} data-current={current}>
      <div className="ob-doc-version__main">
        <div className="ob-doc-version__top">
          <span className="ob-doc-version__label">{label}</span>
          {current ? <Badge tone="brand">Current</Badge> : null}
        </div>
        <p className="ob-doc-version__meta">
          {time}
          {author ? ` · ${author}` : ''}
        </p>
        {detail ? <p className="ob-doc-version__detail">{detail}</p> : null}
      </div>
      {action ? <div className="ob-doc-version__action">{action}</div> : null}
    </li>
  )
}

export interface DocumentVersionRecord {
  id: string
  label: string
  time: string
  author?: string
  current?: boolean
  detail?: string
}

export interface DocumentHistoryTabProps {
  versions: readonly DocumentVersionRecord[]
  onRestore?: (versionId: string) => void
  restoringId?: string | null
  headingLevel?: HeadingLevel
  className?: string
}

export function DocumentHistoryTab({
  versions,
  onRestore,
  restoringId = null,
  headingLevel = 3,
  className,
}: DocumentHistoryTabProps) {
  return (
    <section
      className={cn('ob-doc-panel', className)}
      aria-label="Version history"
    >
      <Heading level={headingLevel} className="ob-doc-panel__title">
        Version history
      </Heading>
      <ol className="ob-doc-version-list">
        {versions.map((version) => (
          <VersionSummary
            key={version.id}
            label={version.label}
            time={version.time}
            author={version.author}
            current={version.current}
            detail={version.detail}
            action={
              !version.current && onRestore ? (
                <RestoreVersionButton
                  restoring={restoringId === version.id}
                  disabled={restoringId !== null && restoringId !== version.id}
                  onRestore={() => onRestore(version.id)}
                />
              ) : null
            }
          />
        ))}
      </ol>
    </section>
  )
}

export interface LegalCheck {
  id: string
  label: string
  detail: string
  status: 'pass' | 'warning' | 'error' | 'pending'
}

const checkTone: Record<LegalCheck['status'], StatusTone> = {
  pass: 'success',
  warning: 'warning',
  error: 'danger',
  pending: 'neutral',
}

const checkLabel: Record<LegalCheck['status'], string> = {
  pass: 'Passed',
  warning: 'Check',
  error: 'Failed',
  pending: 'Not run',
}

export interface LegalChecksPanelProps {
  checks: readonly LegalCheck[]
  title?: string
  onRunCheck?: () => void
  running?: boolean
  headingLevel?: HeadingLevel
  className?: string
}

export function LegalChecksPanel({
  checks,
  title = 'Legal checks',
  onRunCheck,
  running = false,
  headingLevel = 3,
  className,
}: LegalChecksPanelProps) {
  return (
    <section className={cn('ob-doc-panel', className)} aria-label={title}>
      <div className="ob-doc-panel__head">
        <Heading level={headingLevel} className="ob-doc-panel__title">
          {title}
        </Heading>
        {onRunCheck ? (
          <Button
            variant="secondary"
            size="sm"
            loading={running}
            onClick={onRunCheck}
          >
            {running ? 'Checking…' : 'Run checks'}
          </Button>
        ) : null}
      </div>
      <ul className="ob-doc-check-list">
        {checks.map((check) => (
          <li key={check.id} className="ob-doc-check">
            <StatusDot tone={checkTone[check.status]}>
              {checkLabel[check.status]}
            </StatusDot>
            <div className="ob-doc-check__body">
              <p className="ob-doc-check__label">{check.label}</p>
              <p className="ob-doc-check__detail">{check.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export interface DocumentAuthority {
  id: string
  citation: string
  title: string
  note?: string
  category?: SpanCategory
}

export interface DocumentAuthoritiesPanelProps {
  authorities: readonly DocumentAuthority[]
  title?: string
  onOpen?: (authorityId: string) => void
  headingLevel?: HeadingLevel
  className?: string
}

export function DocumentAuthoritiesPanel({
  authorities,
  title = 'Authorities cited',
  onOpen,
  headingLevel = 3,
  className,
}: DocumentAuthoritiesPanelProps) {
  return (
    <section className={cn('ob-doc-panel', className)} aria-label={title}>
      <Heading level={headingLevel} className="ob-doc-panel__title">
        {title}
      </Heading>
      {authorities.length === 0 ? (
        <p className="ob-doc-panel__empty">
          <FileText size={14} aria-hidden="true" /> No authorities are cited in
          this document.
        </p>
      ) : (
        <ul className="ob-doc-authority-list">
          {authorities.map((authority) => (
            <li key={authority.id} className="ob-doc-authority">
              {onOpen ? (
                <button
                  type="button"
                  className="ob-doc-authority__button"
                  onClick={() => onOpen(authority.id)}
                >
                  <span className="ob-doc-authority__citation">
                    {authority.citation}
                  </span>
                  <span className="ob-doc-authority__title">
                    {authority.title}
                  </span>
                  {authority.note ? (
                    <span className="ob-doc-authority__note">
                      {authority.note}
                    </span>
                  ) : null}
                </button>
              ) : (
                <div className="ob-doc-authority__button">
                  <span className="ob-doc-authority__citation">
                    {authority.citation}
                  </span>
                  <span className="ob-doc-authority__title">
                    {authority.title}
                  </span>
                  {authority.note ? (
                    <span className="ob-doc-authority__note">
                      {authority.note}
                    </span>
                  ) : null}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export interface PresencePerson {
  id: string
  name: string
  initials: string
  tone?: 1 | 2 | 3 | 4 | 5 | 6
}

export interface PresenceAvatarsProps {
  people: readonly PresencePerson[]
  label?: string
  className?: string
}

export function PresenceAvatars({
  people,
  label = 'Reviewers present',
  className,
}: PresenceAvatarsProps) {
  if (people.length === 0) return null
  return (
    <ul className={cn('ob-presence-group', className)} aria-label={label}>
      {people.map((person) => (
        <li key={person.id}>
          <span
            role="img"
            aria-label={person.name}
            title={person.name}
            data-tone={person.tone ?? 1}
            className="ob-presence-avatar"
          >
            {person.initials}
          </span>
        </li>
      ))}
    </ul>
  )
}

export interface SaveBanner {
  id: string
  tone: 'info' | 'success' | 'warning' | 'danger'
  title?: string
  message: string
  action?: ReactNode
}

export interface DocumentSaveBannersProps {
  banners: readonly SaveBanner[]
  className?: string
}

export function DocumentSaveBanners({
  banners,
  className,
}: DocumentSaveBannersProps) {
  if (banners.length === 0) return null
  return (
    <div className={cn('ob-doc-banners', className)}>
      {banners.map((banner) => (
        <Notice
          key={banner.id}
          tone={banner.tone}
          title={banner.title}
          action={banner.action}
        >
          <p>{banner.message}</p>
        </Notice>
      ))}
    </div>
  )
}
