import { useId, type FormEvent, type RefObject } from 'react'
import { Button } from '../../primitives/button'
import { MagnifyingGlass, X } from '../../icons'
import { cn } from '../../lib/cn'

export interface SearchCommandBarProps {
  isSearching: boolean
  inputRef?: RefObject<HTMLInputElement | null>
  onClear: () => void
  onQueryChange: (query: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  query: string
  label?: string
  placeholder?: string
  inputId?: string
  autoFocus?: boolean
  className?: string
}

export function SearchCommandBar({
  isSearching,
  inputRef,
  onClear,
  onQueryChange,
  onSubmit,
  query,
  label = 'Search case law and legislation',
  placeholder = 'Act, citation, party, or point of law',
  inputId,
  autoFocus = false,
  className,
}: SearchCommandBarProps) {
  const generatedId = useId()
  const id = inputId ?? `legal-sources-search-${generatedId}`
  return (
    <form
      className={cn('ob-research-searchbar', className)}
      role="search"
      onSubmit={onSubmit}
    >
      <div className="ob-research-searchbar__field">
        <MagnifyingGlass
          aria-hidden="true"
          size={18}
          className="ob-research-searchbar__icon"
        />
        <label className="ob-sr" htmlFor={id}>
          {label}
        </label>
        <input
          ref={inputRef}
          id={id}
          className="ob-research-searchbar__input"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={placeholder}
          name="query"
          type="search"
          autoFocus={autoFocus}
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            className="ob-research-searchbar__clear"
            onClick={onClear}
          >
            <X aria-hidden size={14} />
          </button>
        ) : null}
        <Button type="submit" size="sm" loading={isSearching}>
          {isSearching ? 'Searching…' : 'Search'}
        </Button>
      </div>
    </form>
  )
}
