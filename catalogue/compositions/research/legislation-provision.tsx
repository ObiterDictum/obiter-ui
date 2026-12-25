import { useState } from 'react'
import { Card, CardBody, CardHead, StatusDot } from '@obiter/ui'
import {
  AuthorityMapButton,
  LegislationProvisionBody,
  SourceActions,
  SourcePageLinks,
  formatDate,
  legislationCheckedLabel,
  legislationStatusDisplay,
  sourceNameForUrl,
} from '@obiter/ui/research'
import { PageScaffold } from '@obiter/ui/shell'
import { syntheticMatter, syntheticProvision } from './data'

export function LegislationProvisionComposition() {
  const [actionMessage, setActionMessage] = useState('')
  const provision = syntheticProvision
  const status = legislationStatusDisplay(
    provision.legislationStatus,
    provision.repealedFrom,
  )
  const sourceName = sourceNameForUrl(provision.sourceUrl)
  const checked = legislationCheckedLabel(provision)
  return (
    <PageScaffold
      eyebrow="UK Public General Acts"
      title={`${provision.provisionLabel} · ${provision.title}`}
      description={
        <span className="ob-research-case-meta">
          <span>
            {provision.extent ? provision.extent : 'Extent not recorded'}
          </span>
          {provision.versionNote ? (
            <>
              <span aria-hidden>·</span>
              <span>{provision.versionNote}</span>
            </>
          ) : null}
          <span aria-hidden>·</span>
          <StatusDot tone={status.tone}>{status.label}</StatusDot>
          <span aria-hidden>·</span>
          <span>{checked}</span>
        </span>
      }
      actions={
        <>
          <AuthorityMapButton
            target={{
              statute: provision.documentIdentity,
              title: provision.title,
            }}
            state={{
              status: 'ready',
              content: (
                <p className="ob-research-authority-dialog__text">
                  Synthetic map: {provision.provisionLabel} connects to the
                  review period and the duty to give reasons.
                </p>
              ),
            }}
          />
          <SourceActions
            source={{
              kind: 'legislation',
              sourceId: `${provision.documentIdentity}/${provision.labelPath}`,
              title: provision.title,
              citation: provision.provisionLabel,
              sourceUrl: provision.officialUrl,
            }}
            matters={[syntheticMatter]}
            targets={[
              {
                documentId: 'doc-statement-of-case',
                filename: 'Statement of case — draft.docx',
                matterName: syntheticMatter.name,
                canEdit: true,
                fileType: 'docx',
              },
            ]}
            onSaveToMatter={(matterId) =>
              setActionMessage(
                `Saved the synthetic provision to ${matterId === syntheticMatter.id ? syntheticMatter.name : matterId}.`,
              )
            }
            onCiteInDocument={(target) =>
              setActionMessage(`Cited in ${target.filename}.`)
            }
          />
          <SourcePageLinks
            sourceUrl={provision.officialUrl}
            backHref="#search"
          />
        </>
      }
    >
      {actionMessage ? (
        <p role="status" className="ob-research-section-panel__note">
          {actionMessage}
        </p>
      ) : null}
      <div className="ob-research-research-layout">
        <section className="ob-research-research-layout__main">
          <LegislationProvisionBody
            provision={provision}
            documentIdentity={provision.documentIdentity}
            provisionLabel={provision.provisionLabel}
            title={provision.title}
            heading={provision.heading}
            standalone
            linkHref={() => '#legislation-provision'}
            officialBaseUrl="https://legislation.example"
          />
          <p className="ob-research-preview__caption">
            {provision.title}, {provision.provisionLabel} · source: {sourceName}{' '}
            · {checked}.
          </p>
          {provision.amendments ? (
            <AmendmentHistory
              history={provision.amendments}
              provisionLabel={provision.provisionLabel}
              officialUrl={provision.officialUrl}
            />
          ) : null}
        </section>
        <aside
          aria-label="Provision details"
          className="ob-research-research-layout__side"
        >
          <Card>
            <CardHead title="Provision details" />
            <CardBody>
              <dl className="ob-research-case-details">
                <dt>Act</dt>
                <dd>{provision.title}</dd>
                <dt>Provision</dt>
                <dd>{provision.provisionLabel}</dd>
                <dt>Extent</dt>
                <dd>
                  {provision.extent ? provision.extent : 'Extent not recorded'}
                </dd>
                <dt>Status</dt>
                <dd>
                  <StatusDot tone={status.tone}>{status.label}</StatusDot>
                </dd>
                <dt>Source</dt>
                <dd className="ob-research-case-details__source">
                  <a
                    href={provision.officialUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="ob-research-text-link"
                  >
                    {sourceName}
                  </a>
                  <span className="ob-research-case-details__meta">
                    {provision.acquiredAt
                      ? `Retrieved ${formatDate(provision.acquiredAt)}`
                      : 'Retrieval date not recorded'}
                  </span>
                </dd>
              </dl>
              <div className="ob-research-legislation-note ob-research-legislation-note--warning">
                <p className="ob-research-legislation-note">{checked}</p>
                <p className="ob-research-legislation-note">
                  Check legislation.gov.uk before relying on the text. This page
                  shows the stored version, not a guarantee that later
                  amendments are incorporated.
                </p>
              </div>
            </CardBody>
          </Card>
        </aside>
      </div>
    </PageScaffold>
  )
}

function amendmentTiming(amendment: {
  prospective?: boolean | null
  inForceDate?: string | null
  applied?: boolean | null
}) {
  if (amendment.prospective) return 'Prospective'
  if (amendment.inForceDate) {
    const date = formatDate(amendment.inForceDate)
    return amendment.applied === false
      ? `In force ${date}, not yet applied to the text`
      : `In force ${date}`
  }
  return amendment.applied === false ? 'Not yet applied to the text' : null
}

function AmendmentHistory({
  history,
  provisionLabel,
  officialUrl,
}: {
  history: NonNullable<typeof syntheticProvision.amendments>
  provisionLabel: string
  officialUrl: string
}) {
  return (
    <Card aria-label="History of this provision">
      <CardHead title="History">
        <span className="ob-research-preview__caption">
          {history.items.length === 0
            ? 'No changes recorded'
            : `${String(history.items.length)}${history.truncated ? '+' : ''} ${
                history.items.length === 1 ? 'change' : 'changes'
              } recorded`}
        </span>
      </CardHead>
      <CardBody>
        {history.items.length === 0 ? (
          <p className="ob-research-legislation-note">
            No amendments, repeals or commencements of this provision are
            recorded.
          </p>
        ) : (
          <ol className="ob-research-amendment-list">
            {history.items.map((amendment) => {
              const timing = amendmentTiming(amendment)
              const changed =
                amendment.changedProvision &&
                amendment.changedProvision !== provisionLabel
                  ? amendment.changedProvision
                  : null
              const by = [
                amendment.affecting.citation,
                amendment.affecting.provision,
              ]
                .filter(Boolean)
                .join(' ')
              return (
                <li
                  key={amendment.id}
                  className="ob-research-amendment"
                  data-amendment-effect={amendment.effect}
                >
                  <p className="ob-research-amendment__effect">
                    {amendment.effect}
                    {changed ? (
                      <span className="ob-research-text-muted">
                        {' '}
                        · {changed}
                      </span>
                    ) : null}
                  </p>
                  <p className="ob-research-amendment__meta">
                    By{' '}
                    <a
                      href={amendment.affecting.officialUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="ob-research-text-link"
                    >
                      {by}
                    </a>
                    {timing ? <span> · {timing}</span> : null}
                  </p>
                </li>
              )
            })}
          </ol>
        )}
        {history.truncated ? (
          <p className="ob-research-preview__caption">
            Showing the most recent changes.{' '}
            <a
              href={officialUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="ob-research-text-link"
            >
              See the full record on legislation.gov.uk
            </a>
          </p>
        ) : null}
      </CardBody>
    </Card>
  )
}
