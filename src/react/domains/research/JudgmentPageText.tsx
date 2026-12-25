import { cn } from '../../lib/cn'
import {
  judgmentAnnotations,
  judgmentCitationTarget,
  judgmentImageUrl,
  pageAtPosition,
} from './judgment-helpers'
import type { JudgmentParagraph, PlacedPage } from './types'

function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query) return text
  const index = text.toLowerCase().indexOf(query.toLowerCase())
  if (index < 0) return text
  return (
    <>
      {text.slice(0, index)}
      <mark className="ob-research-judgment__mark">
        {text.slice(index, index + query.length)}
      </mark>
      {text.slice(index + query.length)}
    </>
  )
}

export interface JudgmentPageTextProps {
  paragraph?: JudgmentParagraph
  sourceUrl?: string
  text: string
  query: string
  at: number
  pages?: PlacedPage[]
  heldLegislation?: ReadonlySet<string>
}

export function JudgmentPageText({
  text,
  query,
  pages = [],
  at,
  paragraph,
  sourceUrl,
  heldLegislation,
}: JudgmentPageTextProps) {
  const annotations = judgmentAnnotations(text, paragraph)
  const markers = pages.filter(
    (page) =>
      page.at === at &&
      Number.isInteger(page.offset) &&
      page.offset >= 0 &&
      page.offset <= text.length,
  )
  const boundaries = [
    ...new Set([
      0,
      text.length,
      ...markers.map((page) => page.offset),
      ...annotations.footnotes.map((note) => note.offset),
      ...annotations.images.map((image) => image.offset),
      ...annotations.citations.flatMap((citation) => [
        citation.offset,
        citation.offset + citation.length,
      ]),
    ]),
  ].sort((a, b) => a - b)
  return (
    <>
      {boundaries.map((offset, index) => {
        const value = text.slice(offset, boundaries[index + 1] ?? offset)
        const citation = annotations.citations.find(
          (item) => item.offset <= offset && item.offset + item.length > offset,
        )
        const href =
          citation && judgmentCitationTarget(citation, heldLegislation)
        const source = (
          <span
            data-source-text
            data-judgment-page={pageAtPosition(pages, at, offset)}
            data-page-anchor-only={
              pageAtPosition(pages, at, offset + 1) === undefined
            }
          >
            <HighlightedText text={value} query={query} />
          </span>
        )
        return (
          <span key={offset}>
            {markers
              .filter((page) => page.offset === offset)
              .map((page) => (
                <span
                  key={page.page}
                  data-page-marker
                  id={`page-${page.page}`}
                  tabIndex={-1}
                  className="ob-research-page-marker"
                >
                  <span>Page {page.page}</span>
                </span>
              ))}
            {annotations.footnotes
              .filter((note) => note.offset === offset)
              .map((note, noteIndex) => (
                <details
                  key={noteIndex}
                  data-judgment-note
                  className="ob-research-footnote"
                >
                  <summary
                    aria-label={`Footnote ${note.marker}`}
                    className="ob-research-footnote__marker"
                  >
                    {note.marker}
                  </summary>
                  <span className="ob-research-footnote__body">
                    {note.text}
                  </span>
                </details>
              ))}
            {annotations.images
              .filter((image) => image.offset === offset)
              .map((image, imageIndex) => {
                const src = judgmentImageUrl(sourceUrl, image.src)
                return src ? (
                  <img
                    key={imageIndex}
                    data-judgment-image
                    src={src}
                    loading="lazy"
                    alt="Image in the judgment"
                    className="ob-research-judgment-image"
                  />
                ) : null
              })}
            {href ? (
              <a
                href={href}
                target={href.startsWith('/') ? undefined : '_blank'}
                rel={href.startsWith('/') ? undefined : 'noreferrer'}
                className="ob-research-citation-link"
              >
                {source}
              </a>
            ) : (
              <span title={citation?.canonical}>{source}</span>
            )}
          </span>
        )
      })}
    </>
  )
}
