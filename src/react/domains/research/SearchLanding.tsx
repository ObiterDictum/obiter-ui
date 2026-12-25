import { Button } from '../../primitives/button'
import { Card, CardBody, CardFoot, CardHead } from '../../primitives/card'
import { judgmentCoverage, SEARCH_EXAMPLE_QUERIES } from './search-helpers'
import type { SearchCourtShortcut } from './types'

export interface SearchLandingProps {
  courtLabel: string
  courtShortcuts: SearchCourtShortcut[]
  recentSearches: string[]
  onCourtShortcut: (court: string) => void
  onRecentSearch: (query: string) => void
  onRunQuery: (query: string) => void
  onClearRecents: () => void
  examples?: readonly { query: string; detail: string }[]
}

export function SearchLanding({
  courtLabel,
  courtShortcuts,
  recentSearches,
  onCourtShortcut,
  onRecentSearch,
  onRunQuery,
  onClearRecents,
  examples = SEARCH_EXAMPLE_QUERIES,
}: SearchLandingProps) {
  return (
    <div className="ob-research-landing">
      <div className="ob-research-landing__main">
        <section aria-labelledby="search-recent">
          <div className="ob-research-landing__head">
            <h2 id="search-recent" className="ob-research-landing__title">
              Recent searches
            </h2>
            {recentSearches.length > 0 ? (
              <Button variant="ghost" size="sm" onClick={onClearRecents}>
                Clear
              </Button>
            ) : null}
          </div>
          <Card>
            {recentSearches.length > 0 ? (
              <ul className="ob-research-landing__list">
                {recentSearches.map((search) => (
                  <li key={search}>
                    <button
                      type="button"
                      className="ob-research-landing__item"
                      onClick={() => onRecentSearch(search)}
                    >
                      {search}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <CardBody className="ob-research-landing__card-body">
                <p className="ob-research-landing__note">
                  Your recent queries appear here. They stay in this browser
                  session.
                </p>
              </CardBody>
            )}
          </Card>
        </section>

        <section aria-labelledby="search-courts">
          <div className="ob-research-landing__head">
            <h2 id="search-courts" className="ob-research-landing__title">
              Court shortcuts
            </h2>
            <span className="ob-research-landing__meta">{courtLabel}</span>
          </div>
          <Card>
            <CardBody className="ob-research-landing__card-body ob-research-landing__shortcuts">
              {courtShortcuts.map((shortcut) => (
                <Button
                  key={shortcut.code}
                  variant="secondary"
                  size="sm"
                  onClick={() => onCourtShortcut(shortcut.code)}
                >
                  {shortcut.label}
                </Button>
              ))}
            </CardBody>
            <CardFoot>
              <span>
                Search judgments across stored UK courts and tribunals.
              </span>
            </CardFoot>
          </Card>
          <p className="ob-research-landing__coverage">{judgmentCoverage}</p>
        </section>
      </div>

      <aside className="ob-research-landing__side">
        <section aria-labelledby="search-tips">
          <div className="ob-research-landing__head">
            <h2 id="search-tips" className="ob-research-landing__title">
              Example searches
            </h2>
          </div>
          <Card>
            <CardBody className="ob-research-landing__card-body ob-research-landing__examples">
              {examples.map((example) => (
                <button
                  key={example.query}
                  type="button"
                  onClick={() => onRunQuery(example.query)}
                  className="ob-research-landing__example"
                >
                  <span className="ob-research-landing__example-query">
                    {example.query}
                  </span>
                  <span className="ob-research-landing__example-detail">
                    {example.detail}
                  </span>
                </button>
              ))}
            </CardBody>
            <CardFoot>
              <span>
                A case name, a citation or a phrase from a judgment all work.
              </span>
            </CardFoot>
          </Card>
        </section>
        <Card>
          <CardHead title="Sources" />
          <CardBody>
            <p className="ob-research-landing__note">
              Case law comes from The National Archives (Find Case Law) and
              legislation from legislation.gov.uk. Every result links to the
              source it came from.
            </p>
          </CardBody>
        </Card>
      </aside>
    </div>
  )
}
