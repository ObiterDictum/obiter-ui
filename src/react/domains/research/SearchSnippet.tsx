import { Scales } from '../../icons'
import { cn } from '../../lib/cn'
import {
  judgmentExtractLabel,
  judgmentParagraphHref,
  legislationExtractLabel,
  provisionHref,
} from './search-helpers'
import type {
  CaseLawSnippet,
  LegalSearchResult,
  LegislationSearchResultHit,
} from './types'

function highlightTerms(text: string, terms: string[]) {
  if (terms.length === 0) return [{ text, marked: false }]
  const escaped = terms
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .filter(Boolean)
  if (escaped.length === 0) return [{ text, marked: false }]
  const pattern = new RegExp(`(${escaped.join('|')})`, 'gi')
  return text.split(pattern).map((part, index) => ({
    text: part,
    marked: index % 2 === 1,
  }))
}

export interface SearchSnippetProps {
  snippet: CaseLawSnippet
  className?: string
}

export function SearchSnippet({ snippet, className }: SearchSnippetProps) {
  const terms = snippet.matchedTerms.filter(Boolean)
  return (
    <p className={cn('ob-research-snippet', className)}>
      {highlightTerms(snippet.text, terms).map((part, index) =>
        part.marked ? (
          <mark key={index} className="ob-research-snippet__mark">
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </p>
  )
}

export interface JudgmentExtractProvenanceProps {
  hit: LegalSearchResult
  snippet: CaseLawSnippet
  className?: string
}

export function JudgmentExtractProvenance({
  hit,
  snippet,
  className,
}: JudgmentExtractProvenanceProps) {
  return (
    <p className={cn('ob-research-provenance', className)}>
      <Scales aria-hidden size={12} />
      <span>{judgmentExtractLabel(snippet)}</span>
      <span aria-hidden>·</span>
      <a
        href={judgmentParagraphHref(hit, snippet)}
        className="ob-research-provenance__link"
      >
        Open paragraph
      </a>
    </p>
  )
}

export interface LegislationExtractProvenanceProps {
  hit: LegislationSearchResultHit
  className?: string
}

export function LegislationExtractProvenance({
  hit,
  className,
}: LegislationExtractProvenanceProps) {
  return (
    <p className={cn('ob-research-provenance', className)}>
      <Scales aria-hidden size={12} />
      <span>{legislationExtractLabel(hit)}</span>
      <span aria-hidden>·</span>
      <a href={provisionHref(hit)} className="ob-research-provenance__link">
        Open provision
      </a>
    </p>
  )
}
