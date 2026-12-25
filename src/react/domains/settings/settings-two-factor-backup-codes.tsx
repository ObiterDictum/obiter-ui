import { useState } from 'react'
import { Button } from '../../primitives/button'

export interface BackupCodesPanelProps {
  codes: readonly string[]
  onCopy?: (codes: readonly string[]) => void | Promise<void>
  onDownload?: (codes: readonly string[]) => void
}

export function BackupCodesPanel({
  codes,
  onCopy,
  onDownload,
}: BackupCodesPanelProps) {
  const [copied, setCopied] = useState(false)

  async function copyCodes() {
    try {
      if (onCopy) await onCopy(codes)
      else if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(codes.join('\n'))
      }
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  function downloadCodes() {
    if (onDownload) {
      onDownload(codes)
      return
    }
    if (typeof document === 'undefined' || typeof URL === 'undefined') return
    const blob = new Blob([`${codes.join('\n')}\n`], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'obiter-backup-codes.txt'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="ob-settings-form">
      <p className="ob-settings-muted">
        Store these backup codes somewhere safe. Each one works once if you lose
        access to your authenticator app.
      </p>
      <ul className="ob-settings-codes">
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className="ob-settings-actions">
        <Button type="button" variant="secondary" size="sm" onClick={copyCodes}>
          {copied ? 'Copied' : 'Copy'}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={downloadCodes}
        >
          Download (.txt)
        </Button>
      </div>
    </div>
  )
}
