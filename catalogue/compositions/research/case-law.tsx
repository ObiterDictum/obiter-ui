import { useState } from 'react'
import { Button, Card, CardBody, CardHead, EmptyState, Input } from '@obiter/ui'
import { MagnifyingGlass } from '@obiter/ui/icons'
import {
  AuthorityMapButton,
  FindCaseLawNotices,
  JudgmentCover,
  JudgmentEntry,
  JudgmentPreviewDialog,
  JudgmentReaderTools,
  OpinionsCard,
  SourceActions,
  SourcePageLinks,
  anchorOwners,
  courtParagraphText,
  formatDate,
  getReadableCourtLabel,
  isPdfPageMarker,
  isStructured,
  judgmentPageSections,
  judgmentSections,
  opinionsOf,
  placePages,
  sectionLabel,
  sourceNameForUrl,
} from '@obiter/ui/research'
import { PageScaffold } from '@obiter/ui/shell'
import { syntheticCaseLawResponse, syntheticMatter } from './data'

const EMPTY_HELD_LEGISLATION: ReadonlySet<string> = new Set()

export function CaseLawComposition() {
  const [caseQuery, setCaseQuery] = useState('')
  const [sectionIndex, setSectionIndex] = useState(0)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [actionMessage, setActionMessage] = useState('')
  const response = syntheticCaseLawResponse
  const data = response.document
  const showParagraphNumbers = response.courtParagraphNumbers === true
  const stored = data.paragraphs ?? []
  const structured = isStructured(stored)
  const paragraphs = (
    structured
      ? stored
      : stored.filter((paragraph) => !isPdfPageMarker(paragraph.text))
  ).filter((paragraph) => !isPdfPageMarker(paragraph.text))
  const trimmedQuery = caseQuery.trim()
  const entries = paragraphs.map((paragraph, at) => ({ paragraph, at }))
  const matches = trimmedQuery
    ? entries.filter(({ paragraph }) =>
        paragraph.text.toLowerCase().includes(trimmedQuery.toLowerCase()),
      )
    : entries
  const pages = placePages(response.pages, paragraphs)
  const fullSections = judgmentPageSections(entries, pages)
  const sections = trimmedQuery ? judgmentSections(matches) : fullSections
  const index = Math.min(sectionIndex, Math.max(0, sections.length - 1))
  const visibleParagraphs = sections[index]?.entries ?? []
  const currentPages = sectionLabel(sections[index])
  const lastPage = sections.at(-1)?.pages?.last
  const unit = currentPages ? 'page' : 'section'
  const owners = anchorOwners(paragraphs)
  const opinions = opinionsOf(paragraphs)
  const opinionIds = new Map(
    opinions.map((opinion) => [opinion.at, opinion.id]),
  )
  const courtLabel = getReadableCourtLabel(data.court)
  const sourceName = sourceNameForUrl(data.sourceUrl)
  const judges = response.judges ?? []
  const summary = response.summary ?? null
  const paragraphTargets = new Map(
    entries
      .filter(
        ({ paragraph }) =>
          owners.get(paragraph.paragraphNumber) === paragraph.id,
      )
      .map(({ paragraph, at }) => [`para-${paragraph.paragraphNumber}`, at]),
  )
  const targets = new Map<string, number>([
    ...(showParagraphNumbers ? paragraphTargets : []),
    ...(pages ?? []).map((page) => [`page-${page.page}`, page.at] as const),
    ...opinions.map((opinion) => [opinion.id, opinion.at] as const),
  ])

  function revealTarget(id: string) {
    const at = targets.get(id)
    if (at === undefined) return false
    const targetIndex = fullSections.findIndex((section) =>
      section.entries.some((entry) => entry.at === at),
    )
    if (targetIndex < 0) return false
    setCaseQuery('')
    setSectionIndex(targetIndex)
    return true
  }

  function changeSection(next: number) {
    setSectionIndex(next)
  }

  const sectionControls =
    sections.length > 1 ? (
      <div className="ob-research-case-controls">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => changeSection(index - 1)}
          disabled={index === 0}
        >
          Previous {unit}
        </Button>
        <span className="ob-research-case-controls__status" role="status">
          {currentPages
            ? `${currentPages} of ${String(lastPage)}`
            : `Section ${String(index + 1)} of ${String(sections.length)}`}
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => changeSection(index + 1)}
          disabled={index + 1 === sections.length}
        >
          Next {unit}
        </Button>
      </div>
    ) : null

  return (
    <div className="ob-research-stack">
      <PageScaffold
        className="ob-research-page-scaffold"
        eyebrow={`${courtLabel} · Judgment`}
        title={<em>{data.title}</em>}
        description={
          <span className="ob-research-case-meta">
            <span>{data.neutralCitation ?? 'No neutral citation'}</span>
            <span aria-hidden>·</span>
            <span className="ob-research-tabular">
              {formatDate(data.dateDecided)}
            </span>
            {judges.length > 0 ? (
              <span className="ob-research-case-meta__coram">
                Coram: {judges.join(' · ')}
              </span>
            ) : null}
          </span>
        }
        actions={
          <>
            <AuthorityMapButton
              target={{
                citation: data.neutralCitation,
                title: data.title,
              }}
              state={{
                status: 'ready',
                content: (
                  <p className="ob-research-authority-dialog__text">
                    Synthetic map: {data.title} connects to the duty of care and
                    the statutory review route in the Synthetic Public Services
                    Act 2026.
                  </p>
                ),
              }}
            />
            <SourceActions
              source={{
                kind: 'judgment',
                sourceId: data.id,
                title: data.title,
                citation: data.neutralCitation,
                sourceUrl: data.sourceUrl,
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
                {
                  documentId: 'doc-bundle',
                  filename: 'Hearing bundle.pdf',
                  matterName: syntheticMatter.name,
                  canEdit: false,
                  fileType: 'pdf',
                },
              ]}
              onSaveToMatter={(matterId) =>
                setActionMessage(
                  `Saved the synthetic judgment to ${matterId === syntheticMatter.id ? syntheticMatter.name : matterId}.`,
                )
              }
              onCiteInDocument={(target) =>
                setActionMessage(`Cited in ${target.filename}.`)
              }
            />
            <SourcePageLinks sourceUrl={data.sourceUrl} backHref="#search" />
            <Button
              variant="secondary"
              size="md"
              onClick={() => setPreviewOpen(true)}
            >
              Preview paragraph
            </Button>
          </>
        }
      >
        {actionMessage ? (
          <p role="status" className="ob-research-section-panel__note">
            {actionMessage}
          </p>
        ) : null}

        {summary ? (
          <Card className="ob-research-case-summary">
            <CardHead title="Summary" />
            <CardBody className="ob-research-case-summary__body">
              <p className="ob-research-case-summary__meta">
                Press summary, {courtLabel} ·{' '}
                <a
                  href={summary.sourceUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="ob-research-text-link"
                >
                  Open original
                </a>
              </p>
              {summary.paragraphs.map((paragraph, paragraphIndex) => (
                <p key={paragraphIndex}>{paragraph}</p>
              ))}
            </CardBody>
          </Card>
        ) : null}

        <div className="ob-research-research-layout">
          <section className="ob-research-research-layout__main">
            <JudgmentReaderTools
              key={data.id}
              name={data.title}
              citation={data.neutralCitation}
              clearSearch={() => setCaseQuery('')}
              revealTarget={revealTarget}
              searchControl={
                <div className="ob-research-case-search">
                  <div className="ob-research-case-search__field">
                    <MagnifyingGlass
                      aria-hidden
                      size={14}
                      className="ob-research-case-search__icon"
                    />
                    <Input
                      aria-label="Search within case"
                      type="search"
                      name="case-search"
                      placeholder="Find text…"
                      value={caseQuery}
                      onChange={(event) => {
                        setCaseQuery(event.target.value)
                        setSectionIndex(0)
                      }}
                      className="ob-research-case-search__input"
                    />
                  </div>
                  {trimmedQuery ? (
                    <span className="ob-research-case-search__count">
                      {matches.length}{' '}
                      {matches.length === 1 ? 'match' : 'matches'}
                    </span>
                  ) : null}
                </div>
              }
            >
              {visibleParagraphs.length > 0 ? (
                <>
                  {sectionControls}
                  <article
                    role="document"
                    aria-label={data.title}
                    className="ob-research-case-paper"
                  >
                    {data.cover && !trimmedQuery && index === 0 ? (
                      <JudgmentCover cover={data.cover} />
                    ) : null}
                    <div className="ob-research-case-paper__body">
                      {visibleParagraphs.map(({ paragraph, at }) => (
                        <JudgmentEntry
                          key={paragraph.id}
                          paragraph={paragraph}
                          sourceUrl={data.sourceUrl}
                          previous={paragraphs[at - 1]}
                          at={at}
                          owner={
                            owners.get(paragraph.paragraphNumber) ===
                            paragraph.id
                          }
                          showNumbers={showParagraphNumbers}
                          showHeadings={!trimmedQuery}
                          opinionId={opinionIds.get(at)}
                          courtText={courtParagraphText(paragraphs, at)}
                          pages={pages}
                          query={trimmedQuery}
                          name={data.title}
                          citation={data.neutralCitation}
                          paragraphHref={(number) => `#para-${number}`}
                          heldLegislation={EMPTY_HELD_LEGISLATION}
                        />
                      ))}
                    </div>
                  </article>
                  {sectionControls}
                </>
              ) : (
                <EmptyState
                  title={
                    trimmedQuery ? 'No matches found' : 'Full text unavailable'
                  }
                  body={
                    trimmedQuery
                      ? `No paragraphs match "${trimmedQuery}".`
                      : 'The authority metadata is cached, but no paragraph text is stored for this case yet.'
                  }
                />
              )}
            </JudgmentReaderTools>
            <FindCaseLawNotices key={`notices-${data.id}`} />
          </section>

          <aside
            aria-label="Judgment details"
            className="ob-research-research-layout__side"
          >
            <Card>
              <CardHead title="Case details" />
              <CardBody>
                <dl className="ob-research-case-details">
                  <dt>Court</dt>
                  <dd>{courtLabel}</dd>
                  <dt>Date</dt>
                  <dd className="ob-research-tabular">
                    {formatDate(data.dateDecided)}
                  </dd>
                  <dt>Citation</dt>
                  <dd>{data.neutralCitation ?? 'No neutral citation'}</dd>
                  <dt>Source</dt>
                  <dd className="ob-research-case-details__source">
                    <a
                      href={data.sourceUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="ob-research-text-link"
                    >
                      {sourceName}
                    </a>
                    <span className="ob-research-case-details__meta">
                      {response.acquiredAt
                        ? `Retrieved ${formatDate(response.acquiredAt)}`
                        : 'Retrieval date not recorded'}
                    </span>
                    <a
                      href={data.sourceUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="ob-research-text-link"
                    >
                      Open original
                    </a>
                  </dd>
                </dl>
              </CardBody>
            </Card>
            {opinions.length > 0 && !trimmedQuery ? (
              <OpinionsCard opinions={opinions} />
            ) : null}
            {response.pages ? (
              <p className="ob-research-preview__caption">
                Page numbers are from the court’s PDF as published by Find Case
                Law in this synthetic example.
              </p>
            ) : null}
            <p className="ob-research-preview__caption">
              The text is the stored source. Synthetic catalogue fixture only.
            </p>
          </aside>
        </div>
      </PageScaffold>

      <JudgmentPreviewDialog
        target={{
          authorityId: data.id,
          title: data.title,
          neutralCitation: data.neutralCitation,
          paragraphNumber: 2,
        }}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        state={{ status: 'loaded', data: response }}
        fullPageHref="#search"
      />
    </div>
  )
}
