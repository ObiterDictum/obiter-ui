import { Card, CardBody, CardHead } from '../../primitives/card'
import { cn } from '../../lib/cn'
import {
  judgmentCoverKinds,
  opinionTitle,
  pageAtPosition,
  sentenceCase,
  startsCourtParagraph,
  type Opinion,
} from './judgment-helpers'
import { JudgmentPageText } from './JudgmentPageText'
import {
  JudgmentParagraphActions,
  type JudgmentCopyKind,
} from './JudgmentParagraphActions'
import type {
  JudgmentCover as Cover,
  JudgmentCoverLine,
  JudgmentHeading,
  JudgmentParagraph,
  PlacedPage,
} from './types'

function CoverLine({ line }: { line: JudgmentCoverLine }) {
  if (line.kind === 'title' && line.parties) {
    return (
      <div className={judgmentCoverKinds.title}>
        {line.parties.map((party, index) => (
          <div key={index}>
            {index > 0 ? (
              <span className="ob-research-cover__versus">v</span>
            ) : null}
            <span className="ob-research-cover__party">{party.name}</span>
            {party.role ? (
              <span className="ob-research-cover__role">({party.role})</span>
            ) : null}
          </div>
        ))}
      </div>
    )
  }
  return (
    <p className={judgmentCoverKinds[line.kind]}>
      {line.kind === 'label' ? sentenceCase(line.text) : line.text}
    </p>
  )
}

export function JudgmentCover({ cover }: { cover: Cover }) {
  const [head, ...rows] = cover.counsel ?? []
  return (
    <header aria-label="Front page" className="ob-research-cover">
      {cover.lines.map((line, index) => (
        <CoverLine key={index} line={line} />
      ))}
      {head ? (
        <table aria-label="Counsel" className="ob-research-cover__counsel">
          <thead>
            <tr>
              {head.map((cell, index) => (
                <th key={index} className="ob-research-cover__counsel-head">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, column) => (
                  <td key={column} className="ob-research-cover__counsel-cell">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </header>
  )
}

function Heading({ heading, id }: { heading: JudgmentHeading; id?: string }) {
  if (heading.kind === 'section') {
    return (
      <h3 className="ob-research-judgment__section-heading">{heading.text}</h3>
    )
  }
  const { name, note } = opinionTitle(heading.text)
  return (
    <div
      id={id}
      tabIndex={-1}
      data-opinion-heading
      className="ob-research-judgment__opinion-heading"
    >
      <h2 className="ob-research-judgment__opinion-name">{name}</h2>
      {note ? (
        <p className="ob-research-judgment__opinion-note">{note}</p>
      ) : null}
    </div>
  )
}

export function OpinionsCard({ opinions }: { opinions: Opinion[] }) {
  return (
    <Card className="ob-research-opinions">
      <CardHead title="Opinions" />
      <CardBody>
        <ol className="ob-research-opinions__list">
          {opinions.map((opinion) => (
            <li key={opinion.id}>
              <a href={`#${opinion.id}`} className="ob-research-opinions__link">
                <span>{opinion.name}</span>
                <span className="ob-research-opinions__range">
                  {opinion.first === opinion.last
                    ? `[${opinion.first}]`
                    : `[${opinion.first}]–[${opinion.last}]`}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </CardBody>
    </Card>
  )
}

export interface JudgmentEntryProps {
  paragraph: JudgmentParagraph
  previous: JudgmentParagraph | undefined
  at: number
  owner: boolean
  showNumbers: boolean
  showHeadings: boolean
  opinionId: string | undefined
  courtText: string
  pages: PlacedPage[] | undefined
  query: string
  name: string
  citation: string | null
  sourceUrl?: string
  heldLegislation?: ReadonlySet<string>
  paragraphHref?: (number: number) => string
  onCopyParagraph?: (kind: JudgmentCopyKind, value: string) => void
}

export function JudgmentEntry({
  paragraph,
  previous,
  at,
  owner,
  showNumbers,
  showHeadings,
  opinionId,
  courtText,
  pages,
  query,
  name,
  citation,
  sourceUrl,
  heldLegislation,
  paragraphHref,
  onCopyParagraph,
}: JudgmentEntryProps) {
  const starts = startsCourtParagraph(paragraph, previous)
  const number = showNumbers && starts ? String(paragraph.paragraphNumber) : ''
  const label = !starts ? paragraph.label : undefined
  const level = Math.min(paragraph.level ?? 1, 6)
  const opinionHeading = paragraph.headings
    ?.filter((heading) => heading.kind === 'opinion')
    .at(-1)
  const asDiv =
    paragraph.style === 'table' ||
    Boolean(paragraph.footnotes?.length) ||
    Boolean(paragraph.images?.length)
  const page = pageAtPosition(pages, at)
  return (
    <>
      {showHeadings
        ? paragraph.headings?.map((heading, index) => (
            <Heading
              key={index}
              heading={heading}
              id={heading === opinionHeading ? opinionId : undefined}
            />
          ))
        : null}
      {asDiv ? (
        <div
          className={cn(
            'ob-research-entry__paragraph',
            `ob-research-entry__paragraph--level-${level}`,
          )}
          tabIndex={-1}
          data-court-paragraph={
            showNumbers ? paragraph.paragraphNumber : undefined
          }
          data-judgment-page={page}
          id={number && owner ? `para-${number}` : undefined}
        >
          <span data-paragraph-gutter className="ob-research-entry__gutter">
            {number ? (
              <JudgmentParagraphActions
                page={page}
                number={paragraph.paragraphNumber}
                text={courtText}
                name={name}
                citation={citation}
                paragraphHref={paragraphHref?.(paragraph.paragraphNumber)}
                onCopy={onCopyParagraph}
              />
            ) : label ? (
              <span data-quote-label={label}>{label}</span>
            ) : null}
          </span>
          <span
            className={
              paragraph.style === 'quote'
                ? 'ob-research-entry__quote'
                : undefined
            }
          >
            {paragraph.style === 'table' && paragraph.cells ? (
              <table className="ob-research-entry__table">
                <tbody>
                  {paragraph.cells.map((row, index) => (
                    <tr key={index} className="ob-research-entry__table-row">
                      {row.map((cell, column) => (
                        <td
                          key={column}
                          className="ob-research-entry__table-cell"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <JudgmentPageText
                text={paragraph.text}
                paragraph={paragraph}
                sourceUrl={sourceUrl}
                query={query}
                at={at}
                pages={pages}
                heldLegislation={heldLegislation}
              />
            )}
          </span>
        </div>
      ) : (
        <p
          className={cn(
            'ob-research-entry__paragraph',
            `ob-research-entry__paragraph--level-${level}`,
            paragraph.style === 'quote' &&
              'ob-research-entry__paragraph--quote',
          )}
          tabIndex={-1}
          data-court-paragraph={
            showNumbers ? paragraph.paragraphNumber : undefined
          }
          data-judgment-page={page}
          id={number && owner ? `para-${number}` : undefined}
        >
          <span data-paragraph-gutter className="ob-research-entry__gutter">
            {number ? (
              <JudgmentParagraphActions
                page={page}
                number={paragraph.paragraphNumber}
                text={courtText}
                name={name}
                citation={citation}
                paragraphHref={paragraphHref?.(paragraph.paragraphNumber)}
                onCopy={onCopyParagraph}
              />
            ) : label ? (
              <span data-quote-label={label}>{label}</span>
            ) : null}
          </span>
          <span
            className={
              paragraph.style === 'quote'
                ? 'ob-research-entry__quote'
                : undefined
            }
          >
            <JudgmentPageText
              text={paragraph.text}
              paragraph={paragraph}
              sourceUrl={sourceUrl}
              query={query}
              at={at}
              pages={pages}
              heldLegislation={heldLegislation}
            />
          </span>
        </p>
      )}
    </>
  )
}
