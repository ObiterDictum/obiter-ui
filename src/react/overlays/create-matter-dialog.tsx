import { useState, type FormEvent } from 'react'
import { Plus } from '../icons'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '../primitives/dialog'
import { Input } from '../primitives/input'
import { errorMessage } from './utils'

export interface CreateMatterInput {
  name: string
  clientReference?: string
  primaryJurisdiction: string
}

export interface CreateMatterDialogProps {
  trigger?: string | null
  variant?: 'primary' | 'secondary'
  size?: 'sm' | 'md'
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onCreate: (input: CreateMatterInput) => Promise<void> | void
  onCreated?: (input: CreateMatterInput) => void
}

export function CreateMatterDialog({
  trigger = 'Create matter',
  variant = 'primary',
  size = 'sm',
  open: controlledOpen,
  onOpenChange,
  onCreate,
  onCreated,
}: CreateMatterDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false)
  const open = controlledOpen ?? uncontrolledOpen
  const setOpen = onOpenChange ?? setUncontrolledOpen
  const [name, setName] = useState('')
  const [clientReference, setClientReference] = useState('')
  const [primaryJurisdiction, setPrimaryJurisdiction] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    if (!name.trim() || !primaryJurisdiction.trim()) {
      setError('Matter name and primary jurisdiction are required.')
      return
    }
    const input: CreateMatterInput = {
      name: name.trim(),
      primaryJurisdiction: primaryJurisdiction.trim(),
      clientReference: clientReference.trim() || undefined,
    }
    setPending(true)
    try {
      await onCreate(input)
      setName('')
      setClientReference('')
      setPrimaryJurisdiction('')
      setOpen(false)
      onCreated?.(input)
    } catch (cause) {
      setError(
        errorMessage(cause, 'Could not create the matter. Please try again.'),
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger === null ? null : (
        <DialogTrigger
          render={
            <Button
              variant={variant}
              size={size}
              iconStart={<Plus size={14} aria-hidden="true" />}
            >
              {trigger}
            </Button>
          }
        />
      )}
      <DialogContent size="md">
        <div className="ob-dialog-head">
          <div className="ob-overlay-stack">
            <DialogTitle>Create a matter</DialogTitle>
            <DialogDescription>
              Matters are private workspaces scoped to your organisation.
            </DialogDescription>
          </div>
          <DialogCloseButton />
        </div>

        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="ob-overlay-form"
          noValidate
        >
          <Input
            label="Matter name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Acme Ltd v Beta Corp"
          />
          <div className="ob-overlay-grid">
            <Input
              label="Client reference"
              value={clientReference}
              onChange={(event) => setClientReference(event.target.value)}
              placeholder="e.g. ACME-2026-001"
            />
            <Input
              label="Primary jurisdiction"
              required
              value={primaryJurisdiction}
              onChange={(event) => setPrimaryJurisdiction(event.target.value)}
              placeholder="e.g. England & Wales"
            />
          </div>
          {error ? (
            <p role="alert" className="ob-overlay-error">
              {error}
            </p>
          ) : null}
          <div className="ob-overlay-actions">
            <DialogClose
              render={
                <Button variant="ghost" type="button">
                  Cancel
                </Button>
              }
            />
            <Button type="submit" loading={pending}>
              Create matter
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
