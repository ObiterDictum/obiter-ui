import type {
  CourtOptionGroup,
  LegalSearchFetchResponse,
  LegalSearchOutcome,
  LegalSearchRequestFilters,
  LegalSearchResult,
  LegislationScheduleGuidance,
  LegislationSearchResultHit,
  SearchResultRow,
  SearchResultType,
} from './types'

export const courtOptionGroups: CourtOptionGroup[] = [
  {
    label: 'Supreme courts',
    options: [
      { code: 'uksc', label: 'UK Supreme Court' },
      { code: 'ukpc', label: 'Privy Council' },
    ],
  },
  {
    label: 'Court of Appeal',
    options: [
      { code: 'ewca/civ', label: 'Court of Appeal Civil Division' },
      { code: 'ewca/crim', label: 'Court of Appeal Criminal Division' },
    ],
  },
  {
    label: 'High Court',
    options: [
      { code: 'ewhc/admin', label: 'Administrative Court' },
      { code: 'ewhc/admlty', label: 'Admiralty Court' },
      { code: 'ewhc/ch', label: 'Chancery Division' },
      { code: 'ewhc/comm', label: 'Commercial Court' },
      { code: 'ewhc/fam', label: 'Family Division' },
      { code: 'ewhc/ipec', label: 'Intellectual Property Enterprise Court' },
      { code: 'ewhc/kb', label: "King's Bench Division" },
      { code: 'ewhc/mercantile', label: 'Mercantile Court' },
      { code: 'ewhc/pat', label: 'Patents Court' },
      { code: 'ewhc/scco', label: 'Senior Courts Costs Office' },
      { code: 'ewhc/tcc', label: 'Technology and Construction Court' },
    ],
  },
  {
    label: 'England and Wales courts',
    options: [
      { code: 'ewcr', label: 'Crown Court' },
      { code: 'ewcc', label: 'County Court' },
      { code: 'ewfc', label: 'Family Court' },
      { code: 'ewcop', label: 'Court of Protection' },
    ],
  },
  {
    label: 'Tribunals and commissions',
    options: [
      { code: 'eat', label: 'Employment Appeal Tribunal' },
      { code: 'ukiptrib', label: 'Investigatory Powers Tribunal' },
      { code: 'siac', label: 'Special Immigration Appeals Commission' },
      { code: 'ukist', label: 'Immigration Services Tribunal' },
      {
        code: 'ukut/aac',
        label: 'Upper Tribunal Administrative Appeals Chamber',
      },
      {
        code: 'ukut/iac',
        label: 'Upper Tribunal Immigration and Asylum Chamber',
      },
      { code: 'ukut/lc', label: 'Upper Tribunal Lands Chamber' },
      { code: 'ukut/tcc', label: 'Upper Tribunal Tax and Chancery Chamber' },
      { code: 'ukftt/credit', label: 'First-tier Tribunal Consumer Credit' },
      { code: 'ukftt/estate', label: 'First-tier Tribunal Estate Agents' },
      {
        code: 'ukftt/grc',
        label: 'First-tier Tribunal General Regulatory Chamber',
      },
      {
        code: 'ukftt/hesc',
        label: 'First-tier Tribunal Health, Education and Social Care',
      },
      { code: 'ukftt/tc', label: 'First-tier Tribunal Tax Chamber' },
      { code: 'ftt/claims', label: 'First-tier Tribunal Claims Management' },
      {
        code: 'ftt/pc',
        label:
          'First-tier Tribunal Land Registration Division (Property Chamber)',
      },
      { code: 'ftt/phl', label: 'First-tier Tribunal Primary Health Lists' },
      { code: 'ftt/transport', label: 'First-tier Tribunal Transport' },
    ],
  },
]

export function getCourtLabel(code: string) {
  if (!code) return 'All courts and tribunals'
  if (code === 'ewhc') return 'High Court'
  for (const group of courtOptionGroups) {
    const option = group.options.find(
      (courtOption) => courtOption.code === code,
    )
    if (option) return option.label
  }
  return code
}

export function getReadableCourtLabel(court: string) {
  const normalized = court.replace(/-/g, '/')
  const direct = getCourtLabel(normalized)
  if (direct !== normalized) return direct
  return court
    .split(/[-/]/)
    .filter(Boolean)
    .map((part) => part.toUpperCase())
    .join(' ')
}

export const judgmentCoverage =
  'Search judgments covers the records ingested so far, not every published judgment. Obiter holds the source text and links to the original.'

export const SEARCH_EXAMPLE_QUERIES = [
  { query: 'unfair dismissal time limit', detail: 'Employment' },
  { query: 'without prejudice privilege', detail: 'Evidence' },
  { query: 'no oral modification clause', detail: 'Contract' },
] as const

export const LEGAL_SEARCH_HYDRATION_MAX_POLLS = 5

function legislationHits(response: LegalSearchFetchResponse) {
  return response.groups?.flatMap((group) => group.hits) ?? []
}

export function searchResultRows(
  response: LegalSearchFetchResponse,
): SearchResultRow[] {
  const judgments: SearchResultRow[] = response.hits.map((hit) => ({
    kind: 'judgment',
    hit,
  }))
  const legislation: SearchResultRow[] = legislationHits(response).map(
    (hit) => ({ kind: 'legislation', hit }),
  )
  if (response.primaryGroup === 'legislation') {
    return [...legislation, ...judgments]
  }
  return [...judgments, ...legislation]
}

export function filterSearchResultRows(
  rows: SearchResultRow[],
  type: SearchResultType,
) {
  if (type === 'all') return rows
  const kind = type === 'judgments' ? 'judgment' : 'legislation'
  return rows.filter((row) => row.kind === kind)
}

function countResults(count: number, noun: string) {
  return count ? `${count} ${noun}${count === 1 ? '' : 's'}` : null
}

function countSummaryParts(rows: SearchResultRow[]) {
  const judgments = rows.filter((row) => row.kind === 'judgment').length
  const legislationRows = rows.flatMap((row) =>
    row.kind === 'legislation' ? [row.hit] : [],
  )
  const acts = legislationRows.filter((hit) => !hit.labelPath).length
  const provisions = legislationRows.length - acts
  return [
    countResults(judgments, 'judgment'),
    countResults(acts, 'Act'),
    countResults(provisions, 'provision'),
  ].filter((part): part is string => Boolean(part))
}

function formatResultSource(response: LegalSearchFetchResponse) {
  const paths = new Set(
    response.hits.map((hit) => hit.retrievalPath).filter(Boolean),
  )
  const hasLive = paths.has('live_provider')
  const hasStored = [...paths].some((path) => path?.startsWith('stored'))
  if (hasLive && hasStored) return 'from stored legal sources and Find Case Law'
  if (hasLive) return 'from Find Case Law'
  if (hasStored) return 'from stored legal sources'
  return `from ${response.cached ? 'stored legal sources' : 'legal sources'}`
}

export function formatResultSummary(
  response: LegalSearchFetchResponse,
  browse?: { courtLabel: string },
  type: SearchResultType = 'all',
) {
  const legislation = legislationHits(response)
  const resultCount = response.hits.length + legislation.length
  if (browse) {
    const caseLabel = response.hits.length === 1 ? 'case' : 'cases'
    return `${response.hits.length} recent ${caseLabel} for ${browse.courtLabel} from stored legal sources`
  }
  const source = formatResultSource(response)
  const allRows = searchResultRows(response)
  const parts = countSummaryParts(allRows)
  if (type !== 'all') {
    const visibleParts = countSummaryParts(
      filterSearchResultRows(allRows, type),
    )
    if (parts.length === 0) return `No results ${source}`
    const allResults = `${parts.join(' · ')} in all results`
    if (visibleParts.length === 0) {
      return `No ${type === 'judgments' ? 'judgments' : 'legislation results'} shown · ${allResults} ${source}`
    }
    return `${visibleParts.join(' · ')} shown · ${allResults} ${source}`
  }
  if (
    response.citation?.status === 'not_held' &&
    response.hits.length > 0 &&
    response.diagnostics?.legislationNotHeld !== true
  ) {
    if (response.hits.every((hit) => hit.citationMatch === 'citing')) {
      return `Citation not held · ${response.hits.length} citing ${response.hits.length === 1 ? 'result' : 'results'} ${source}`
    }
    return `Citation not held · ${response.hits.length} ${response.hits.length === 1 ? 'result' : 'results'} ${source}`
  }
  if (parts.length === 0) return `No results ${source}`
  return `${parts.join(' · ')} ${source}${
    response.estimatedTotalHits && response.estimatedTotalHits > resultCount
      ? ` · ${response.estimatedTotalHits} matching in the index`
      : ''
  }`
}

export function countActiveLegalSearchFilters(
  filters: LegalSearchRequestFilters,
) {
  return [
    filters.court,
    filters.dateFrom,
    filters.dateTo,
    filters.sourceType,
    filters.sourceFamily,
    filters.legalDomain,
    filters.provider,
    filters.topic,
    filters.asAtDate,
    filters.legislationVersion,
  ].filter((value) => value?.trim()).length
}

export interface LegalSearchEmptyFeedback {
  eyebrow: string
  title: string
  body: string
}

export function getLegislationScheduleGuidanceFeedback(
  guidance: LegislationScheduleGuidance,
): LegalSearchEmptyFeedback {
  const act = guidance.actTitle
  const body = guidance.example
    ? `This citation names a schedule paragraph but no schedule, so it cannot be resolved. Name the schedule, for example "${guidance.example}" with ${act}.`
    : `This citation names a schedule paragraph but no schedule, so it cannot be resolved against ${act}. Add the schedule number to resolve it.`
  return {
    eyebrow: 'Legislation citation incomplete',
    title: 'Name the schedule for this citation',
    body,
  }
}

export function getLegislationScheduleResubmitQuery(
  guidance: LegislationScheduleGuidance,
) {
  if (!guidance.example) return null
  return `${guidance.example} ${guidance.actTitle}`
}

export function getLegalSearchEmptyFeedback(input: {
  query: string
  outcome?: LegalSearchOutcome
  hydrationQueued?: boolean
  browse?: { courtLabel: string }
  hydrationAttempt?: number
  hydrationExpired?: boolean
  legislationNote?: string
  legislationNotHeld?: boolean
  legislationTitleUnresolved?: boolean
  legislationAmbiguous?: boolean
  legislationScheduleGuidance?: LegislationScheduleGuidance
  filtersActive?: boolean
}): LegalSearchEmptyFeedback {
  const outcome =
    input.outcome ?? (input.hydrationQueued ? 'hydration_queued' : 'no_match')

  if (input.legislationScheduleGuidance) {
    return getLegislationScheduleGuidanceFeedback(
      input.legislationScheduleGuidance,
    )
  }
  if (input.legislationNotHeld && input.legislationNote) {
    return {
      eyebrow: 'Legislation not held',
      title: 'No stored legislation matches this search',
      body: `${input.legislationNote} Nothing that merely shares words with the title is shown in its place.`,
    }
  }
  if (input.legislationTitleUnresolved && input.legislationNote) {
    return {
      eyebrow: 'Legislation title not matched',
      title: 'No exact legislation title match',
      body: `${input.legislationNote} Try the chapter citation (for example "2010 c. 15") or the Act's exact short title.`,
    }
  }
  if (input.legislationAmbiguous && input.legislationNote) {
    return {
      eyebrow: 'Legislation ambiguous',
      title: 'More than one stored Act matches',
      body: `${input.legislationNote} Choose the Act you meant by its chapter citation.`,
    }
  }
  if (outcome === 'recognised_not_held') {
    return {
      eyebrow: 'Citation not held',
      title: 'No judgment held for this citation',
      body: `No stored legal source holds "${input.query}" as a judgment. Check the citation, or search by party name instead.`,
    }
  }
  if (outcome === 'hydration_queued') {
    if (input.hydrationExpired) {
      return {
        eyebrow: 'Search queued',
        title: 'Still no match after rechecks',
        body: `Stored sources did not have "${input.query}" and rechecks of public legal sources found nothing new. Retry the search or refine the query.`,
      }
    }
    const attempt = Math.max(1, input.hydrationAttempt ?? 1)
    return {
      eyebrow: 'Search queued',
      title: 'Checking legal sources',
      body: `Stored sources did not yet have "${input.query}". Rechecking public legal sources automatically (check ${attempt} of ${LEGAL_SEARCH_HYDRATION_MAX_POLLS + 1}); results will appear without retyping.`,
    }
  }
  if (outcome === 'stored_browse_empty' || input.browse) {
    return {
      eyebrow: 'No stored cases',
      title: 'No recent cases found',
      body: `No recent stored cases found for ${input.browse?.courtLabel ?? 'the selected court'}.`,
    }
  }
  if (outcome === 'unsupported_source_type') {
    return {
      eyebrow: 'Unsupported search',
      title: 'This source type is not searchable yet',
      body: `Search currently covers judgments. Refine to a judgment search for "${input.query}".`,
    }
  }
  return {
    eyebrow: 'No indexed match',
    title: 'No sources found',
    body: input.filtersActive
      ? `No stored source matches "${input.query}" with the selected filters. Clear them to search the whole corpus, or try the public sources below.`
      : `No stored source matches "${input.query}". Try fewer or different words, or search the public sources below.`,
  }
}

export function getLegalSearchElsewhereLinks(query: string) {
  const encoded = encodeURIComponent(query.trim())
  return [
    {
      label: 'Search legislation.gov.uk',
      href: `https://www.legislation.gov.uk/search?title=${encoded}`,
    },
    {
      label: 'Search The National Archives',
      href: `https://caselaw.nationalarchives.gov.uk/search?query=${encoded}`,
    },
  ]
}

const findCaseLawHost = 'caselaw.nationalarchives.gov.uk'

function sourceHost(url: string) {
  try {
    return new URL(url).host
  } catch {
    return null
  }
}

export function isFindCaseLawSource(url: string) {
  return sourceHost(url) === findCaseLawHost
}

export function sourceNameForUrl(url: string) {
  const host = sourceHost(url)
  if (host === null) return url
  if (host === findCaseLawHost) {
    return 'The National Archives (Find Case Law)'
  }
  if (host === 'www.legislation.gov.uk' || host === 'legislation.gov.uk') {
    return 'legislation.gov.uk'
  }
  return host
}

export function findCaseLawUrlForDocumentId(documentId: string) {
  return /^[a-z][a-z0-9-]*(?:\/[a-z0-9-]+)*\/\d{4}\/\d+$/u.test(documentId)
    ? `https://${findCaseLawHost}/${documentId}`
    : null
}

export function judgmentHref(hit: LegalSearchResult) {
  return hit.href ?? hit.canonicalUrl ?? '#'
}

export function judgmentParagraphHref(
  hit: LegalSearchResult,
  snippet: { paragraphNumber: number },
) {
  const hash = `para-${snippet.paragraphNumber}`
  const base = hit.href ?? hit.canonicalUrl
  if (!base || base === '#') return `#${hash}`
  return `${base.split('#')[0]}#${hash}`
}

export function provisionHref(result: {
  documentIdentity: string
  labelPath: string
  canonicalUrl?: string
}) {
  if (result.canonicalUrl) return result.canonicalUrl
  return result.labelPath
    ? `/ln/${result.documentIdentity}/${result.labelPath}`
    : `/ln/${result.documentIdentity}`
}

export function snippetParagraphHash(snippet: { paragraphNumber: number }) {
  return `para-${snippet.paragraphNumber}`
}

function judgmentPinpoint(snippet: { paragraphNumber: number }) {
  return Number.isInteger(snippet.paragraphNumber) &&
    snippet.paragraphNumber > 0
    ? `judgment [${snippet.paragraphNumber}]`
    : null
}

export function judgmentExtractLabel(snippet: { paragraphNumber: number }) {
  const pinpoint = judgmentPinpoint(snippet)
  return pinpoint ? `Judgment extract · ${pinpoint}` : 'Judgment extract'
}

export function legislationExtractLabel(hit: LegislationSearchResultHit) {
  return `Legislation extract · ${hit.provisionLabel}`
}

export function formatSourceCitation(source: {
  kind: 'judgment' | 'legislation'
  title: string
  citation: string | null
}) {
  if (!source.citation) return source.title
  return source.kind === 'legislation'
    ? `${source.title}, ${source.citation}`
    : `${source.title} ${source.citation}`
}
