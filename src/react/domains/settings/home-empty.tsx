import { useState, type FormEvent, type ReactNode } from 'react'
import { MagnifyingGlass, Upload } from '../../icons'
import { Button } from '../../primitives/button'
import { Input } from '../../primitives/input'
import { StatusDot } from '../../primitives/status-dot'
import type { FirstRunStepId } from './first-run-checklist'

export interface SearchExample {
  query: string
  detail: string
}

export const SEARCH_EXAMPLE_QUERIES: readonly SearchExample[] = [
  {
    query: 'exclusion clause negligence liability',
    detail: 'Case law and commentary across contract and tort',
  },
  {
    query: 'unfair dismissal qualifying period',
    detail: 'Employment legislation and tribunal judgments',
  },
  {
    query: 'without prejudice settlement privilege',
    detail: 'Evidence and litigation practice',
  },
]

export interface HomeEmptyProps {
  showSetupSteps?: boolean
  recentSearches?: readonly string[]
  examples?: readonly SearchExample[]
  onCreateMatter?: () => void
  onUpload?: () => void
  onSearch?: (query: string) => void
  onStepAction?: (stepId: FirstRunStepId) => void
}

export function HomeEmpty({
  showSetupSteps = true,
  recentSearches = [],
  examples = SEARCH_EXAMPLE_QUERIES,
  onCreateMatter,
  onUpload,
  onSearch,
  onStepAction,
}: HomeEmptyProps) {
  const [query, setQuery] = useState('')

  function search(term: string) {
    const trimmed = term.trim()
    if (!trimmed) return
    onSearch?.(trimmed)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    search(query)
  }

  return (
    <div className="ob-home-empty-grid">
      {showSetupSteps ? (
        <section aria-labelledby="setup" className="ob-home-setup">
          <div className="ob-home-section-head">
            <h2 id="setup" className="ob-home-section-title">
              Set up your workspace
            </h2>
            <span className="ob-settings-caption">
              Three steps, in any order
            </span>
          </div>

          <ol role="list" className="ob-home-setup__list">
            <SetupStep
              number={1}
              title="Create your first matter"
              text="A matter holds the client file, its documents and the sources you rely on. You can change the details later."
            >
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  onStepAction?.('matter')
                  onCreateMatter?.()
                }}
              >
                New matter
              </Button>
            </SetupStep>
            <SetupStep
              number={2}
              title="Add a document"
              text="Open a matter and upload a Word document or PDF. Every save becomes a stored version you can compare and share."
            >
              <Button
                type="button"
                variant="secondary"
                iconStart={<Upload size={16} aria-hidden />}
                onClick={() => {
                  onStepAction?.('upload')
                  onUpload?.()
                }}
              >
                Choose a matter
              </Button>
            </SetupStep>
            <SetupStep
              number={3}
              title="Search the law"
              text="Find UK case law and legislation, then keep what you rely on with the matter it belongs to."
            >
              <Button
                type="button"
                variant="ghost"
                iconStart={<MagnifyingGlass size={16} aria-hidden />}
                onClick={() => onStepAction?.('search')}
              >
                Search the law
              </Button>
            </SetupStep>
          </ol>

          <p className="ob-home-setup__note">
            Nothing here is permanent: you can rename a matter or delete a
            document at any time.
          </p>
        </section>
      ) : null}

      <aside aria-label="Getting started" className="ob-home-empty-rail">
        <section aria-labelledby="try-search" className="ob-home-card">
          <div className="ob-home-card__head">
            <h2 id="try-search" className="ob-home-card__title">
              Try a search
            </h2>
            <span className="ob-settings-caption">No matter needed</span>
          </div>
          <div className="ob-home-card__body">
            <form onSubmit={handleSubmit} className="ob-home-search">
              <Input
                type="search"
                aria-label="Search the law"
                placeholder="Case, citation or Act"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                trailing={<MagnifyingGlass size={16} aria-hidden />}
              />
            </form>
          </div>
          {recentSearches.length > 0 ? (
            <ul aria-label="Recent searches" className="ob-home-search-list">
              {recentSearches.slice(0, 4).map((recentQuery) => (
                <li key={recentQuery}>
                  <SearchRow
                    label={recentQuery}
                    detail="Recent search"
                    onSelect={() => search(recentQuery)}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <ul aria-label="Example searches" className="ob-home-search-list">
              {examples.map((suggestion) => (
                <li key={suggestion.query}>
                  <SearchRow
                    label={suggestion.query}
                    detail={suggestion.detail}
                    onSelect={() => search(suggestion.query)}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="what-appears" className="ob-home-card">
          <div className="ob-home-card__head">
            <h2 id="what-appears" className="ob-home-card__title">
              What appears here
            </h2>
          </div>
          <div className="ob-home-card__body ob-settings-stack">
            <p className="ob-home-card__copy">
              Once work starts, this page becomes your queue. It shows only the
              things that need a person.
            </p>
            <div className="ob-settings-stack ob-settings-stack--tight">
              <StatusDot tone="danger">
                Flagged citations, with the reason
              </StatusDot>
              <StatusDot tone="info">
                Redactions waiting for a decision
              </StatusDot>
              <StatusDot tone="warning">
                Citations only a person can judge
              </StatusDot>
            </div>
          </div>
        </section>
      </aside>
    </div>
  )
}

function SearchRow({
  label,
  detail,
  onSelect,
}: {
  label: string
  detail: string
  onSelect: () => void
}) {
  return (
    <button type="button" onClick={onSelect} className="ob-home-search-row">
      <span aria-hidden className="ob-home-search-row__icon">
        <MagnifyingGlass size={16} />
      </span>
      <span className="ob-home-search-row__copy">
        <span className="ob-home-search-row__label">{label}</span>
        <span className="ob-home-search-row__detail">{detail}</span>
      </span>
    </button>
  )
}

function SetupStep({
  number,
  title,
  text,
  children,
}: {
  number: number
  title: string
  text: string
  children: ReactNode
}) {
  return (
    <li className="ob-home-setup__item">
      <span aria-hidden className="ob-home-setup__number">
        {number}
      </span>
      <div className="ob-home-setup__copy">
        <h3 className="ob-home-setup__title">{title}</h3>
        <p className="ob-settings-muted">{text}</p>
      </div>
      <div className="ob-home-setup__action">{children}</div>
    </li>
  )
}
