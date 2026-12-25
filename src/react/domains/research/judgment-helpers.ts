import type {
  JudgmentCitation,
  JudgmentCoverLine,
  JudgmentHeading,
  JudgmentPage,
  JudgmentParagraph,
  PlacedPage,
} from './types'

export function judgmentImageUrl(sourceUrl: string | undefined, src: string) {
  if (!sourceUrl || !/^[\w-]+(?:\.[\w-]+)*$/.test(src)) return undefined
  let url: URL
  try {
    url = new URL(sourceUrl)
  } catch {
    return undefined
  }
  if (
    url.hostname !== 'caselaw.nationalarchives.gov.uk' ||
    url.protocol !== 'https:'
  ) {
    return undefined
  }
  return `https://assets.caselaw.nationalarchives.gov.uk/${url.pathname.replace(/^\/+|\/+$/g, '')}/${src}`
}

function legislationDocumentIdentity(path: string) {
  const parts = path.replace(/^id\//, '').split('/').filter(Boolean)
  if (parts.length >= 3 && /^\d{4}$/.test(parts[1]) && /^\d+$/.test(parts[2])) {
    return parts.slice(0, 3).join('/')
  }
  return null
}

function heldLegislationTarget(
  path: string,
  hash: string,
  heldLegislation?: ReadonlySet<string>,
) {
  const identity = legislationDocumentIdentity(path)
  if (!identity) return undefined
  if (heldLegislation !== undefined && !heldLegislation.has(identity)) {
    return undefined
  }
  return `/ln/${path}${hash}`
}

function legislationCanonicalPath(canonical: string) {
  const match = canonical
    .trim()
    .match(
      /^(\d{4})\s+(?:c\.\s*(\d+)|asp\s*(\d+))(?:\s+s\.\s*(\d+[A-Za-z]?)(?:\([^)]*\))?)?\s*$/,
    )
  if (!match) return undefined
  const type = match[2] ? 'ukpga' : 'asp'
  const number = match[2] ?? match[3]
  return `${type}/${match[1]}/${number}${match[4] ? `/section/${match[4]}` : ''}`
}

function citationHrefTarget(
  citation: JudgmentCitation,
  heldLegislation?: ReadonlySet<string>,
) {
  if (!citation.href) return undefined
  let url: URL
  try {
    url = new URL(citation.href)
  } catch {
    return undefined
  }
  if (url.protocol !== 'https:') return undefined
  if (
    citation.type === 'case' &&
    url.hostname === 'caselaw.nationalarchives.gov.uk'
  ) {
    const path = url.pathname.replace(/^\/+|\/+$/g, '')
    return /^[\w-]+(?:\/[\w-]+)+$/.test(path)
      ? `/cases/${path.replaceAll('/', '-')}`
      : undefined
  }
  if (
    citation.type === 'legislation' &&
    ['legislation.gov.uk', 'www.legislation.gov.uk'].includes(url.hostname)
  ) {
    const path = url.pathname.replace(/^\/+|\/+$/g, '').replace(/^id\//, '')
    const internal = heldLegislationTarget(path, url.hash, heldLegislation)
    if (internal) return internal
  }
  return [
    'legislation.gov.uk',
    'www.legislation.gov.uk',
    'caselaw.nationalarchives.gov.uk',
  ].includes(url.hostname)
    ? url.href
    : undefined
}

export function judgmentCitationTarget(
  citation: JudgmentCitation,
  heldLegislation?: ReadonlySet<string>,
) {
  const hrefTarget = citationHrefTarget(citation, heldLegislation)
  if (hrefTarget) return hrefTarget
  if (citation.type !== 'legislation' || !citation.canonical) return undefined
  const canonicalPath = legislationCanonicalPath(citation.canonical)
  if (!canonicalPath) return undefined
  const internal = heldLegislationTarget(canonicalPath, '', heldLegislation)
  return internal ?? `https://www.legislation.gov.uk/${canonicalPath}`
}

export function judgmentAnnotations(
  text: string,
  paragraph?: JudgmentParagraph,
) {
  const valid = (offset: number) =>
    Number.isInteger(offset) && offset >= 0 && offset <= text.length
  let end = 0
  const citations = (paragraph?.citations ?? [])
    .filter(
      (citation) =>
        valid(citation.offset) &&
        Number.isInteger(citation.length) &&
        citation.length > 0 &&
        citation.offset + citation.length <= text.length,
    )
    .sort((a, b) => a.offset - b.offset || b.length - a.length)
    .filter((citation) => {
      if (citation.offset < end) return false
      end = citation.offset + citation.length
      return true
    })
  return {
    citations,
    footnotes: paragraph?.footnotes?.filter((note) => valid(note.offset)) ?? [],
    images: paragraph?.images?.filter((image) => valid(image.offset)) ?? [],
  }
}

export function isPdfPageMarker(text: string) {
  const value = text.trim()
  return /^\d{1,3}$/.test(value) || /^\[?page\s+\d{1,3}\]?$/i.test(value)
}

export function judgmentTarget(value: string) {
  const match = /^(p\.\s*)?([1-9]\d*)$/.exec(value.trim())
  return match ? `${match[1] ? 'page' : 'para'}-${match[2]}` : null
}

export function placePages(
  pages: JudgmentPage[] | undefined,
  paragraphs: Array<{ id: string; paragraphNumber: number }>,
): PlacedPage[] | undefined {
  if (!pages) return undefined
  const byId = new Map(
    paragraphs.map((paragraph, index) => [paragraph.id, index]),
  )
  const firstByNumber = new Map<number, number>()
  paragraphs.forEach((paragraph, index) => {
    if (!firstByNumber.has(paragraph.paragraphNumber)) {
      firstByNumber.set(paragraph.paragraphNumber, index)
    }
  })
  return pages.flatMap((page) => {
    const at =
      page.paragraphId === undefined
        ? firstByNumber.get(page.paragraphNumber)
        : byId.get(page.paragraphId)
    return at === undefined ? [] : [{ ...page, at }]
  })
}

export function pageAtPosition(
  pages: PlacedPage[] | undefined,
  at: number,
  offset = 0,
) {
  let index = -1
  pages?.forEach((page, candidate) => {
    if (page.at < at || (page.at === at && page.offset <= offset)) {
      index = candidate
    }
  })
  const current = pages?.[index]
  const next = pages?.[index + 1]
  if (
    !current ||
    ((!next || next.page !== current.page + 1) &&
      (at !== current.at || offset !== current.offset))
  ) {
    return undefined
  }
  return current.page
}

const SECTION_SIZE = 60

export interface JudgmentSection<T> {
  entries: T[]
  pages?: { first: number; last: number }
}

export function judgmentSections<T extends { paragraph: JudgmentParagraph }>(
  entries: T[],
): JudgmentSection<T>[] {
  const sections: JudgmentSection<T>[] = []
  let current: T[] = []
  for (const entry of entries) {
    if (
      current.length >= SECTION_SIZE &&
      current.at(-1)?.paragraph.paragraphNumber !==
        entry.paragraph.paragraphNumber
    ) {
      sections.push({ entries: current })
      current = []
    }
    current.push(entry)
  }
  if (current.length) sections.push({ entries: current })
  return sections
}

export function judgmentPageSections<
  T extends { paragraph: JudgmentParagraph; at: number },
>(entries: T[], pages: PlacedPage[] | undefined): JudgmentSection<T>[] {
  const starts = new Map<number, number[]>()
  for (const page of pages ?? []) {
    const start = page.offset > 0 ? page.at + 1 : page.at
    starts.set(start, [...(starts.get(start) ?? []), page.page])
  }
  if (starts.size < 2) return judgmentSections(entries)
  const sections: JudgmentSection<T>[] = []
  let current: T[] = []
  let numbers: number[] = []
  let leading = false
  const close = () => {
    if (!current.length) return
    sections.push({
      entries: current,
      pages: numbers.length
        ? {
            first: leading ? 1 : Math.min(...numbers),
            last: Math.max(...numbers),
          }
        : undefined,
    })
  }
  for (const entry of entries) {
    const opened = starts.get(entry.at)
    if (opened && numbers.length) {
      close()
      current = []
      numbers = []
      leading = false
    }
    if (opened) numbers.push(...opened)
    else if (!numbers.length) leading = true
    current.push(entry)
  }
  close()
  return sections
}

export function sectionLabel(section: JudgmentSection<unknown> | undefined) {
  const pages = section?.pages
  if (!pages) return undefined
  return pages.first === pages.last
    ? `Page ${pages.first}`
    : `Pages ${pages.first}–${pages.last}`
}

export function isStructured(paragraphs: JudgmentParagraph[]) {
  return paragraphs.some((paragraph) => paragraph.level !== undefined)
}

export function startsCourtParagraph(
  paragraph: JudgmentParagraph,
  previous: JudgmentParagraph | undefined,
) {
  if (paragraph.level === undefined) return true
  return (
    paragraph.level === 1 &&
    paragraph.style === undefined &&
    (paragraph.label !== undefined ||
      previous?.paragraphNumber !== paragraph.paragraphNumber)
  )
}

export function anchorOwners(paragraphs: JudgmentParagraph[]) {
  const owners = new Map<number, string>()
  paragraphs.forEach((paragraph, index) => {
    if (
      !owners.has(paragraph.paragraphNumber) &&
      startsCourtParagraph(paragraph, paragraphs[index - 1])
    ) {
      owners.set(paragraph.paragraphNumber, paragraph.id)
    }
  })
  return owners
}

export function courtParagraphText(
  paragraphs: JudgmentParagraph[],
  start: number,
) {
  const first = paragraphs[start]
  if (!first) return ''
  const parts = [first.text.trim()]
  for (const next of paragraphs.slice(start + 1)) {
    if (
      next.paragraphNumber !== first.paragraphNumber ||
      startsCourtParagraph(next, undefined)
    ) {
      break
    }
    parts.push(
      next.label ? `${next.label} ${next.text.trim()}` : next.text.trim(),
    )
  }
  return parts.join('\n')
}

const lowerWords = new Set(['and', 'of', 'the', 'with'])

function titleCase(value: string) {
  return value
    .toLowerCase()
    .replace(
      /(^|[\s'’-])(\p{L})/gu,
      (match, before: string, letter: string) =>
        `${before}${letter.toUpperCase()}`,
    )
    .split(' ')
    .map((word, index) =>
      index > 0 && lowerWords.has(word.toLowerCase())
        ? word.toLowerCase()
        : word,
    )
    .join(' ')
}

export function opinionTitle(text: string) {
  const match = /^(.*?)\s*:?\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*:?\s*$/.exec(
    text,
  )
  const rawName = (match?.[1] ?? text).replace(/\s*:\s*$/, '').trim()
  const name = rawName === rawName.toUpperCase() ? titleCase(rawName) : rawName
  return { name, note: match?.[2]?.trim() || undefined }
}

export interface Opinion {
  id: string
  at: number
  name: string
  first: number
  last: number
}

export function opinionsOf(paragraphs: JudgmentParagraph[]): Opinion[] {
  const opinions: Opinion[] = []
  paragraphs.forEach((paragraph, index) => {
    const opinion = paragraph.headings
      ?.filter((heading: JudgmentHeading) => heading.kind === 'opinion')
      .at(-1)
    if (opinion) {
      opinions.push({
        id: `opinion-${opinions.length + 1}`,
        at: index,
        name: opinionTitle(opinion.text).name,
        first: paragraph.paragraphNumber,
        last: paragraph.paragraphNumber,
      })
    }
    const current = opinions.at(-1)
    if (current && startsCourtParagraph(paragraph, paragraphs[index - 1])) {
      current.last = paragraph.paragraphNumber
    }
  })
  return opinions
}

export function escapeCitationHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character] ?? character,
  )
}

export function formatJudgmentCitation(
  name: string,
  citation: string | null,
  first: number,
  last = first,
  page?: number,
) {
  const pinpoint = first === last ? `[${first}]` : `[${first}]–[${last}]`
  const suffix = `${citation?.trim() ? ` ${citation.trim()}` : ''} ${pinpoint}${page ? ` (p. ${page} of the judgment as handed down)` : ''}`
  return {
    text: `${name}${suffix}`,
    html: `<i>${escapeCitationHtml(name)}</i>${escapeCitationHtml(suffix)}`,
  }
}

export function judgmentCitationSuffix(
  citation: string | null,
  first: number,
  last = first,
  page?: number,
) {
  const pinpoint = first === last ? `[${first}]` : `[${first}]–[${last}]`
  return `${citation?.trim() ? ` ${citation.trim()}` : ''} ${pinpoint}${page ? ` (p. ${page} of the judgment as handed down)` : ''}`
}

export function sentenceCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
}

export const judgmentCoverKinds = {
  term: 'ob-research-cover__term',
  citation: 'ob-research-cover__citation',
  appeal: 'ob-research-cover__appeal',
  title: 'ob-research-cover__title',
  label: 'ob-research-cover__label',
  judge: 'ob-research-cover__judge',
  date: 'ob-research-cover__date',
  heard: 'ob-research-cover__heard',
  text: 'ob-research-cover__text',
} satisfies Record<JudgmentCoverLine['kind'], string>
