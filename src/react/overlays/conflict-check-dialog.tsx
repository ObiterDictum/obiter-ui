import { useState, type FormEvent } from 'react'
import { MagnifyingGlass, ShieldCheck } from '../icons'
import { Badge } from '../primitives/badge'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../primitives/dialog'
import { errorMessage, formatDateTime as defaultFormatDateTime } from './utils'

export type ConflictCheckMatchField =
  'matter_name' | 'client_reference' | 'description' | 'known_party'

export interface ConflictCheckMatch {
  matterId: string
  matterName: string
  clientReference?: string | null
  walledOff?: boolean
  status?: 'active' | 'archived'
  matchedFields: ConflictCheckMatchField[]
  matchedSnippet?: string | null
  createdAt: string
}

export interface ConflictCheckResult {
  query: string
  totalMatches: number
  matches: ConflictCheckMatch[]
  checkedAt: string
}

export interface ConflictCheckDialogProps {
  onCheck: (input: {
    query: string
    includeArchived: boolean
  }) => Promise<ConflictCheckResult>
  triggerLabel?: string
  onOpenMatter?: (matterId: string) => void
  formatDateTime?: (value: string) => string
}

const MATCH_FIELD_LABELS: Record<ConflictCheckMatchField, string> = {
  matter_name: 'Matter name',
  client_reference: 'Client reference',
  description: 'Description',
  known_party: 'Known party',
}

export function ConflictCheckDialog({
  onCheck,
  triggerLabel = 'Conflict check',
  onOpenMatter,
  formatDateTime = defaultFormatDateTime,
}: ConflictCheckDialogProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [includeArchived, setIncludeArchived] = useState(true)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ConflictCheckResult | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (query.trim().length < 2 || pending) return
    setPending(true)
    setError(null)
    try {
      setResult(await onCheck({ query: query.trim(), includeArchived }))
    } catch (cause) {
      setError(
        errorMessage(
          cause,
          'Conflict check could not be completed. Please try again.',
        ),
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <Button
        variant="secondary"
        size="md"
        iconStart={<ShieldCheck size={16} aria-hidden="true" />}
        onClick={() => setOpen(true)}
      >
        {triggerLabel}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="lg">
          <div className="ob-dialog-head">
            <div>
              <DialogTitle>Organisation conflict check</DialogTitle>
              <DialogDescription>
                Screen matter names, client references, descriptions, and known
                parties across the organisation without exposing walled-off
                document contents. Every conflict check is recorded in the audit
                log.
              </DialogDescription>
            </div>
            <DialogCloseButton />
          </div>

          <form
            onSubmit={(event) => void handleSubmit(event)}
            className="ob-conflict-form"
          >
            <div className="ob-conflict-form__row">
              <div className="ob-conflict-search">
                <MagnifyingGlass size={14} aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Conflict check search query"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Enter party name, client reference, or matter title…"
                  minLength={2}
                  maxLength={200}
                  className="ob-conflict-search__input"
                />
              </div>
              <Button
                type="submit"
                size="md"
                loading={pending}
                disabled={query.trim().length < 2}
              >
                Run check
              </Button>
            </div>
            <label className="ob-overlay-check">
              <input
                type="checkbox"
                checked={includeArchived}
                onChange={(event) => setIncludeArchived(event.target.checked)}
              />
              Include archived matters
            </label>
          </form>

          <div className="ob-conflict-results">
            {error ? (
              <p role="alert" className="ob-overlay-error">
                {error}
              </p>
            ) : null}
            {result ? (
              <>
                <div className="ob-conflict-results__summary">
                  <span>
                    {result.totalMatches === 0
                      ? `No conflicts found for “${result.query}”.`
                      : `${result.totalMatches} ${
                          result.totalMatches === 1
                            ? 'potential conflict'
                            : 'potential conflicts'
                        } for “${result.query}”`}
                  </span>
                  <span>Checked {formatDateTime(result.checkedAt)}</span>
                </div>
                {result.matches.length > 0 ? (
                  <ul className="ob-conflict-matches">
                    {result.matches.map((match) => (
                      <li key={match.matterId} className="ob-conflict-match">
                        <div className="ob-conflict-match__head">
                          <div className="ob-conflict-match__title">
                            {match.walledOff || !onOpenMatter ? (
                              <span>{match.matterName}</span>
                            ) : (
                              <button
                                type="button"
                                className="ob-link-button"
                                onClick={() => {
                                  setOpen(false)
                                  onOpenMatter(match.matterId)
                                }}
                              >
                                {match.matterName}
                              </button>
                            )}
                            {match.clientReference ? (
                              <span className="ob-mono-label">
                                {match.clientReference}
                              </span>
                            ) : null}
                            {match.walledOff ? (
                              <Badge tone="danger">Ethical wall active</Badge>
                            ) : null}
                            {match.status === 'archived' ? (
                              <Badge tone="neutral">Archived</Badge>
                            ) : null}
                          </div>
                          <span className="ob-overlay-hint">
                            {formatDateTime(match.createdAt)}
                          </span>
                        </div>
                        <div className="ob-conflict-match__fields">
                          {match.matchedFields.map((field) => (
                            <Badge key={field} tone="warning">
                              {MATCH_FIELD_LABELS[field]}
                            </Badge>
                          ))}
                        </div>
                        {match.matchedSnippet ? (
                          <p className="ob-conflict-match__snippet">
                            {match.matchedSnippet}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
