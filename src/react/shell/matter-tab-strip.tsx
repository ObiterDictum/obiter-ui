import type { ReactNode } from 'react'
import { DotsThree, SidebarSimple, Trash, X } from '../icons'
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from '../primitives/menu'
import { cn } from '../lib/cn'
import {
  DocumentTrackChangesMark,
  SaveStateMark,
} from './document-tab-save-indicator'
import {
  MatterTabButton,
  TabIcon,
  tabAccessibleName,
} from './matter-tab-button'
import { MatterNewItemMenu } from './matter-tab-new-menu'
import type { AppPlatform, DocumentTabStatus, MatterTab } from './types'

type Statuses = Readonly<Record<string, DocumentTabStatus>>

export interface MatterTabStripProps {
  tabs: readonly MatterTab[]
  activeId: string | null
  platform?: AppPlatform
  compact?: boolean
  statuses?: Statuses
  canManageDocuments?: boolean
  sideOpen?: boolean
  presence?: ReactNode
  panelToggle?: ReactNode
  isMac?: boolean
  onSelectTab: (id: string) => void
  onCloseTab: (id: string) => void
  onOpenToSide?: (id: string) => void
  onCloseSide?: () => void
  onDeleteDocument?: (documentId: string) => void
  onTabDrag?: (id: string | null) => void
  onNewDocument?: () => void
  onUploadDocuments?: () => void
  onVerify?: () => void
  onRedact?: () => void
  onPromoteTab?: (id: string) => void
  newItemBusy?: boolean
  className?: string
}

function statusFor(
  tab: MatterTab | null | undefined,
  statuses: Statuses,
): DocumentTabStatus | null {
  if (!tab || tab.kind !== 'document' || !tab.target) return null
  return statuses[tab.target] ?? null
}

function activeDocumentName(
  tabs: readonly MatterTab[],
  activeId: string | null,
): string | null {
  const active = tabs.find((tab) => tab.id === activeId)
  if (active?.kind === 'document') return active.title
  const lastDocument = [...tabs]
    .reverse()
    .find((tab) => tab.kind === 'document')
  return lastDocument?.title ?? null
}

export function MatterTabStrip({
  tabs,
  activeId,
  platform = 'web',
  compact = false,
  statuses = {},
  canManageDocuments = false,
  sideOpen = false,
  presence,
  panelToggle,
  isMac,
  onSelectTab,
  onCloseTab,
  onOpenToSide,
  onCloseSide,
  onDeleteDocument,
  onTabDrag,
  onNewDocument,
  onUploadDocuments,
  onVerify,
  onRedact,
  onPromoteTab,
  newItemBusy = false,
  className,
}: MatterTabStripProps) {
  const activeTab = tabs.find((tab) => tab.id === activeId) ?? null
  const activeStatus = statusFor(activeTab, statuses)
  const activeDocumentId =
    activeTab?.kind === 'document' ? activeTab.target : null
  const activeDocName = activeDocumentName(tabs, activeId)
  const beside = [...tabs]
    .reverse()
    .find((tab) => tab.kind === 'document' && tab.id !== activeId)
  const newItemMenu = (
    <MatterNewItemMenu
      activeDocumentName={activeDocName}
      busy={newItemBusy}
      onNewDocument={onNewDocument}
      onUploadDocuments={onUploadDocuments}
      onVerify={onVerify}
      onRedact={onRedact}
    />
  )
  return (
    <div className={cn('ob-shell-tabstrip', className)}>
      {compact ? (
        <CompactTabs
          tabs={tabs}
          activeId={activeId}
          statuses={statuses}
          canManageDocuments={canManageDocuments}
          activeDocumentId={activeDocumentId}
          onSelectTab={onSelectTab}
          onDeleteDocument={onDeleteDocument}
        />
      ) : (
        <div className="ob-shell-tabstrip__main">
          <div
            role="group"
            aria-label="Open in this matter"
            className="ob-shell-tabstrip__tabs"
          >
            {tabs.map((tab) => (
              <MatterTabButton
                key={tab.id}
                tab={tab}
                platform={platform}
                active={tab.id === activeId}
                status={statusFor(tab, statuses)}
                isMac={isMac}
                onSelect={(selected) => onSelectTab(selected.id)}
                onClose={(closed) => onCloseTab(closed.id)}
                onPromote={onPromoteTab}
                onOpenToSide={onOpenToSide}
                onDelete={
                  canManageDocuments &&
                  onDeleteDocument &&
                  tab.kind === 'document'
                    ? () => onDeleteDocument(tab.target ?? '')
                    : undefined
                }
                onTabDrag={onTabDrag}
              />
            ))}
          </div>
          {newItemMenu}
        </div>
      )}
      {compact ? newItemMenu : null}
      {activeStatus ? (
        <DocumentTrackChangesMark trackChanges={activeStatus.trackChanges} />
      ) : null}
      {activeStatus && presence ? (
        <span className="ob-shell-tabstrip__presence">{presence}</span>
      ) : null}
      {compact ? null : (
        <OverflowMenu
          tabs={tabs}
          activeId={activeId}
          statuses={statuses}
          canManageDocuments={canManageDocuments}
          activeDocumentId={activeDocumentId}
          onSelectTab={onSelectTab}
          onDeleteDocument={onDeleteDocument}
        />
      )}
      {onCloseSide || onOpenToSide ? (
        <button
          type="button"
          aria-label={
            sideOpen ? 'Close split view' : 'Open a document to the side'
          }
          disabled={!sideOpen && !beside}
          onClick={() => {
            if (sideOpen) {
              onCloseSide?.()
              return
            }
            if (beside) onOpenToSide?.(beside.id)
          }}
          className="ob-shell-tabstrip__button"
        >
          {sideOpen ? (
            <X size={16} aria-hidden />
          ) : (
            <SidebarSimple
              size={16}
              aria-hidden
              className="ob-shell-tabstrip__button--flip"
            />
          )}
        </button>
      ) : null}
      {panelToggle}
    </div>
  )
}

function TabMenuActions({
  canManageDocuments,
  activeDocumentId,
  onDeleteDocument,
}: {
  canManageDocuments: boolean
  activeDocumentId: string | null
  onDeleteDocument?: (documentId: string) => void
}) {
  if (!canManageDocuments || !activeDocumentId || !onDeleteDocument) return null
  return (
    <>
      <MenuSeparator />
      <MenuItem
        onClick={() => onDeleteDocument(activeDocumentId)}
        className="ob-shell-menu-item--danger"
      >
        <Trash size={14} aria-hidden />
        Delete document
      </MenuItem>
    </>
  )
}

function OverflowMenu({
  tabs,
  activeId,
  statuses,
  canManageDocuments,
  activeDocumentId,
  onSelectTab,
  onDeleteDocument,
}: {
  tabs: readonly MatterTab[]
  activeId: string | null
  statuses: Statuses
  canManageDocuments: boolean
  activeDocumentId: string | null
  onSelectTab: (id: string) => void
  onDeleteDocument?: (documentId: string) => void
}) {
  return (
    <Menu>
      <MenuTrigger
        render={
          <button
            type="button"
            aria-label="All open tabs"
            className="ob-shell-tabstrip__button"
          >
            <DotsThree size={16} aria-hidden />
          </button>
        }
      />
      <MenuContent aria-label="All open tabs">
        {tabs.map((tab) => (
          <MenuItem
            key={tab.id}
            onClick={() => onSelectTab(tab.id)}
            className={cn(
              'ob-shell-tabstrip__menu-item',
              tab.id === activeId && 'is-active',
            )}
          >
            <TabIcon kind={tab.kind} size={14} />
            <span
              className={cn(
                'ob-shell-tabstrip__menu-label',
                tab.preview && 'ob-shell-tab__title--preview',
              )}
            >
              {tab.title}
            </span>
            <SaveStateMark state={statusFor(tab, statuses)?.save ?? null} />
            {tab.id === activeId ? (
              <span className="ob-shell-tabstrip__menu-open">Open</span>
            ) : null}
          </MenuItem>
        ))}
        <TabMenuActions
          canManageDocuments={canManageDocuments}
          activeDocumentId={activeDocumentId}
          onDeleteDocument={onDeleteDocument}
        />
      </MenuContent>
    </Menu>
  )
}

function CompactTabs({
  tabs,
  activeId,
  statuses,
  canManageDocuments,
  activeDocumentId,
  onSelectTab,
  onDeleteDocument,
}: {
  tabs: readonly MatterTab[]
  activeId: string | null
  statuses: Statuses
  canManageDocuments: boolean
  activeDocumentId: string | null
  onSelectTab: (id: string) => void
  onDeleteDocument?: (documentId: string) => void
}) {
  const active = tabs.find((tab) => tab.id === activeId) ?? null
  const activeStatus = statusFor(active, statuses)
  return (
    <div className="ob-shell-tabstrip__compact">
      <Menu>
        <MenuTrigger
          render={
            <button
              type="button"
              title={
                active ? tabAccessibleName(active, activeStatus) : 'Show tabs'
              }
              className="ob-shell-tabstrip__compact-trigger"
            >
              <span className="ob-shell-tabstrip__compact-count">
                {tabs.length} open
              </span>
              {active ? (
                <span className="ob-shell-tabstrip__compact-title">
                  {active.title}
                </span>
              ) : null}
              <SaveStateMark state={activeStatus?.save ?? null} />
            </button>
          }
        />
        <MenuContent aria-label="All open tabs">
          {tabs.map((tab) => (
            <MenuItem
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className="ob-shell-tabstrip__menu-item"
            >
              <TabIcon kind={tab.kind} size={14} />
              <span className="ob-shell-tabstrip__menu-label">{tab.title}</span>
              <SaveStateMark state={statusFor(tab, statuses)?.save ?? null} />
            </MenuItem>
          ))}
          <TabMenuActions
            canManageDocuments={canManageDocuments}
            activeDocumentId={activeDocumentId}
            onDeleteDocument={onDeleteDocument}
          />
        </MenuContent>
      </Menu>
    </div>
  )
}
