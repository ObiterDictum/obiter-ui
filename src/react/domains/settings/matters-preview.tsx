import { FileText, Upload } from '../../icons'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { formatDate } from './format'
import { MatterTile } from './matters-table'
import type { MatterDocumentRecord, MatterRow } from './types'

export function MatterPreview({
  row,
  documents,
  onOpenMatter,
  onOpenDocument,
  onUpload,
}: {
  row: MatterRow
  documents: readonly MatterDocumentRecord[] | undefined
  onOpenMatter?: (matterId: string) => void
  onOpenDocument?: (matterId: string, documentId: string) => void
  onUpload?: (matterId: string) => void
}) {
  const matter = row.matter
  const files = documents ?? []

  return (
    <div className="ob-matters-preview" role="region" aria-label={matter.name}>
      <div className="ob-matters-preview__head">
        <MatterTile matter={matter} />
        <div className="ob-settings-stack ob-settings-stack--tight">
          <p className="ob-settings-item">{matter.name}</p>
          <p className="ob-settings-caption">
            {matter.clientReference ? (
              <span className="ob-settings-mono">{matter.clientReference}</span>
            ) : null}{' '}
            <span>{matter.primaryJurisdiction}</span>
          </p>
          {matter.legalDomains.length > 0 ? (
            <p className="ob-settings-caption">
              {matter.legalDomains.join(' · ')}
            </p>
          ) : null}
        </div>
      </div>

      <div className="ob-matters-preview__docs">
        <p className="ob-matters-preview__docs-head">
          <span>Documents</span>
          <span>
            {documents === undefined
              ? 'Loading…'
              : `${files.length} ${files.length === 1 ? 'file' : 'files'}`}
          </span>
        </p>
        {documents === undefined ? (
          <p className="ob-settings-muted">Reading documents…</p>
        ) : files.length === 0 ? (
          <p className="ob-settings-muted">No documents yet.</p>
        ) : (
          files.map((document) => {
            const version = document.currentVersion
            return (
              <div key={document.id} className="ob-matters-preview__doc">
                <button
                  type="button"
                  className="ob-matters-preview__doc-link"
                  onClick={() => onOpenDocument?.(matter.id, document.id)}
                >
                  <span aria-hidden className="ob-matters-doc-icon">
                    <FileText size={14} />
                  </span>
                  <span className="ob-settings-stack ob-settings-stack--tight">
                    <span className="ob-settings-item">
                      {document.displayName ?? document.filename}
                    </span>
                    <span className="ob-settings-caption">
                      {version
                        ? `Version ${version.versionNumber} · ${formatDate(version.createdAt)}`
                        : 'No version'}
                    </span>
                  </span>
                </button>
                {version?.redaction ? (
                  <Badge tone="success">Redacted</Badge>
                ) : null}
              </div>
            )
          })
        )}
      </div>

      <div className="ob-matters-preview__actions">
        <Button
          type="button"
          variant="secondary"
          className="ob-settings-grow"
          onClick={() => onOpenMatter?.(matter.id)}
        >
          Open matter
        </Button>
        <Button
          type="button"
          variant="secondary"
          iconStart={<Upload size={16} aria-hidden />}
          onClick={() => onUpload?.(matter.id)}
        >
          Upload
        </Button>
      </div>
    </div>
  )
}
