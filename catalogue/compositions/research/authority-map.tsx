import { useMemo, useState } from 'react'
import { Input } from '@obiter/ui'
import type { AuthorityMapCatalogItem } from '@obiter/ui/research'

type KindFilter = 'all' | AuthorityMapCatalogItem['kind']

const kindFilters: Array<{ id: KindFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'concept', label: 'Concepts' },
  { id: 'test', label: 'Tests' },
  { id: 'authority', label: 'Authorities' },
]

const catalog: AuthorityMapCatalogItem[] = [
  {
    id: 'concept-duty-of-care',
    kind: 'concept',
    label: 'Duty of care',
    subtitle: 'Synthetic private law concept',
    edgeCount: 4,
  },
  {
    id: 'test-foreseeability',
    kind: 'test',
    label: 'Reasonable foreseeability',
    subtitle: 'Synthetic test for economic loss',
    edgeCount: 3,
  },
  {
    id: 'authority-foxglove',
    kind: 'authority',
    label: 'Foxglove Logistics Ltd v Harrowgate HA',
    subtitle: '[2026] EWHC 114 (Synthetic)',
    edgeCount: 5,
  },
  {
    id: 'authority-meadowbank',
    kind: 'authority',
    label: 'Meadowbank Foods Ltd v Calder & Sons',
    subtitle: '[2026] EWCA Civ 42 (Synthetic)',
    edgeCount: 4,
  },
  {
    id: 'authority-act',
    kind: 'authority',
    label: 'Synthetic Public Services Act 2026',
    subtitle: '2026 c. 12 · s. 4',
    edgeCount: 2,
  },
]

function kindLabel(kind: AuthorityMapCatalogItem['kind']) {
  if (kind === 'concept') return 'Concept'
  if (kind === 'test') return 'Test'
  return 'Authority'
}

export function AuthorityMapComposition() {
  const [query, setQuery] = useState('')
  const [kindFilter, setKindFilter] = useState<KindFilter>('all')
  const [selectedId, setSelectedId] = useState(catalog[0]?.id ?? '')
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return catalog.filter((item) => {
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false
      if (!needle) return true
      return (
        item.label.toLowerCase().includes(needle) ||
        (item.subtitle ?? '').toLowerCase().includes(needle)
      )
    })
  }, [kindFilter, query])
  const selected = catalog.find((item) => item.id === selectedId) ?? null
  return (
    <div className="ob-research-stage ob-research-stage--framed">
      <div className="ob-research-authority">
        <header className="ob-research-authority__header">
          <div className="ob-research-authority__title-wrap">
            <h3 className="ob-research-authority__title">Authority map</h3>
            <p className="ob-research-authority__subtitle">
              Interactive graph of legal concepts, tests and verified case-law
              connections. Synthetic fixture only.
            </p>
          </div>
          <div className="ob-research-authority__stats">
            <span className="ob-research-authority__stat">5 authorities</span>
            <span className="ob-research-authority__stat">2 concepts</span>
            <span className="ob-research-authority__stat">3 tests</span>
            <span className="ob-research-authority__stat">
              12 verified links
            </span>
          </div>
        </header>
        <div className="ob-research-authority__layout">
          <aside className="ob-research-authority__sidebar">
            <div className="ob-research-authority__sidebar-head">
              <Input
                aria-label="Search concepts, tests, or authorities"
                placeholder="Search doctrines, tests, or citations…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <div className="ob-research-authority__filters">
                {kindFilters.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={kindFilter === filter.id}
                    className={
                      kindFilter === filter.id
                        ? 'ob-research-authority__filter is-active'
                        : 'ob-research-authority__filter'
                    }
                    onClick={() => setKindFilter(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
            {visible.length === 0 ? (
              <p className="ob-research-authority__empty">
                No matching concepts, tests, or authorities found.
              </p>
            ) : (
              <ul className="ob-research-authority__catalog">
                {visible.map((item) => {
                  const selectedItem = item.id === selected?.id
                  return (
                    <li key={`${item.kind}:${item.id}`}>
                      <button
                        type="button"
                        aria-pressed={selectedItem}
                        className={
                          selectedItem
                            ? 'ob-research-authority__catalog-item is-selected'
                            : 'ob-research-authority__catalog-item'
                        }
                        onClick={() => setSelectedId(item.id)}
                      >
                        <span className="ob-research-authority__catalog-row">
                          <span className="ob-research-authority__catalog-label">
                            {item.label}
                          </span>
                          <span className="ob-research-authority__catalog-count">
                            {item.edgeCount}
                          </span>
                        </span>
                        <span className="ob-research-authority__catalog-row">
                          <span className="ob-research-authority__catalog-subtitle">
                            {item.subtitle ?? kindLabel(item.kind)}
                          </span>
                          <span className="ob-research-authority__catalog-kind">
                            {kindLabel(item.kind)}
                          </span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </aside>
          <div className="ob-research-authority__stage">
            {selected ? (
              <>
                <p className="ob-research-authority__subtitle">
                  Focus: {selected.label}
                </p>
                <div className="ob-research-authority__graph">
                  <svg
                    viewBox="0 0 560 280"
                    width="560"
                    height="280"
                    role="img"
                    aria-label={`Synthetic authority map centred on ${selected.label}`}
                  >
                    <g
                      stroke="var(--obiter-border-strong)"
                      strokeWidth="1.5"
                      fill="none"
                    >
                      <line x1="280" y1="140" x2="140" y2="70" />
                      <line x1="280" y1="140" x2="140" y2="210" />
                      <line x1="280" y1="180" x2="300" y2="250" />
                      <line x1="320" y1="140" x2="430" y2="80" />
                      <line x1="320" y1="140" x2="430" y2="200" />
                      <line x1="140" y1="70" x2="80" y2="140" />
                      <line x1="140" y1="210" x2="80" y2="140" />
                    </g>
                    <g fill="var(--obiter-surface-raised)">
                      <rect
                        x="200"
                        y="112"
                        width="200"
                        height="56"
                        rx="8"
                        stroke="var(--obiter-brand)"
                        strokeWidth="2"
                      />
                      <rect
                        x="70"
                        y="46"
                        width="140"
                        height="44"
                        rx="8"
                        stroke="var(--obiter-border-strong)"
                      />
                      <rect
                        x="70"
                        y="186"
                        width="140"
                        height="44"
                        rx="8"
                        stroke="var(--obiter-border-strong)"
                      />
                      <rect
                        x="370"
                        y="56"
                        width="130"
                        height="44"
                        rx="8"
                        stroke="var(--obiter-border-strong)"
                      />
                      <rect
                        x="370"
                        y="176"
                        width="130"
                        height="44"
                        rx="8"
                        stroke="var(--obiter-border-strong)"
                      />
                      <rect
                        x="220"
                        y="230"
                        width="140"
                        height="36"
                        rx="8"
                        stroke="var(--obiter-border-strong)"
                      />
                    </g>
                    <g
                      fill="var(--obiter-text)"
                      fontFamily="var(--obiter-font-sans)"
                      fontSize="12"
                      textAnchor="middle"
                    >
                      <text x="300" y="136">
                        {selected.label.slice(0, 26)}
                      </text>
                      <text
                        x="300"
                        y="154"
                        fill="var(--obiter-text-muted)"
                        fontSize="10"
                      >
                        {kindLabel(selected.kind)}
                      </text>
                      <text x="140" y="73">
                        Duty of care
                      </text>
                      <text x="140" y="213">
                        Foreseeability
                      </text>
                      <text x="435" y="83">
                        Foxglove
                      </text>
                      <text x="435" y="203">
                        Meadowbank
                      </text>
                      <text x="290" y="252">
                        s. 4 review route
                      </text>
                    </g>
                  </svg>
                </div>
              </>
            ) : (
              <div className="ob-research-authority__empty">
                Select a concept, legal test, or authority on the left to
                explore its verified map.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
