import { FileText, Plus, Upload } from '../../icons'
import { Badge } from '../../primitives/badge'
import { Button } from '../../primitives/button'
import { PageScaffold } from '../../shell/page-scaffold'
import { StatusDot } from '../../primitives/status-dot'
import { formatDate } from './format'
import { MatterExportPackSection } from './matter-export-pack'
import { MatterOverview } from './matter-overview'
import { MatterSavedSources } from './matter-saved-sources'
import type {
  MatterDocumentRecord,
  MatterExportPack,
  MatterOpenWork,
  MatterRecord,
  SavedMatterSource,
} from './types'

export interface MatterRouteViewProps {
  matter: MatterRecord
  documents?: readonly MatterDocumentRecord[]
  documentsLoading?: boolean
  openWork?: MatterOpenWork | null
  openWorkUnavailable?: boolean
  sources?: readonly SavedMatterSource[]
  sourcesLoading?: boolean
  sourcesError?: string | null
  isOwner?: boolean
  exportPackEnabled?: boolean
  exportPack?: MatterExportPack | null
  onBack?: () => void
  onUpload?: () => void
  onNewDocument?: () => void
  onShare?: () => void
  onEthicalWalls?: () => void
  onTransfer?: () => void
  onDelete?: () => void
  onReviewVerify?: () => void
  onReviewRedact?: () => void
  onOpenDocument?: (documentId: string) => void
  onGenerateExportPack?: () =>
    Promise<MatterExportPack | void> | MatterExportPack | void
  onOpenSource?: (source: SavedMatterSource) => void
  onRemoveSource?: (source: SavedMatterSource) => void
}

export function MatterRouteView({
  matter,
  documents = [],
  documentsLoading = false,
  openWork = null,
  openWorkUnavailable = false,
  sources = [],
  sourcesLoading = false,
  sourcesError = null,
  isOwner = false,
  exportPackEnabled = true,
  exportPack = null,
  onBack,
  onUpload,
  onNewDocument,
  onShare,
  onEthicalWalls,
  onTransfer,
  onDelete,
  onReviewVerify,
  onReviewRedact,
  onOpenDocument,
  onGenerateExportPack,
  onOpenSource,
  onRemoveSource,
}: MatterRouteViewProps) {
  return (
    <PageScaffold
      compact
      title={matter.name}
      eyebrow={
        <>
          {matter.clientReference ? (
            <span className="ob-settings-mono">{matter.clientReference}</span>
          ) : null}
          <StatusDot tone={matter.status === 'active' ? 'success' : 'neutral'}>
            {matter.status === 'active'
              ? 'Active'
              : matter.status === 'archived'
                ? 'Archived'
                : 'Deleted'}
          </StatusDot>
        </>
      }
      actions={
        <>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            iconStart={<Upload size={16} aria-hidden />}
            onClick={onUpload}
          >
            Upload
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            iconStart={<Plus size={16} aria-hidden />}
            onClick={onNewDocument}
          >
            New document
          </Button>
          {isOwner ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onShare}
            >
              Share
            </Button>
          ) : null}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onEthicalWalls}
          >
            Ethical walls
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={onTransfer}>
            Transfer
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={onDelete}>
            Delete
          </Button>
        </>
      }
    >
      <div className="ob-matter-layout">
        <div className="ob-matter-layout__main">
          <section
            aria-labelledby="matter-documents"
            className="ob-settings-stack"
          >
            <div className="ob-settings-spread">
              <h2 id="matter-documents" className="ob-settings-section-title">
                Documents
              </h2>
              <span className="ob-settings-caption">
                {documentsLoading
                  ? 'Reading documents…'
                  : `${documents.length} ${documents.length === 1 ? 'file' : 'files'}`}
              </span>
            </div>
            {documentsLoading ? (
              <p className="ob-settings-muted">Loading documents…</p>
            ) : documents.length === 0 ? (
              <div className="ob-settings-empty">
                No documents yet. Upload a Word, PDF or text file to start.
              </div>
            ) : (
              <ul className="ob-matter-doc-list">
                {documents.map((document) => {
                  const version = document.currentVersion
                  return (
                    <li key={document.id} className="ob-matter-doc">
                      <Button
                        variant="ghost"
                        className="ob-matter-doc__button"
                        onClick={() => onOpenDocument?.(document.id)}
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
                      </Button>
                      {version?.redaction ? (
                        <Badge tone="success">Redacted</Badge>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <MatterExportPackSection
            matterName={matter.name}
            enabled={exportPackEnabled}
            defaultPack={exportPack}
            onGenerate={onGenerateExportPack}
          />
        </div>

        <aside aria-label="Matter details" className="ob-matter-layout__rail">
          <MatterOverview
            matter={matter}
            openWork={openWork}
            openWorkUnavailable={openWorkUnavailable}
            onReviewVerify={onReviewVerify}
            onReviewRedact={onReviewRedact}
          />
          <MatterSavedSources
            sources={sources}
            loading={sourcesLoading}
            error={sourcesError}
            onOpen={onOpenSource}
            onRemove={onRemoveSource}
          />
          {onBack ? (
            <Button type="button" variant="ghost" size="sm" onClick={onBack}>
              Back to matters
            </Button>
          ) : null}
        </aside>
      </div>
    </PageScaffold>
  )
}
