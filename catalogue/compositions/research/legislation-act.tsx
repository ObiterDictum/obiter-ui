import { Card, CardBody } from '@obiter/ui'
import {
  AuthorityMapButton,
  LegislationActReader,
  SourcePageLinks,
  formatDate,
  legislationCheckedLabel,
  sourceNameForUrl,
} from '@obiter/ui/research'
import { PageScaffold } from '@obiter/ui/shell'
import { syntheticAct, syntheticActProvisions } from './data'

export function LegislationActComposition() {
  const act = syntheticAct
  const sourceName = sourceNameForUrl(act.sourceUrl)
  return (
    <PageScaffold
      eyebrow="UK Public General Acts"
      title={act.title}
      description={
        <span className="ob-research-case-meta">
          <span>{act.chapter}</span>
          <span aria-hidden>·</span>
          <span>{act.extent ? act.extent : 'Extent not recorded'}</span>
          <span aria-hidden>·</span>
          <span>
            {act.totalCount} {act.totalCount === 1 ? 'provision' : 'provisions'}
          </span>
          <span aria-hidden>·</span>
          <span>{legislationCheckedLabel(act)}</span>
        </span>
      }
      actions={
        <>
          <AuthorityMapButton
            target={{ statute: act.identity, title: act.title }}
            state={{
              status: 'ready',
              content: (
                <p className="ob-research-authority-dialog__text">
                  Synthetic map: {act.title} sits above the duties of public
                  authorities and reviews and appeals.
                </p>
              ),
            }}
          />
          <SourcePageLinks sourceUrl={act.officialUrl} backHref="#search" />
        </>
      }
    >
      <div className="ob-research-legislation-details">
        <p className="ob-research-legislation-note">
          Source{' '}
          <a
            href={act.officialUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="ob-research-text-link"
          >
            {sourceName}
          </a>
          {' · '}
          {act.acquiredAt
            ? `Retrieved ${formatDate(act.acquiredAt)}`
            : 'Retrieval date not recorded'}
          {act.enactmentDate
            ? ` · Royal Assent ${formatDate(act.enactmentDate)}`
            : ''}
        </p>
        <p className="ob-research-legislation-note">
          Check legislation.gov.uk before relying on the stored version.
        </p>
        {act.withheldCount > 0 ? (
          <p className="ob-research-legislation-note ob-research-legislation-note--warning">
            {act.withheldCount} of {act.totalCount} provisions may not be up to
            date: changes are recorded on legislation.gov.uk but not yet
            applied. Their stored wording is marked, with a link to the official
            revised version.
          </p>
        ) : null}
        <LegendNote />
      </div>
      <LegislationActReader
        key={act.identity}
        act={act}
        provisions={syntheticActProvisions}
        officialBaseUrl="https://legislation.example"
        linkHref={(labelPath) =>
          labelPath === 'section/7' ? '#legislation-provision' : '#legislation'
        }
      />
    </PageScaffold>
  )
}

function LegendNote() {
  return (
    <Card>
      <CardBody className="ob-research-notices__card">
        <p className="ob-research-legislation-note">
          Synthetic Act fixture: every provision, date and party name is
          invented for the catalogue.
        </p>
      </CardBody>
    </Card>
  )
}
