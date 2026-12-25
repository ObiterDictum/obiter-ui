import { useState } from 'react'
import { ShareNetwork } from '../icons'
import { Button } from '../primitives/button'
import { errorMessage } from './utils'

export interface ShareOutputProps {
  filename: string
  ready: boolean
  getBlob?: () => Blob | null
  onShare?: (input: {
    filename: string
    blob: Blob
    file: File
  }) => Promise<void> | void
  supported?: boolean
}

export function ShareOutput({
  filename,
  ready,
  getBlob,
  onShare,
  supported,
}: ShareOutputProps) {
  const [status, setStatus] = useState('')
  const [sharing, setSharing] = useState(false)
  const available =
    supported ??
    (typeof navigator !== 'undefined' &&
      'share' in navigator &&
      'canShare' in navigator)
  if (!available) return null

  async function share() {
    if (sharing) return
    const blob = getBlob
      ? getBlob()
      : new Blob(['[REDACTED]'], { type: 'application/pdf' })
    if (!blob) return
    setStatus('')
    setSharing(true)
    const file = new File([blob], filename, { type: blob.type })
    try {
      if (onShare) {
        await onShare({ filename, blob, file })
        setStatus('Copy shared.')
      } else if (
        typeof navigator !== 'undefined' &&
        navigator.canShare?.({ files: [file] })
      ) {
        await navigator.share({ files: [file], title: filename })
        setStatus('Copy shared.')
      } else {
        setStatus('Download the copy to share it manually.')
      }
    } catch (cause) {
      setStatus(
        cause instanceof DOMException && cause.name === 'AbortError'
          ? 'Sharing cancelled.'
          : errorMessage(
              cause,
              'The copy could not be shared. Download it to share it manually.',
            ),
      )
    } finally {
      setSharing(false)
    }
  }

  return (
    <span className="ob-share-output">
      <Button
        variant="secondary"
        disabled={!ready || sharing}
        loading={sharing}
        onClick={() => void share()}
        iconStart={<ShareNetwork size={16} aria-hidden="true" />}
      >
        Share
      </Button>
      <span className="ob-overlay-hint" role="status">
        {status}
      </span>
    </span>
  )
}
