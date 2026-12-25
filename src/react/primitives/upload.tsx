import {
  useState,
  type ChangeEvent,
  type DragEvent,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import { FileArrowUp, Plus, Upload } from '../icons'
import { cn } from '../lib/cn'
import { Button, buttonClassName, type ButtonSize } from './button'

const DEFAULT_ACCEPT =
  '.docx,.pdf,.txt,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document'

function carriesFiles(event: DragEvent<HTMLElement>) {
  return event.dataTransfer.types.includes('Files')
}

export interface DropZoneProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'onDrop' | 'onDragEnter' | 'onDragOver' | 'onDragLeave'
> {
  children: ReactNode
  onFiles: (files: File[]) => void
  pending?: boolean
  disabled?: boolean
  dragging?: boolean
  dropLabel?: ReactNode
}

export function DropZone({
  children,
  onFiles,
  pending = false,
  disabled = false,
  dragging,
  dropLabel = 'Drop to upload to this matter',
  className,
  ...props
}: DropZoneProps) {
  const [internalDragging, setInternalDragging] = useState(false)
  const active = dragging ?? internalDragging
  return (
    <div
      {...props}
      className={cn('ob-dropzone', disabled && 'is-disabled', className)}
      aria-busy={pending || undefined}
      onDragEnter={(event) => {
        if (disabled || !carriesFiles(event)) return
        event.preventDefault()
        setInternalDragging(true)
      }}
      onDragOver={(event) => {
        if (disabled || !carriesFiles(event)) return
        event.preventDefault()
      }}
      onDragLeave={(event) => {
        const next = event.relatedTarget
        if (next instanceof Node && event.currentTarget.contains(next)) return
        setInternalDragging(false)
      }}
      onDrop={(event) => {
        if (!carriesFiles(event)) return
        event.preventDefault()
        setInternalDragging(false)
        if (disabled) return
        const files = Array.from(event.dataTransfer.files ?? [])
        if (files.length > 0) onFiles(files)
      }}
    >
      {children}
      {active && !disabled ? (
        <div aria-hidden="true" className="ob-dropzone__overlay">
          <span className="ob-dropzone__drop-label">
            <FileArrowUp size={16} aria-hidden="true" />
            {dropLabel}
          </span>
        </div>
      ) : null}
    </div>
  )
}

export interface UploadButtonProps {
  onFiles: (files: File[]) => void
  label?: string
  inputLabel?: string
  pending?: boolean
  activeFile?: string | null
  disabled?: boolean
  multiple?: boolean
  accept?: string
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: ButtonSize
  className?: string
}

export function UploadButton({
  onFiles,
  label = 'Upload',
  inputLabel = 'Upload document',
  pending = false,
  activeFile = null,
  disabled = false,
  multiple = true,
  accept = DEFAULT_ACCEPT,
  variant = 'secondary',
  size = 'md',
  className,
}: UploadButtonProps) {
  function choose(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    if (files.length > 0) onFiles(files)
    event.target.value = ''
  }
  return (
    <label
      className={cn(
        'ob-upload-button',
        buttonClassName({ variant, size }),
        pending && 'is-pending',
        disabled && 'is-disabled',
        className,
      )}
    >
      {pending ? (
        activeFile ? (
          `Uploading ${activeFile}…`
        ) : (
          'Uploading…'
        )
      ) : (
        <>
          <Upload size={16} aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
      <input
        type="file"
        multiple={multiple}
        accept={accept}
        className="ob-sr"
        disabled={pending || disabled}
        aria-label={inputLabel}
        onChange={choose}
      />
    </label>
  )
}

export interface NewDocumentButtonProps {
  onClick: () => void
  label?: string
  variant?: 'primary' | 'secondary'
  size?: ButtonSize
  pending?: boolean
  disabled?: boolean
  className?: string
}

export function NewDocumentButton({
  onClick,
  label = 'New document',
  variant = 'primary',
  size = 'md',
  pending = false,
  disabled = false,
  className,
}: NewDocumentButtonProps) {
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={disabled || pending}
      iconStart={<Plus size={16} aria-hidden="true" />}
      onClick={onClick}
      className={className}
    >
      {label}
    </Button>
  )
}

export type MatterDropZoneProps = DropZoneProps
export type MatterUploadButtonProps = UploadButtonProps
export { DropZone as MatterDropZone, UploadButton as MatterUploadButton }
