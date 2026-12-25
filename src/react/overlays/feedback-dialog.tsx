import { useId, useState, type FormEvent } from 'react'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../primitives/dialog'
import { Select } from '../primitives/select'
import { errorMessage } from './utils'

export type FeedbackKind = 'problem' | 'idea' | 'question'

export interface FeedbackPayload {
  kind: FeedbackKind
  message: string
  includePage: boolean
  pagePath?: string
  appVersion?: string
  platform?: string
}

export interface FeedbackDialogProps {
  onClose: () => void
  onSubmit?: (payload: FeedbackPayload) => Promise<void> | void
  pagePath?: string
  appVersion?: string
  platform?: string
}

const KIND_OPTIONS = [
  { value: 'problem', label: 'Problem' },
  { value: 'idea', label: 'Idea' },
  { value: 'question', label: 'Question' },
]

export function FeedbackDialog({
  onClose,
  onSubmit,
  pagePath = '/matters/m-1042',
  appVersion = 'development',
  platform = 'web',
}: FeedbackDialogProps) {
  const [kind, setKind] = useState<FeedbackKind>('problem')
  const [message, setMessage] = useState('')
  const [includePage, setIncludePage] = useState(true)
  const [state, setState] = useState<'editing' | 'sending' | 'sent'>('editing')
  const [error, setError] = useState<string | null>(null)
  const countId = useId()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'sending') return
    setState('sending')
    setError(null)
    try {
      await onSubmit?.({
        kind,
        message: message.trim(),
        includePage,
        ...(includePage ? { pagePath, appVersion, platform } : {}),
      })
      setState('sent')
    } catch (cause) {
      setError(
        errorMessage(cause, 'Could not send feedback. Please try again.'),
      )
      setState('editing')
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && state !== 'sending') onClose()
      }}
    >
      <DialogContent size="md">
        <DialogTitle>Send feedback</DialogTitle>
        <DialogDescription>
          Tell us what went wrong or what could be clearer. Please leave out
          confidential information.
        </DialogDescription>
        {state === 'sent' ? (
          <div className="ob-overlay-stack">
            <p role="status" className="ob-overlay-status">
              Thanks. We read every message.
            </p>
            <div className="ob-overlay-actions">
              <Button onClick={onClose}>Close</Button>
            </div>
          </div>
        ) : (
          <form
            className="ob-overlay-form"
            onSubmit={(event) => void submit(event)}
          >
            <Select
              label="Kind"
              value={kind}
              onValueChange={(next) => {
                if (
                  next === 'problem' ||
                  next === 'idea' ||
                  next === 'question'
                )
                  setKind(next)
              }}
              options={KIND_OPTIONS}
            />
            <label className="ob-overlay-field">
              <span className="ob-field__label">Message</span>
              <textarea
                required
                maxLength={4000}
                aria-label="Message"
                aria-describedby={countId}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="ob-overlay-textarea"
              />
            </label>
            <p id={countId} className="ob-overlay-counter">
              {message.length} / 4,000
            </p>
            <label className="ob-overlay-check">
              <input
                type="checkbox"
                checked={includePage}
                onChange={(event) => setIncludePage(event.target.checked)}
              />
              Include the page I'm on
            </label>
            <p className="ob-overlay-hint">
              Includes only the page path, app version and platform. No document
              text, filenames, matter names or selection contents.
            </p>
            {error ? (
              <p role="alert" className="ob-overlay-error">
                {error}
              </p>
            ) : null}
            <div className="ob-overlay-actions">
              <Button
                type="button"
                variant="secondary"
                disabled={state === 'sending'}
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={state === 'sending'}
                disabled={!message.trim() || state === 'sending'}
              >
                {state === 'sending' ? 'Sending…' : 'Send'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
