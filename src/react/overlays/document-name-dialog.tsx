import { useRef, useState, type FormEvent, type RefObject } from 'react'
import { Button } from '../primitives/button'
import {
  Dialog,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '../primitives/dialog'
import { Input } from '../primitives/input'
import { errorMessage } from './utils'

export const DOCUMENT_NAME_MAX_LENGTH = 200
export const DEFAULT_DOCUMENT_NAME = 'Untitled document'

const forbiddenDocumentNameCharacter = /[/\\\p{Cc}]/u

export type DocumentNameCheck =
  { ok: true; name: string } | { ok: false; error: string }

export function checkDocumentName(
  input: string,
  extension?: string,
): DocumentNameCheck {
  const trimmed = input.trim()
  const suffix = extension ? `.${extension.toLowerCase()}` : ''
  const name =
    suffix && trimmed.toLowerCase().endsWith(suffix)
      ? trimmed.slice(0, -suffix.length).trimEnd()
      : trimmed
  if (!name) return { ok: false, error: 'Enter a document name.' }
  if (name.length > DOCUMENT_NAME_MAX_LENGTH)
    return {
      ok: false,
      error: `Use ${DOCUMENT_NAME_MAX_LENGTH} characters or fewer.`,
    }
  if (forbiddenDocumentNameCharacter.test(name))
    return {
      ok: false,
      error: 'Names cannot contain slashes or control characters.',
    }
  return { ok: true, name }
}

export interface DocumentNameDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  submitLabel: string
  initialName: string
  extension?: string
  onSubmit: (name: string) => Promise<void> | void
}

export function DocumentNameDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  initialName,
  extension,
  onSubmit,
}: DocumentNameDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm" initialFocus={inputRef}>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <DocumentNameForm
          inputRef={inputRef}
          initialName={initialName}
          extension={extension}
          submitLabel={submitLabel}
          onSubmit={async (name) => {
            await onSubmit(name)
            onOpenChange(false)
          }}
        />
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  )
}

export interface NewDocumentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (name: string) => Promise<void> | void
}

export function NewDocumentDialog({
  open,
  onOpenChange,
  onCreate,
}: NewDocumentDialogProps) {
  return (
    <DocumentNameDialog
      open={open}
      onOpenChange={onOpenChange}
      title="New document"
      description="Name the Word document. You can rename it later."
      submitLabel="Create"
      initialName={DEFAULT_DOCUMENT_NAME}
      extension="docx"
      onSubmit={onCreate}
    />
  )
}

function DocumentNameForm({
  inputRef,
  initialName,
  extension,
  submitLabel,
  onSubmit,
}: {
  inputRef: RefObject<HTMLInputElement | null>
  initialName: string
  extension?: string
  submitLabel: string
  onSubmit: (name: string) => Promise<void> | void
}) {
  const [name, setName] = useState(initialName)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const checked = checkDocumentName(name, extension)
    if (!checked.ok) {
      setError(checked.error)
      return
    }
    setError(null)
    setPending(true)
    try {
      await onSubmit(checked.name)
    } catch (cause) {
      setError(errorMessage(cause, 'The name could not be saved. Try again.'))
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      noValidate
      className="ob-overlay-form"
      onSubmit={(event) => void submit(event)}
    >
      <Input
        ref={inputRef}
        label="Name"
        value={name}
        maxLength={
          DOCUMENT_NAME_MAX_LENGTH + (extension ? extension.length + 1 : 0)
        }
        error={error}
        trailing={extension ? `.${extension}` : undefined}
        autoComplete="off"
        spellCheck={false}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => {
          setName(event.target.value)
          if (error) setError(null)
        }}
      />
      <DialogFooter>
        <DialogClose
          render={
            <Button variant="ghost" type="button">
              Cancel
            </Button>
          }
        />
        <Button type="submit" loading={pending}>
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  )
}
