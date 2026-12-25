import { useState } from 'react'
import { Button } from '../../../primitives/button'
import { ShareNetwork } from '../../../icons'

export interface ShareOutputProps {
  filename: string
  ready?: boolean
  getBlob?: () => Blob | null
  onShare?: () => Promise<string | void> | string | void
  label?: string
  disabled?: boolean
}

export function ShareOutput({
  filename,
  ready = true,
  getBlob,
  onShare,
  label = 'Share',
  disabled = false,
}: ShareOutputProps) {
  const [status, setStatus] = useState('')

  async function share() {
    setStatus('')
    if (onShare) {
      try {
        const message = await onShare()
        if (typeof message === 'string') setStatus(message)
        return
      } catch {
        setStatus(
          'The copy could not be shared. Download it to share it manually.',
        )
        return
      }
    }
    if (
      typeof navigator === 'undefined' ||
      typeof navigator.share !== 'function' ||
      !getBlob
    ) {
      setStatus(
        'Sharing is not available in this browser. Download the copy to share it manually.',
      )
      return
    }
    const blob = getBlob()
    if (!blob) return
    const file = new File([blob], filename, { type: blob.type })
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: filename })
        setStatus('Copy shared.')
      } else {
        setStatus('Download the copy to share it manually.')
      }
    } catch (error) {
      setStatus(
        error instanceof DOMException && error.name === 'AbortError'
          ? 'Sharing cancelled.'
          : 'The copy could not be shared. Download it to share it manually.',
      )
    }
  }

  return (
    <span className="rd-share">
      <Button
        variant="secondary"
        size="sm"
        disabled={!ready || disabled}
        onClick={() => void share()}
        iconStart={<ShareNetwork size={14} aria-hidden="true" />}
      >
        {label}
      </Button>
      <span className="rd-share__status" role="status">
        {status}
      </span>
    </span>
  )
}
