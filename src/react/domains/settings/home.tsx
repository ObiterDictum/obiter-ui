import type { ReactNode } from 'react'
import { PageScaffold } from '../../shell/page-scaffold'
import {
  FirstRunChecklist,
  type FirstRunStep,
  type FirstRunStepId,
} from './first-run-checklist'
import { AttentionSection } from './home-attention-list'
import { HomeEmpty } from './home-empty'
import { RecentDocumentsCard, YourMattersCard } from './home-rail'
import type { HomeAttentionItem, MatterSummary, RecentDocument } from './types'

export interface HomeRouteViewProps {
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  empty?: boolean
  showSetupSteps?: boolean
  checklist?: {
    steps: readonly FirstRunStep[]
    onDismiss?: () => void
    onAction?: (stepId: FirstRunStepId) => void
  } | null
  attention?: {
    items: readonly HomeAttentionItem[]
    total?: number
    loading?: boolean
    error?: string | null
  }
  recentDocuments?: readonly RecentDocument[]
  documentsLoading?: boolean
  matters?: readonly MatterSummary[]
  mattersLoading?: boolean
  mattersError?: string | null
  totalMatters?: number
  onOpenAttention?: (item: HomeAttentionItem) => void
  onOpenDocument?: (document: RecentDocument) => void
  onOpenMatter?: (matter: MatterSummary) => void
  onCreateMatter?: () => void
  onUpload?: () => void
  onSearch?: (query: string) => void
  onStepAction?: (stepId: FirstRunStepId) => void
}

export function HomeRouteView({
  eyebrow,
  title,
  description,
  actions,
  empty = false,
  showSetupSteps = true,
  checklist,
  attention,
  recentDocuments = [],
  documentsLoading = false,
  matters = [],
  mattersLoading = false,
  mattersError = null,
  totalMatters = matters.length,
  onOpenAttention,
  onOpenDocument,
  onOpenMatter,
  onCreateMatter,
  onUpload,
  onSearch,
  onStepAction,
}: HomeRouteViewProps) {
  return (
    <PageScaffold
      eyebrow={eyebrow}
      title={title}
      description={description}
      actions={actions}
    >
      {checklist && checklist.steps.length > 0 ? (
        <FirstRunChecklist
          steps={checklist.steps}
          onDismiss={checklist.onDismiss}
          onAction={checklist.onAction ?? onStepAction}
        />
      ) : null}
      {empty ? (
        <HomeEmpty
          showSetupSteps={showSetupSteps}
          onCreateMatter={onCreateMatter}
          onUpload={onUpload}
          onSearch={onSearch}
          onStepAction={onStepAction}
        />
      ) : (
        <div className="ob-home-grid">
          <AttentionSection
            items={attention?.items ?? []}
            total={attention?.total}
            loading={attention?.loading}
            error={attention?.error}
            onOpen={onOpenAttention}
          />
          <aside aria-label="Recent work" className="ob-home-rail">
            <RecentDocumentsCard
              documents={recentDocuments}
              loading={documentsLoading}
              onOpen={onOpenDocument}
            />
            <YourMattersCard
              matters={matters}
              loading={mattersLoading}
              error={mattersError}
              totalMatters={totalMatters}
              onOpen={onOpenMatter}
            />
          </aside>
        </div>
      )}
    </PageScaffold>
  )
}
