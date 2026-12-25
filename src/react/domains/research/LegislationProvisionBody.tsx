import { EmptyState } from '../../primitives/empty-state'
import { cn } from '../../lib/cn'
import { formatDate } from './format'
import { legislationStatusDisplay } from './legislation-helpers'
import { provisionHref } from './search-helpers'
import type { LegislationProvisionSubsection, LegislationStatus } from './types'

export interface LegislationProvisionBodyProps {
  provision: {
    legislationStatus: LegislationStatus
    officialUrl: string
    repealedFrom?: string
    notice?: string
    text?: string
    effectsCheckedAt?: string
    subsections?: LegislationProvisionSubsection[]
  }
  documentIdentity: string
  provisionLabel: string
  title: string
  heading?: string
  standalone?: boolean
  linkHref?: (labelPath: string) => string
  officialBaseUrl?: string
}

export function LegislationProvisionBody({
  provision,
  documentIdentity,
  provisionLabel,
  title,
  heading,
  standalone = false,
  linkHref,
  officialBaseUrl = 'https://www.legislation.gov.uk',
}: LegislationProvisionBodyProps) {
  const repealed = provision.legislationStatus === 'repealed'
  const withheld = provision.legislationStatus === 'amended_not_held'
  const status = legislationStatusDisplay(
    provision.legislationStatus,
    provision.repealedFrom,
  )
  const hrefFor =
    linkHref ??
    ((labelPath: string) => provisionHref({ documentIdentity, labelPath }))
  const resolvedOfficialBaseUrl = officialBaseUrl.replace(/\/+$/, '')
  return repealed ? (
    <div
      className="ob-research-provision__repealed"
      role="status"
      data-legislation-status="repealed"
    >
      <p className="ob-research-provision__repealed-title">{status.label}</p>
      <p className="ob-research-provision__repealed-text">{provision.notice}</p>
      <a
        className="ob-research-text-link"
        href={provision.officialUrl}
        target="_blank"
        rel="noreferrer noopener"
      >
        Read the official record
      </a>
    </div>
  ) : (
    <>
      {withheld ? (
        <div
          className="ob-research-provision__withheld"
          role="note"
          data-legislation-status="amended_not_held"
        >
          <p className="ob-research-provision__withheld-title">
            May not be up to date: changes not yet applied
          </p>
          <p className="ob-research-provision__withheld-text">
            {provision.notice}{' '}
            {provision.effectsCheckedAt
              ? `Changes last checked against legislation.gov.uk on ${formatDate(provision.effectsCheckedAt)}.`
              : 'Not yet checked for outstanding changes.'}
          </p>
          <a
            className="ob-research-text-link"
            href={provision.officialUrl}
            target="_blank"
            rel="noreferrer noopener"
          >
            Read the official revised version
          </a>
        </div>
      ) : null}
      {provision.text || provision.subsections ? (
        <article
          role="document"
          aria-label={[provisionLabel, heading, title]
            .filter(Boolean)
            .join(' ')}
          data-legislation-status={provision.legislationStatus}
          className={cn(
            'ob-research-provision__document',
            standalone && 'ob-research-provision__document--standalone',
          )}
        >
          {standalone && heading ? (
            <h2 className="ob-research-provision__heading">{heading}</h2>
          ) : null}
          {provision.text ? (
            <p className="ob-research-provision__text">{provision.text}</p>
          ) : null}
          {provision.subsections ? (
            <div className="ob-research-provision__subsections">
              {provision.subsections.map((subsection) => (
                <SubsectionNode
                  key={subsection.labelPath}
                  node={subsection}
                  documentIdentity={documentIdentity}
                  parentLabel={provisionLabel}
                  depth={0}
                  hrefFor={hrefFor}
                  officialBaseUrl={resolvedOfficialBaseUrl}
                />
              ))}
            </div>
          ) : null}
        </article>
      ) : withheld ? null : (
        <EmptyState
          title="No provision text"
          body="No wording is held for this provision."
        />
      )}
    </>
  )
}

function SubsectionNode({
  node,
  documentIdentity,
  parentLabel,
  depth,
  hrefFor,
  officialBaseUrl,
}: {
  node: LegislationProvisionSubsection
  documentIdentity: string
  parentLabel: string
  depth: number
  hrefFor: (labelPath: string) => string
  officialBaseUrl: string
}) {
  const label = node.label.startsWith(parentLabel)
    ? node.label.slice(parentLabel.length).trim()
    : node.label
  const withheld = node.legislationStatus === 'amended_not_held'
  const repealed = node.legislationStatus === 'repealed'
  const versionNote = node.versionNote ? (
    <span className="ob-research-provision__version-note">
      {node.versionNote}.
    </span>
  ) : null
  return (
    <div
      className={cn(
        'ob-research-provision__subsection',
        depth > 0 && 'ob-research-provision__subsection--nested',
      )}
    >
      <p className="ob-research-provision__subsection-row">
        <a
          href={hrefFor(node.labelPath)}
          aria-label={`${node.label} of this provision`}
          title={node.label}
          className="ob-research-provision__subsection-label"
        >
          {label}
        </a>
        {repealed ? (
          <span className="ob-research-provision__subsection-muted">
            {versionNote}
            {legislationStatusDisplay('repealed', node.repealedFrom).label}.
          </span>
        ) : withheld ? (
          <span className="ob-research-provision__subsection-text">
            {versionNote}
            <span className="ob-research-provision__subsection-warning">
              May not be up to date.
            </span>
            {node.text ? `${node.text} ` : null}
            <a
              className="ob-research-provision__subsection-official"
              href={`${officialBaseUrl}/${documentIdentity}/${node.labelPath}`}
              target="_blank"
              rel="noreferrer noopener"
            >
              Official version
            </a>
          </span>
        ) : (
          <span className="ob-research-provision__subsection-text">
            {versionNote}
            {node.text ?? 'No stored wording for this level.'}
          </span>
        )}
      </p>
      {node.children.map((child) => (
        <SubsectionNode
          key={child.labelPath}
          node={child}
          documentIdentity={documentIdentity}
          parentLabel={node.label}
          depth={depth + 1}
          hrefFor={hrefFor}
          officialBaseUrl={officialBaseUrl}
        />
      ))}
    </div>
  )
}
