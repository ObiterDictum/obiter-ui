import { Card, CardBody, CardHead } from '../../primitives/card'
import { Button } from '../../primitives/button'
import { EmptyState } from '../../primitives/empty-state'
import { Skeleton } from '../../primitives/skeleton'
import type { SavedMatterSource } from './types'

export interface MatterSavedSourcesProps {
  sources?: readonly SavedMatterSource[]
  loading?: boolean
  error?: string | null
  onOpen?: (source: SavedMatterSource) => void
  onRemove?: (source: SavedMatterSource) => void
}

export function MatterSavedSources({
  sources = [],
  loading = false,
  error = null,
  onOpen,
  onRemove,
}: MatterSavedSourcesProps) {
  return (
    <Card aria-labelledby="matter-sources" className="ob-settings-card">
      <CardHead title="Sources" titleId="matter-sources">
        <span className="ob-settings-caption">{sources.length}</span>
      </CardHead>
      <CardBody>
        {loading ? (
          <Skeleton className="ob-settings-skeleton" />
        ) : error ? (
          <EmptyState
            title="Saved sources could not be loaded"
            body="Check your connection and try again."
          />
        ) : sources.length === 0 ? (
          <p className="ob-settings-muted">
            No sources saved yet. Save a judgment or provision from Search to
            keep it with this matter.
          </p>
        ) : (
          <ul className="ob-settings-list">
            {sources.map((source) => (
              <li key={source.id} className="ob-matter-source">
                <button
                  type="button"
                  className="ob-matter-source__main"
                  onClick={() => onOpen?.(source)}
                >
                  <span
                    className={
                      source.kind === 'case_law'
                        ? 'ob-matter-source__title ob-matter-source__title--case'
                        : 'ob-matter-source__title'
                    }
                  >
                    {source.title}
                  </span>
                  <span className="ob-settings-caption">
                    {source.citation ??
                      (source.kind === 'legislation'
                        ? 'Provision'
                        : 'Judgment')}
                  </span>
                </button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove ${source.title} from this matter`}
                  onClick={() => onRemove?.(source)}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}
