import { Card, CardBody, CardFoot, CardHead } from '../../primitives/card'
import { StatusDot } from '../../primitives/status-dot'
import { Scales } from '../../icons'
import { ActSearchActions, ActSearchDetails } from './ActSearchDetails'
import { AuthorityMapButton } from './AuthorityMapButton'
import { FindCaseLawNotices } from './FindCaseLawNotices'
import {
  getReadableCourtLabel,
  isFindCaseLawSource,
  judgmentHref,
  provisionHref,
} from './search-helpers'
import {
  JudgmentExtractProvenance,
  LegislationExtractProvenance,
} from './SearchSnippet'
import { formatDate } from './format'
import {
  legislationCheckedLabel,
  legislationStatusDisplay,
} from './legislation-helpers'
import type { SearchResultRow } from './types'

export interface SearchPreviewProps {
  row: SearchResultRow | undefined
  embedded?: boolean
}

export function SearchPreview({ row, embedded = false }: SearchPreviewProps) {
  if (!row) {
    return (
      <Card aria-label="Result preview" className="ob-research-preview">
        {embedded ? null : <CardHead title="Preview" />}
        <CardBody
          className={
            embedded
              ? 'ob-research-preview__body'
              : 'ob-research-preview__body ob-research-preview__body--padded'
          }
        >
          <p className="ob-research-preview__note">
            Select a result to see the source text and where it came from.
          </p>
        </CardBody>
      </Card>
    )
  }
  return row.kind === 'judgment' ? (
    <JudgmentPreview row={row} embedded={embedded} />
  ) : (
    <LegislationPreview row={row} embedded={embedded} />
  )
}

function JudgmentPreview({
  row,
  embedded,
}: {
  row: Extract<SearchResultRow, { kind: 'judgment' }>
  embedded: boolean
}) {
  const hit = row.hit
  const snippet = hit.snippets?.[0]
  return (
    <Card aria-label="Result preview" className="ob-research-preview">
      {embedded ? null : <CardHead title="Preview" />}
      <CardBody className="ob-research-preview__body ob-research-preview__body--padded ob-research-preview__body--stack">
        <p className="ob-research-preview__eyebrow">
          Judgment · {getReadableCourtLabel(hit.court)}
        </p>
        <h2 className="ob-research-preview__title">
          <em>{hit.title}</em>
        </h2>
        <p className="ob-research-preview__meta">
          <span>{hit.neutralCitation ?? 'No neutral citation'}</span>
          <span aria-hidden>·</span>
          <span className="ob-research-tabular">
            {formatDate(hit.dateDecided)}
          </span>
        </p>
        {snippet ? (
          <div className="ob-research-preview__extract">
            <p className="ob-research-preview__extract-label">
              <Scales aria-hidden size={12} /> Judgment extract
            </p>
            <p className="ob-research-preview__extract-text">{snippet.text}</p>
            <JudgmentExtractProvenance hit={hit} snippet={snippet} />
          </div>
        ) : (
          <p className="ob-research-preview__note">
            No extracted text for this result. Open the judgment to read the
            source.
          </p>
        )}
        <p className="ob-research-preview__caption">
          Extracted from the judgment, not an Obiter summary.
        </p>
      </CardBody>
      <CardFoot className="ob-research-preview__foot">
        <a href={judgmentHref(hit)} className="ob-research-text-link">
          Open judgment
        </a>
        <AuthorityMapButton
          appearance="link"
          target={{
            citation: hit.neutralCitation,
            title: hit.title,
          }}
        />
        <a
          href={hit.sourceUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="ob-research-text-link"
        >
          Open original
        </a>
      </CardFoot>
      {isFindCaseLawSource(hit.sourceUrl) ? (
        <div className="ob-research-preview__notices">
          <FindCaseLawNotices key={hit.id} />
        </div>
      ) : null}
    </Card>
  )
}

function LegislationPreview({
  row,
  embedded,
}: {
  row: Extract<SearchResultRow, { kind: 'legislation' }>
  embedded: boolean
}) {
  const hit = row.hit
  if (!hit.labelPath) {
    return (
      <Card aria-label="Result preview" className="ob-research-preview">
        {embedded ? null : <CardHead title="Preview" />}
        <CardBody className="ob-research-preview__body ob-research-preview__body--padded ob-research-preview__body--stack">
          <p className="ob-research-preview__eyebrow">Act of Parliament</p>
          <h2 className="ob-research-preview__title">{hit.title}</h2>
          <ActSearchDetails hit={hit} />
        </CardBody>
        <CardFoot className="ob-research-preview__foot">
          <ActSearchActions hit={hit} />
          <AuthorityMapButton
            appearance="link"
            target={{
              statute: hit.documentIdentity,
              title: hit.title,
            }}
          />
        </CardFoot>
      </Card>
    )
  }
  const outdated = hit.legislationStatus === 'amended_not_held'
  const status = legislationStatusDisplay(
    hit.legislationStatus,
    hit.repealedFrom,
  )
  const extract = hit.snippets?.[0]?.text ?? hit.text
  return (
    <Card aria-label="Result preview" className="ob-research-preview">
      {embedded ? null : <CardHead title="Preview" />}
      <CardBody className="ob-research-preview__body ob-research-preview__body--padded ob-research-preview__body--stack">
        <p className="ob-research-preview__eyebrow">
          Legislation · legislation.gov.uk
        </p>
        <h2 className="ob-research-preview__title">
          {hit.provisionLabel} · {hit.title}
        </h2>
        <div className="ob-research-preview__meta">
          <span>{hit.extent ? hit.extent : 'Extent not recorded'}</span>
          <span aria-hidden>·</span>
          <StatusDot tone={status.tone}>{status.label}</StatusDot>
        </div>
        {hit.legislationStatus === 'repealed' || (outdated && !extract) ? (
          <div
            className={
              outdated
                ? 'ob-research-preview__extract ob-research-preview__extract--warning'
                : 'ob-research-preview__extract'
            }
          >
            {hit.notice}
          </div>
        ) : extract ? (
          <div
            className={
              outdated
                ? 'ob-research-preview__extract ob-research-preview__extract--warning'
                : 'ob-research-preview__extract'
            }
          >
            <p className="ob-research-preview__extract-label">
              <Scales aria-hidden size={12} /> Legislation extract
            </p>
            {outdated ? (
              <p className="ob-research-preview__warning-text">
                May not be up to date: changes not yet applied.
              </p>
            ) : null}
            <p className="ob-research-preview__extract-text">{extract}</p>
            <LegislationExtractProvenance hit={hit} />
          </div>
        ) : (
          <p className="ob-research-preview__note">
            No extracted provision text for this result.
          </p>
        )}
        <p className="ob-research-preview__caption">
          {legislationCheckedLabel(hit)}. Check legislation.gov.uk before
          relying on the text.
        </p>
      </CardBody>
      <CardFoot className="ob-research-preview__foot">
        <a href={provisionHref(hit)} className="ob-research-text-link">
          Open provision
        </a>
        <AuthorityMapButton
          appearance="link"
          target={{
            statute: hit.documentIdentity,
            title: hit.title,
          }}
        />
        <a
          href={hit.officialUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="ob-research-text-link"
        >
          legislation.gov.uk
        </a>
      </CardFoot>
    </Card>
  )
}
