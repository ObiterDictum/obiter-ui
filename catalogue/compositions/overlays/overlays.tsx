import { useEffect, useRef, useState } from 'react'
import { Folders, ShieldCheck } from '@obiter/ui/icons'
import {
  Button,
  ObiterMark,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useToast,
} from '@obiter/ui'
import {
  AppUpdateNotice,
  BulkDecisionDialog,
  ChangeEmailDialog,
  ConflictCheckDialog,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  ContextualBar,
  CreateMatterDialog,
  DecisionBar,
  DeleteAccountDialog,
  DeleteDocumentDialog,
  DiscardWorkDialog,
  DocumentNameDialog,
  DocumentRowMenu,
  FeedbackDialog,
  FinalizeDialog,
  HighlightBubble,
  LeaveOrganisationDialog,
  MatterEthicalWallsControls,
  MatterShareControls,
  MatterTransferControls,
  NewDocumentDialog,
  ParkedDraftsDialog,
  PdfWorkspaceToolbar,
  PendingCitationBar,
  PictureSizeToolbar,
  Popover,
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
  PopoverTrigger,
  RemoveMemberDialog,
  RequiredUpdateDialog,
  ReviewBulkBar,
  ReviewDecisionBar,
  SaveToMatterDialog,
  ShareOutput,
  SidePanel,
  TransferOwnershipDialog,
  WelcomeGuideDialog,
  type EthicalWallEntry,
  type HighlightSelection,
  type RedactionDecision,
  type WelcomeStep,
} from '@obiter/ui/overlays'
import { CommandPaletteDialog } from '@obiter/ui/shell'
import {
  syntheticConflictResult,
  syntheticMembers,
  syntheticMatters,
  syntheticOwner,
  syntheticParkedItems,
  syntheticReviewItem,
  syntheticShares,
  syntheticWalls,
} from './data'

const selection: HighlightSelection = {
  text: 'the Supplier shall indemnify the Client against all losses',
}

const welcomeSteps: WelcomeStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Obiter',
    art: <ObiterMark title="" />,
    body: (
      <p>
        This synthetic tour shows how a presentation-only guide dialog carries a
        step list, dots and keyboard navigation without owning account state.
      </p>
    ),
  },
  {
    id: 'matters',
    title: 'Matters hold the work',
    art: <Folders size={24} aria-hidden="true" />,
    body: (
      <p>
        Each matter keeps its documents, checks and notes together. The dialog
        only renders the steps supplied by the application.
      </p>
    ),
  },
  {
    id: 'redact',
    title: 'Review and export redactions',
    art: <ShieldCheck size={24} aria-hidden="true" />,
    body: (
      <p>
        Detection marks candidates, reviewers decide each item, and export is
        gated by a whole-document check.
      </p>
    ),
  },
]

const paletteGroups = [
  {
    id: 'matters',
    label: 'Matters',
    rows: [
      {
        id: 'matter-1042',
        label: 'Foxglove Logistics Ltd',
        hint: 'FG-1042 · synthetic matter',
      },
      {
        id: 'matter-1038',
        label: 'Harrowgate Housing Association',
        hint: 'HHA-221 · synthetic matter',
      },
    ],
  },
  {
    id: 'actions',
    label: 'Actions',
    rows: [
      {
        id: 'action-new',
        label: 'Create a matter',
        shortcut: 'N',
      },
      {
        id: 'action-feedback',
        label: 'Send feedback',
        hint: 'Account menu',
      },
    ],
  },
]

const decisionSpan = {
  id: 'span-1',
  text: 'Alexandrina Montgomery-Fitzgerald',
  category: 'person_name',
  source: 'model',
  confidence: 'medium' as const,
  page: 2,
  pageCount: 3,
}

export function OverlaysCatalogue() {
  const { toast } = useToast()
  const [openDialog, setOpenDialog] = useState<string | null>(null)
  const [welcomeOpen, setWelcomeOpen] = useState(false)
  const [bulkOpen, setBulkOpen] = useState(false)
  const [panelOpen, setPanelOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [fileName, setFileName] = useState('witness-statement.docx')
  const [documentStatus, setDocumentStatus] = useState('Menu closed')
  const [zoom, setZoom] = useState(100)
  const [query, setQuery] = useState('indemnity')
  const [matchCase, setMatchCase] = useState(false)
  const [wholeWord, setWholeWord] = useState(false)
  const [citationStatus, setCitationStatus] = useState('No citation placed')
  const [contextualSelection, setContextualSelection] = useState<{
    kind: 'span'
    id: string
    text: string
    category: string
    pageIndex: number
    pageCount: number
    origin: 'manual' | 'model'
    confidence?: 'high' | 'medium' | 'low'
    reviewState: 'suggested' | 'confirmed' | 'kept'
    suggestion?: 'redact' | 'keep'
    occurrences?: number
    otherUnresolved?: boolean
  }>({
    kind: 'span',
    id: 'ctx-1',
    text: 'Apartment 1A, 1 Example Court, Exampleton ZZ0 0ZZ',
    category: 'address',
    pageIndex: 0,
    pageCount: 3,
    origin: 'model',
    confidence: 'high',
    reviewState: 'suggested',
    suggestion: 'redact',
    occurrences: 3,
    otherUnresolved: true,
  })
  const [decision, setDecision] = useState<RedactionDecision | undefined>(
    undefined,
  )
  const [bulkCount, setBulkCount] = useState(3)
  const [reviewStatus, setReviewStatus] = useState('Change 2 of 5')
  const [walls, setWalls] = useState<EthicalWallEntry[]>(syntheticWalls)
  const [picture, setPicture] = useState({ widthPx: 360, heightPx: 240 })
  const [lockRatio, setLockRatio] = useState(true)
  const [pictureVisible, setPictureVisible] = useState(true)
  const pictureStageRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const node = pictureStageRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) =>
        setPictureVisible(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: '80px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  function closeDialog(open: boolean) {
    if (!open) setOpenDialog(null)
  }

  return (
    <div className="catalogue-overlays">
      <div className="catalogue-grid">
        <div className="catalogue-panel">
          <h3>Dialogs, confirmations and drawers</h3>
          <p className="catalogue-help">
            Async actions stay with the application; these overlays own focus,
            Escape dismissal, labels and busy states. Open any overlay to
            inspect its closed and open states.
          </p>
          <div className="catalogue-row">
            <Button size="sm" onClick={() => setOpenDialog('rename')}>
              Rename document…
            </Button>
            <Button size="sm" onClick={() => setOpenDialog('new-document')}>
              New document
            </Button>
            <Button size="sm" onClick={() => setOpenDialog('change-email')}>
              Change email
            </Button>
            <Button size="sm" onClick={() => setOpenDialog('delete-document')}>
              Delete document
            </Button>
            <Button size="sm" onClick={() => setOpenDialog('delete-account')}>
              Delete account
            </Button>
            <Button
              size="sm"
              onClick={() => setOpenDialog('leave-organisation')}
            >
              Leave organisation
            </Button>
            <Button size="sm" onClick={() => setOpenDialog('remove-member')}>
              Remove member
            </Button>
            <Button
              size="sm"
              onClick={() => setOpenDialog('transfer-ownership')}
            >
              Transfer organisation ownership
            </Button>
            <Button size="sm" onClick={() => setOpenDialog('feedback')}>
              Send feedback
            </Button>
            <Button size="sm" onClick={() => setOpenDialog('update')}>
              Update waiting
            </Button>
            <Button size="sm" onClick={() => setWelcomeOpen(true)}>
              Welcome guide
            </Button>
            <Button size="sm" onClick={() => setBulkOpen(true)}>
              Bulk accept changes
            </Button>
            <Button size="sm" onClick={() => setPanelOpen(true)}>
              Open details sheet
            </Button>
          </div>
          <div className="catalogue-row">
            <ConflictCheckDialog
              onCheck={async (input) => {
                const match = input.query.toLowerCase().includes('foxglove')
                return {
                  ...syntheticConflictResult,
                  query: input.query,
                  totalMatches: match
                    ? syntheticConflictResult.totalMatches
                    : 0,
                  matches: match ? syntheticConflictResult.matches : [],
                }
              }}
              onOpenMatter={() => {}}
            />
            <CreateMatterDialog onCreate={async () => {}} />
            <MatterEthicalWallsControls
              matterName="Foxglove Logistics Ltd"
              currentUserId="u-1"
              canLift
              walls={walls}
              members={syntheticMembers}
              onCreateWall={async ({ blockedUserId, reason }) => {
                setWalls((current) => [
                  ...current,
                  {
                    id: `w-${current.length + 1}`,
                    blockedUserId,
                    blockedUserName:
                      syntheticMembers.find(
                        (member) => member.id === blockedUserId,
                      )?.name ?? blockedUserId,
                    blockedUserEmail:
                      syntheticMembers.find(
                        (member) => member.id === blockedUserId,
                      )?.email ?? undefined,
                    reason,
                    createdAt: '2026-12-20T12:00:00Z',
                  },
                ])
              }}
              onLiftWall={async ({ wallId, reason }) => {
                setWalls((current) =>
                  current.map((wall) =>
                    wall.id === wallId
                      ? {
                          ...wall,
                          liftedAt: '2026-12-20T12:05:00Z',
                          liftReason: reason,
                        }
                      : wall,
                  ),
                )
              }}
            />
            <MatterShareControls
              matterName="Foxglove Logistics Ltd"
              owner={syntheticOwner}
              ownerIsYou
              shares={syntheticShares}
              addable={syntheticMembers.filter(
                (member) => member.id !== 'u-1' && member.id !== 'u-2',
              )}
              onGrant={async () => {}}
              onUpdateShare={async () => {}}
              onRevokeShare={async () => {}}
            />
            <MatterTransferControls
              matterName="Foxglove Logistics Ltd"
              canTransfer
              members={syntheticMembers}
              excludedUserId="u-1"
              onTransfer={async () => {}}
            />
            <DiscardWorkDialog
              triggerLabel="Discard changes…"
              title="Discard unsaved changes?"
              body="Your edits since version 2 will be removed. The saved version stays available."
              confirmLabel="Discard changes"
              onConfirm={async () => {}}
            />
            <ParkedDraftsDialog
              items={syntheticParkedItems}
              onCopyAll={async () => {}}
              onApply={async () => ({ applied: 1 })}
            />
            <FinalizeDialog
              sourceFilename="synthetic-witness-statement.docx"
              totalSpans={19}
              counts={{
                accepted: 12,
                rejected: 6,
                pseudonymised: 0,
                undecided: 1,
              }}
              firstUndecidedSpanId="span-undecided"
              mixedTextGroups={[
                {
                  key: 'mixed-1',
                  text: 'Apartment 1A',
                  category: 'Address',
                  removed: ['span-1'],
                  kept: ['span-2'],
                },
              ]}
              detectionMode="heuristics+supplement"
              triggerLabel="Finalise redaction…"
              onShowSpan={() => {}}
              onFinalize={async () => {}}
            />
            <SaveToMatterDialog
              matters={syntheticMatters.map((matter) => ({
                id: matter.matterId,
                name: matter.title,
              }))}
              onSave={async () => ({
                documentId: 'doc-new',
                versionNumber: 1,
              })}
              onOpenDocument={() => {}}
            />
          </div>
          <div className="catalogue-row">
            <AppUpdateNotice ready platform="web" onUpdate={() => {}} />
            <AppUpdateNotice ready platform="desktop" onUpdate={() => {}} />
            <ShareOutput
              filename="synthetic-redacted-copy.pdf"
              ready
              supported
              onShare={async () => {}}
            />
          </div>
        </div>

        <div className="catalogue-panel">
          <h3>Menus, popovers, tooltips and toasts</h3>
          <div className="catalogue-overlays-file">
            <span className="catalogue-overlays-file__icon" aria-hidden="true">
              <Folders size={16} />
            </span>
            <span className="catalogue-overlays-file__name">{fileName}</span>
            <DocumentRowMenu
              documentName={fileName}
              onRename={async (name) => setFileName(name)}
              onRenamed={(name) => setDocumentStatus(`Renamed to ${name}`)}
            />
          </div>
          <ContextMenu>
            <ContextMenuTrigger
              render={
                <div className="catalogue-overlays-context" tabIndex={0}>
                  Right-click or long-press this synthetic document row
                </div>
              }
            />
            <ContextMenuContent>
              <ContextMenuItem
                onClick={() => setDocumentStatus('Open to the side')}
              >
                Open to the side
              </ContextMenuItem>
              <ContextMenuItem
                onClick={() => setDocumentStatus('Rename chosen')}
              >
                Rename…
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem
                onClick={() => setDocumentStatus('Delete chosen')}
              >
                Delete document
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
          <p className="catalogue-help" role="status">
            {documentStatus}
          </p>
          <div className="catalogue-row">
            <Popover>
              <PopoverTrigger
                render={
                  <Button variant="secondary" size="sm">
                    Open filters
                  </Button>
                }
              />
              <PopoverPortal>
                <PopoverPositioner sideOffset={8} align="start">
                  <PopoverPopup aria-label="Example document filters">
                    <div className="catalogue-overlays-popover">
                      <p className="catalogue-overlays-popover__title">
                        Document filters
                      </p>
                      <p className="catalogue-help">
                        Popovers carry small forms and status without taking
                        over the document.
                      </p>
                      <Button size="sm" variant="secondary">
                        Apply filter
                      </Button>
                    </div>
                  </PopoverPopup>
                </PopoverPositioner>
              </PopoverPortal>
            </Popover>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button variant="ghost" size="sm">
                    Focus for tooltip
                  </Button>
                }
              />
              <TooltipContent side="bottom">
                Tooltips appear on hover and keyboard focus.
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="catalogue-row">
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                toast({ title: 'Draft saved', tone: 'success', timeout: 0 })
              }
            >
              Success toast
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                toast({
                  title: 'Detection finished',
                  description: '19 candidates are ready to review.',
                  tone: 'info',
                  timeout: 0,
                })
              }
            >
              Info toast
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                toast({
                  title: 'Check the whole document',
                  description: 'Detection finds candidates, not everything.',
                  tone: 'warning',
                  timeout: 0,
                })
              }
            >
              Warning toast
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                toast({
                  title: 'Export failed',
                  description: 'The original document is unchanged.',
                  tone: 'danger',
                  timeout: 0,
                })
              }
            >
              Danger toast
            </Button>
          </div>
          <div className="catalogue-overlays-preview">
            <div className="catalogue-overlays-preview__head">
              <span>Docked panel</span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPaletteOpen(true)}
              >
                Open command palette
              </Button>
            </div>
            <p className="catalogue-help">
              Docked panels sit beside the document and can float when the
              application enables it.
            </p>
          </div>
        </div>
      </div>

      <div className="catalogue-panel">
        <h3>Document toolbars and command bars</h3>
        <PdfWorkspaceToolbar
          zoom={zoom}
          onZoom={setZoom}
          find={{
            query,
            matchLabel: query.trim() ? '2 of 7' : '0 of 0',
            options: { matchCase, wholeWord },
            onQuery: setQuery,
            onToggleOption: (key) =>
              key === 'matchCase'
                ? setMatchCase((value) => !value)
                : setWholeWord((value) => !value),
            onNext: () => {},
            onPrevious: () => {},
          }}
          onExportText={() => {}}
          onDownload={() => {}}
        />
        <div className="catalogue-overlays-bars">
          <PendingCitationBar
            citation="Foxglove Logistics Ltd v Harrowgate HA [2026] EWHC 114 (Synthetic)"
            canInsert
            onInsert={() => setCitationStatus('Citation inserted')}
            onCancel={() => setCitationStatus('Citation cancelled')}
          />
          <PendingCitationBar
            label="Pending citation (disabled example)"
            citation="[2026] UKSC 12, paragraph 18 (synthetic)"
            canInsert={false}
            onInsert={() => {}}
            onCancel={() => {}}
          />
          <p className="catalogue-help" role="status">
            {citationStatus}
          </p>
        </div>
        <div className="catalogue-overlays-doc">
          <p className="catalogue-overlays-doc__label">
            Synthetic supply agreement excerpt
          </p>
          <p>
            The Supplier shall indemnify the Client against all losses arising
            from a breach of clause 4.2.
          </p>
          <HighlightBubble
            inline
            documentName="Synthetic supply agreement.docx"
            showPlaybook
            selection={selection}
            onAskAgent={() => {}}
            onCheckPlaybook={() => {}}
            onLogDate={async () => {}}
            onCopyCitation={() => {}}
          />
        </div>
      </div>

      <div className="catalogue-grid">
        <div className="catalogue-panel">
          <h3>Review and redaction bars</h3>
          <ContextualBar
            selection={contextualSelection}
            label="Selected overlay redaction item"
            areaLabel="Selected overlay covered area"
            canUndo
            onConfirm={(id) =>
              setContextualSelection((current) => ({
                ...current,
                id,
                reviewState: 'confirmed',
              }))
            }
            onKeep={(id) =>
              setContextualSelection((current) => ({
                ...current,
                id,
                reviewState: 'kept',
              }))
            }
            onApplyAll={() => {}}
            onUndo={() => {}}
          />
          <ContextualBar
            selection={{
              kind: 'area',
              id: 'area-1',
              pageIndex: 1,
              pageCount: 3,
            }}
            canUndo
            onConfirm={() => {}}
            onKeep={() => {}}
            onRemoveArea={() => {}}
            onUndo={() => {}}
          />
          <ReviewDecisionBar
            item={syntheticReviewItem}
            location="Clause 4.2 — Indemnity · paragraph 18"
            position={2}
            total={5}
            reason={null}
            pending={false}
            canPrevious
            canNext
            onPrevious={() => setReviewStatus('Previous change')}
            onNext={() => setReviewStatus('Next change')}
            onAccept={() => setReviewStatus('Change accepted')}
            onReject={() => setReviewStatus('Change rejected')}
          />
          <p className="catalogue-help" role="status">
            {reviewStatus}
          </p>
          <ReviewBulkBar
            count={bulkCount}
            versionNumber={4}
            reason={null}
            onAccept={() => {
              setBulkCount(0)
              setReviewStatus('All changes accepted')
            }}
            onReject={() => {
              setBulkCount(0)
              setReviewStatus('All changes rejected')
            }}
            onClear={() => {
              setBulkCount(0)
              setReviewStatus('Selection cleared')
            }}
          />
          <DecisionBar
            span={decisionSpan}
            position={2}
            total={14}
            decisions={
              decision
                ? {
                    'span-1': {
                      decision,
                      decidedByName: 'Alex Morgan',
                      decidedAt: '2026-12-20T12:10:00Z',
                    },
                  }
                : {}
            }
            occurrences={3}
            pending={false}
            error={null}
            canPrevious
            canNext
            onPrevious={() => {}}
            onNext={() => {}}
            onDecide={setDecision}
            onApplyToAll={(next) => setDecision(next)}
            shortcuts={false}
          />
        </div>

        <div className="catalogue-panel">
          <h3>Floating toolbars and picture sizing</h3>
          <div
            ref={pictureStageRef}
            className="catalogue-overlays-picture-stage"
            data-document-sheet
          >
            <figure
              data-picture-run-id="catalogue-picture"
              className="catalogue-overlays-picture"
              style={{
                width: picture.widthPx,
                height: picture.heightPx,
              }}
            >
              <span>
                Synthetic figure · {picture.widthPx}px × {picture.heightPx}px
              </span>
            </figure>
          </div>
          {pictureVisible ? (
            <PictureSizeToolbar
              control={{
                runId: 'catalogue-picture',
                columnWidthPx: 600,
                lockRatio,
                resized: picture.widthPx !== 360 || picture.heightPx !== 240,
                onLockRatio: setLockRatio,
                onResize: (size) =>
                  setPicture({
                    widthPx: Math.round(size.widthPx),
                    heightPx: Math.round(size.heightPx),
                  }),
                onReset: () => setPicture({ widthPx: 360, heightPx: 240 }),
              }}
            />
          ) : null}
          <p className="catalogue-help">
            The picture size toolbar follows the selected picture, stays inside
            the page and viewport, and locks the aspect ratio when checked.
          </p>
        </div>
      </div>

      <div className="catalogue-overlays-panel-preview">
        <div className="catalogue-overlays-docked">
          <div className="catalogue-overlays-docked__head">
            <p>Docked audit details</p>
            <span className="catalogue-help">version 2 of 4</span>
          </div>
          <p className="catalogue-help">
            A docked panel shows details beside the document. The surrounding
            shell owns drag, pop-out and placement state.
          </p>
        </div>
      </div>

      {openDialog === 'rename' ? (
        <DocumentNameDialog
          open
          onOpenChange={closeDialog}
          title="Rename document"
          description="The new name shows wherever this document appears. Versions and their history are unchanged."
          submitLabel="Rename"
          initialName={fileName}
          extension="docx"
          onSubmit={async (name) => setFileName(`${name}.docx`)}
        />
      ) : null}
      {openDialog === 'new-document' ? (
        <NewDocumentDialog
          open
          onOpenChange={closeDialog}
          onCreate={async (name) => setFileName(`${name}.docx`)}
        />
      ) : null}
      {openDialog === 'change-email' ? (
        <ChangeEmailDialog
          onClose={() => setOpenDialog(null)}
          onSubmit={async (input) => ({ ok: true, message: input.newEmail })}
        />
      ) : null}
      {openDialog === 'delete-document' ? (
        <DeleteDocumentDialog
          documentName={fileName}
          onClose={() => setOpenDialog(null)}
          onDelete={async () => {}}
        />
      ) : null}
      {openDialog === 'delete-account' ? (
        <DeleteAccountDialog
          email="alex.morgan@northgate.example"
          onClose={() => setOpenDialog(null)}
          onDelete={async () => ({ ok: true })}
        />
      ) : null}
      {openDialog === 'leave-organisation' ? (
        <LeaveOrganisationDialog
          organisationName="Northgate Chambers LLP"
          matters={syntheticMatters}
          members={syntheticMembers}
          selfId="u-1"
          onClose={() => setOpenDialog(null)}
          onLeave={async () => {}}
        />
      ) : null}
      {openDialog === 'remove-member' ? (
        <RemoveMemberDialog
          member={{ id: 'u-2', name: 'Priya Shah' }}
          members={syntheticMembers}
          selfId="u-1"
          matters={syntheticMatters.slice(0, 1)}
          onClose={() => setOpenDialog(null)}
          onRemove={async () => {}}
        />
      ) : null}
      {openDialog === 'transfer-ownership' ? (
        <TransferOwnershipDialog
          organisationName="Northgate Chambers LLP"
          members={syntheticMembers}
          selfId="u-1"
          onClose={() => setOpenDialog(null)}
          onTransfer={async () => {}}
        />
      ) : null}
      {openDialog === 'feedback' ? (
        <FeedbackDialog
          onClose={() => setOpenDialog(null)}
          onSubmit={async () => {}}
        />
      ) : null}
      {openDialog === 'update' ? (
        <RequiredUpdateDialog
          required={false}
          saving={false}
          saveFailed={false}
          onUpdate={() => setOpenDialog(null)}
          onClose={() => setOpenDialog(null)}
        />
      ) : null}
      <WelcomeGuideDialog
        open={welcomeOpen}
        onOpenChange={setWelcomeOpen}
        steps={welcomeSteps}
      />
      <BulkDecisionDialog
        open={bulkOpen}
        accepting
        count={4}
        undecidableCount={1}
        versionNumber={4}
        onCancel={() => setBulkOpen(false)}
        onConfirm={() => setBulkOpen(false)}
      />
      <SidePanel
        open={panelOpen}
        onOpenChange={setPanelOpen}
        title="Review details"
        action={
          <Button variant="ghost" size="sm" onClick={() => setPanelOpen(false)}>
            Close
          </Button>
        }
        footer={
          <p className="catalogue-help">
            Side panels are modal drawers built on Dialog.
          </p>
        }
      >
        <div className="catalogue-overlays-sheet">
          <p>
            A synthetic drawer for filters, audit details and technical notes.
            The document stays large and in place behind it.
          </p>
          <p className="catalogue-help">
            Escape closes the drawer and focus returns to the trigger.
          </p>
        </div>
      </SidePanel>
      <CommandPaletteDialog
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        groups={paletteGroups}
        placeholder="Search synthetic matters and commands"
      />
    </div>
  )
}
