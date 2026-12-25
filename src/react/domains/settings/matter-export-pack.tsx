import { useState } from 'react'
import { DownloadSimple, ShieldCheck } from '../../icons'
import { Button } from '../../primitives/button'
import { ErrorNotice } from './settings-fields'
import type { MatterExportPack } from './types'

export interface MatterExportPackSectionProps {
  matterName: string
  enabled?: boolean
  defaultPack?: MatterExportPack | null
  onGenerate?: () => Promise<MatterExportPack | void> | MatterExportPack | void
}

export function MatterExportPackSection({
  matterName,
  enabled = true,
  defaultPack = null,
  onGenerate,
}: MatterExportPackSectionProps) {
  const [lastPack, setLastPack] = useState<MatterExportPack | null>(defaultPack)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!enabled) return null

  async function handleGenerate() {
    setPending(true)
    setError(null)
    try {
      const pack = await onGenerate?.()
      if (pack) setLastPack(pack)
    } catch {
      setError('Export pack could not be generated.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section
      aria-labelledby="matter-export-pack"
      className="ob-matter-export-pack"
    >
      <div className="ob-settings-panel ob-settings-stack">
        <div className="ob-settings-spread">
          <div className="ob-settings-stack ob-settings-stack--tight">
            <div className="ob-settings-inline">
              <ShieldCheck
                size={15}
                className="ob-settings-muted-icon"
                aria-hidden
              />
              <h2 id="matter-export-pack" className="ob-settings-section-title">
                Client &amp; court export pack
              </h2>
            </div>
            <p className="ob-settings-caption">
              Generates a tamper-evident bundle manifest for {matterName} with
              clean document SHA-256 hashes (internal comments stripped), the
              redaction audit schedule, citation verification summary, and an
              Ed25519 signature.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            loading={pending}
            onClick={() => void handleGenerate()}
            iconStart={<DownloadSimple size={13} aria-hidden />}
          >
            {pending ? 'Generating…' : 'Export pack'}
          </Button>
        </div>

        {error ? <ErrorNotice message={error} /> : null}

        {lastPack ? (
          <div role="status" className="ob-matter-pack-summary">
            <span>
              {lastPack.documents.length}{' '}
              {lastPack.documents.length === 1 ? 'document' : 'documents'}
            </span>
            <span>
              {lastPack.redactionSchedule.length} redaction{' '}
              {lastPack.redactionSchedule.length === 1 ? 'run' : 'runs'}
            </span>
            <span>
              {lastPack.verificationReport.length} verification{' '}
              {lastPack.verificationReport.length === 1 ? 'run' : 'runs'}
            </span>
            <span>
              {lastPack.signatureAlgorithm === 'ed25519' && lastPack.keyId
                ? `Signed (${lastPack.keyId})`
                : 'Unsigned (server signing key not configured)'}
            </span>
            <span className="ob-settings-mono ob-settings-subtle">
              sha256:{lastPack.manifestSha256.slice(0, 12)}…
            </span>
          </div>
        ) : null}
      </div>
    </section>
  )
}
