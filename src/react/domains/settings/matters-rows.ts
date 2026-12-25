import type {
  HomeAttentionItem,
  MatterDocumentRecord,
  MatterOpenWork,
  MatterRecord,
  MatterRow,
} from './types'

export interface OpenWorkPart {
  label: string
  tone: 'danger' | 'warning' | 'info'
}

export function openWorkParts(openWork: MatterOpenWork): OpenWorkPart[] {
  const parts: OpenWorkPart[] = []
  if (openWork.flaggedFindings > 0) {
    parts.push({ label: `${openWork.flaggedFindings} flagged`, tone: 'danger' })
  }
  if (openWork.reviewFindings > 0) {
    parts.push({
      label: `${openWork.reviewFindings} need review`,
      tone: 'warning',
    })
  }
  if (openWork.redactionDecisions > 0) {
    parts.push({
      label: `${openWork.redactionDecisions} redaction ${
        openWork.redactionDecisions === 1 ? 'decision' : 'decisions'
      }`,
      tone: 'info',
    })
  }
  if (openWork.failed > 0) {
    parts.push({ label: `${openWork.failed} failed`, tone: 'danger' })
  }
  return parts
}

export function openWorkByMatter(
  items: readonly HomeAttentionItem[],
): Map<string, MatterOpenWork> {
  const grouped = new Map<string, HomeAttentionItem[]>()
  for (const item of items) {
    if (!item.matterId) continue
    const forMatter = grouped.get(item.matterId)
    if (forMatter) forMatter.push(item)
    else grouped.set(item.matterId, [item])
  }
  const byMatter = new Map<string, MatterOpenWork>()
  for (const [matterId, forMatter] of grouped) {
    let flaggedFindings = 0
    let reviewFindings = 0
    let redactionDecisions = 0
    let failed = 0
    for (const item of forMatter) {
      if (item.kind === 'verify_flagged' || item.kind === 'verify_review') {
        flaggedFindings += item.flaggedCount ?? 0
        reviewFindings += item.reviewRequiredCount ?? 0
      } else if (item.kind === 'redact_decision') {
        redactionDecisions += 1
      } else if (
        item.kind === 'verify_failed' ||
        item.kind === 'redact_failed'
      ) {
        failed += 1
      }
    }
    byMatter.set(matterId, {
      flaggedFindings,
      reviewFindings,
      redactionDecisions,
      failed,
      total: forMatter.length,
    })
  }
  return byMatter
}

const NO_OPEN_WORK: MatterOpenWork = {
  flaggedFindings: 0,
  reviewFindings: 0,
  redactionDecisions: 0,
  failed: 0,
  total: 0,
}

export function openWorkFor(
  byMatter: ReadonlyMap<string, MatterOpenWork>,
  matterId: string,
): MatterOpenWork {
  return byMatter.get(matterId) ?? NO_OPEN_WORK
}

export function lastActivityOf(
  matter: MatterRecord,
  documents: readonly MatterDocumentRecord[] | undefined,
): string {
  let newest = matter.updatedAt
  for (const document of documents ?? []) {
    const version = document.currentVersion
    if (!version) continue
    if (version.updatedAt > newest) newest = version.updatedAt
  }
  return newest
}

export function buildMatterRows({
  matters,
  documentsByMatter,
  openWork,
}: {
  matters: readonly MatterRecord[]
  documentsByMatter?: ReadonlyMap<
    string,
    readonly MatterDocumentRecord[] | undefined
  >
  openWork?: ReadonlyMap<string, MatterOpenWork> | null
}): MatterRow[] {
  return matters
    .map((matter) => {
      const documents = documentsByMatter?.get(matter.id)
      return {
        matter,
        lastActivity: lastActivityOf(matter, documents),
        documentCount: documents ? documents.length : null,
        openWork: openWork ? openWorkFor(openWork, matter.id) : null,
      }
    })
    .sort((a, b) => b.lastActivity.localeCompare(a.lastActivity))
}

export interface MatterFilter {
  search: string
  domain: string | null
  needsAttention: boolean
  status: 'active' | 'archived' | 'all'
}

export function filterMatterRows(
  rows: readonly MatterRow[],
  filter: MatterFilter,
): MatterRow[] {
  const search = filter.search.trim().toLowerCase()
  return rows.filter((row) => {
    const matter = row.matter
    if (filter.status !== 'all' && matter.status !== filter.status) return false
    if (filter.domain && !matter.legalDomains.includes(filter.domain)) {
      return false
    }
    if (filter.needsAttention && (row.openWork?.total ?? 0) === 0) return false
    if (!search) return true
    return [
      matter.name,
      matter.clientReference,
      matter.primaryJurisdiction,
      ...matter.legalDomains,
    ]
      .join('\n')
      .toLowerCase()
      .includes(search)
  })
}

export function legalDomainOptions(matters: readonly MatterRecord[]): string[] {
  const domains = new Set<string>()
  for (const matter of matters) {
    for (const domain of matter.legalDomains) domains.add(domain)
  }
  return [...domains].sort((a, b) => a.localeCompare(b))
}
