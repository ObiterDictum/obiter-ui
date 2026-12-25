import { Button } from '../../primitives/button'
import type { LegalSearchFetchResponse } from './types'

export interface SearchPaginationProps {
  response: LegalSearchFetchResponse
  loading?: boolean
  error?: string
  onLoadMore: () => void
}

export function SearchPagination({
  response,
  loading,
  error,
  onLoadMore,
}: SearchPaginationProps) {
  const pagination = response.pagination
  if (!pagination) {
    return response.estimatedTotalHits &&
      response.estimatedTotalHits > response.hits.length ? (
      <p className="ob-research-pagination__note">
        Top {response.hits.length} judgments shown. Refine the search to narrow
        the results.
      </p>
    ) : null
  }
  if (!pagination.hasMore && !error) return null

  return (
    <div className="ob-research-pagination">
      <p className="ob-research-pagination__note">
        Showing {response.hits.length} of about {pagination.estimatedTotalHits}{' '}
        judgments
      </p>
      {error ? (
        <p className="ob-research-pagination__error" role="alert">
          {error}
        </p>
      ) : null}
      <Button
        variant="secondary"
        size="sm"
        loading={loading}
        onClick={onLoadMore}
      >
        Load more
      </Button>
    </div>
  )
}
