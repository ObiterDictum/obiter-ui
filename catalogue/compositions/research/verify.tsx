import { useMemo, useState } from 'react'
import {
  Button,
  Card,
  CardBody,
  CardHead,
  EmptyState,
  SegmentedControl,
  Tabs,
  TabsList,
  TabsTrigger,
} from '@obiter/ui'
import { ShieldCheck } from '@obiter/ui/icons'
import {
  VerificationDock,
  VerificationEvidencePanel,
  VerificationMarkerLayer,
  VerificationSourceEvidence,
  VerifyDismissDialog,
  verificationFindingCounts,
  verificationStateLabel,
  verificationStoredVersionNote,
  type VerificationFindingView,
  type VerificationMarker,
  type VerificationRun,
} from '@obiter/ui/research'
import { VerifyDocumentComposition, type VerifyFilter } from './verify-document'
import {
  syntheticEvidencePassages,
  syntheticMatter,
  syntheticVerificationFindings,
  syntheticVerificationRun,
} from './data'

type VerifyScenario = 'completed' | 'failed' | 'empty'

const scenarioOptions: Array<{ value: VerifyScenario; label: string }> = [
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Run failed' },
  { value: 'empty', label: 'No runs' },
]

const filterOrder: readonly VerifyFilter[] = [
  'all',
  'flagged',
  'review',
  'unchecked',
  'match',
]

const filterLabels: Record<VerifyFilter, string> = {
  all: 'All checks',
  flagged: 'Flagged',
  review: 'Needs review',
  unchecked: 'Not checked',
  match: 'Matches',
}

function isVerifyFilter(value: string): value is VerifyFilter {
  return (filterOrder as readonly string[]).includes(value)
}

const documentName = 'Statement of case — draft.docx'
const versionNumber = 3
const currentUserId = 'user-alex'

const failedRun: VerificationRun = {
  ...syntheticVerificationRun,
  id: 'run-failed',
  status: 'failed',
  failureCode: 'execution_failed',
  completedAt: '2026-11-20T09:00:22Z',
  summary: {
    findingCount: 0,
    flaggedCount: 0,
    reviewRequiredCount: 0,
    notCheckedCount: 0,
    dismissedCount: 0,
  },
}

function markerFor(
  finding: VerificationFindingView,
  left: number,
  top: number,
  width: number,
): VerificationMarker {
  return {
    id: `marker-${finding.id}`,
    findingId: finding.id,
    state: finding.state,
    label: `${finding.authorityLabel}: ${verificationStateLabel(finding)}`,
    boxes: [{ left: 24, top: top + 2, width, height: 22 }],
    marker: { left, top: top - 4 },
  }
}

export function VerifyComposition() {
  const [scenario, setScenario] = useState<VerifyScenario>('completed')
  const [findings, setFindings] = useState<VerificationFindingView[]>(() =>
    syntheticVerificationFindings.map((finding) => ({
      ...finding,
      evidence: finding.evidence.map((evidence) => ({ ...evidence })),
    })),
  )
  const [filter, setFilter] = useState<VerifyFilter>('all')
  const [matchesShown, setMatchesShown] = useState(false)
  const [dismissing, setDismissing] = useState<VerificationFindingView | null>(
    null,
  )
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(
    'finding-quote',
  )
  const [panelOpen, setPanelOpen] = useState(true)
  const [indexOpen, setIndexOpen] = useState(false)
  const [actionMessage, setActionMessage] = useState('')

  const counts = verificationFindingCounts(findings)
  const completedRun: VerificationRun = useMemo(
    () => ({
      ...syntheticVerificationRun,
      summary: {
        findingCount: findings.length,
        flaggedCount: counts.flagged,
        reviewRequiredCount: counts.needsReview,
        notCheckedCount: counts.notChecked,
        dismissedCount: counts.dismissed,
      },
    }),
    [
      counts.dismissed,
      counts.flagged,
      counts.needsReview,
      counts.notChecked,
      findings.length,
    ],
  )
  const activeRun = scenario === 'failed' ? failedRun : completedRun
  const activeFindings = scenario === 'completed' ? findings : []
  const selectedIndex = activeFindings.findIndex(
    (finding) => finding.id === selectedFindingId,
  )
  const selectedFinding =
    selectedIndex >= 0
      ? activeFindings[selectedIndex]
      : (activeFindings[0] ?? null)
  const quoteFinding =
    findings.find((finding) => finding.id === 'finding-quote') ?? null
  const markers = activeFindings.flatMap((finding, index) => {
    if (finding.id === 'finding-quote') {
      return [markerFor(finding, 172, 38, 144)]
    }
    if (finding.id === 'finding-citation') {
      return [markerFor(finding, 172, 86, 144)]
    }
    if (finding.id === 'finding-authority') {
      return [markerFor(finding, 158, 134, 120)]
    }
    if (index >= 0) return []
    return []
  })
  const filteredCounts = {
    all: activeFindings.length,
    flagged: activeFindings.filter((f) => f.state === 'flagged').length,
    review: activeFindings.filter((f) => f.state === 'review_required').length,
    unchecked: activeFindings.filter((f) => f.state === 'not_checked').length,
    match: activeFindings.filter((f) => f.state === 'clear' && !f.dismissal)
      .length,
  }
  const checkedLabel = `${documentName} · version ${String(versionNumber)}`

  function openFinding(finding: VerificationFindingView) {
    setSelectedFindingId(finding.id)
    setPanelOpen(true)
  }

  function applyDismissal(findingId: string, reason: string | null) {
    setFindings((current) =>
      current.map((finding) =>
        finding.id === findingId
          ? {
              ...finding,
              dismissal: {
                reason,
                dismissedBy: currentUserId,
                dismissedByName: 'Alex Morgan',
                dismissedByFormerMember: false,
                dismissedAt: '2026-11-20T12:00:00Z',
              },
            }
          : finding,
      ),
    )
    setActionMessage('Finding dismissed. The document was not changed.')
  }

  function undismissFinding(findingId: string) {
    setFindings((current) =>
      current.map((finding) =>
        finding.id === findingId ? { ...finding, dismissal: null } : finding,
      ),
    )
    setActionMessage('Finding reopened.')
  }

  function startRun() {
    setActionMessage(
      'Starting a new run is handled by the application. This synthetic catalogue keeps the existing result.',
    )
  }

  function step(direction: number) {
    if (activeFindings.length === 0) return
    const nextIndex = Math.min(
      Math.max((selectedIndex < 0 ? 0 : selectedIndex) + direction, 0),
      activeFindings.length - 1,
    )
    setSelectedFindingId(activeFindings[nextIndex]?.id ?? null)
  }

  return (
    <div className="ob-research-verify">
      <div className="ob-research-verify__toolbar">
        <SegmentedControl
          label="Verification scenario"
          size="sm"
          value={scenario}
          onValueChange={(value) => {
            setScenario(value as VerifyScenario)
            setFilter('all')
            setMatchesShown(false)
            setActionMessage('')
            if (value !== 'completed') setIndexOpen(false)
          }}
          options={scenarioOptions}
        />
        <p className="ob-research-verify__toolbar-note">
          Citations, authorities and quotations checked against stored UK
          sources. A match is not legal approval.
        </p>
      </div>

      {scenario === 'empty' ? (
        <>
          <Card aria-labelledby="verify-documents">
            <CardHead titleId="verify-documents" title="Documents" />
            <ul className="ob-research-verify__documents">
              <li className="ob-research-verify__document-row">
                <a href="#search" className="ob-research-verify__document-name">
                  {documentName}
                </a>
                <span className="ob-research-verify__document-matter">
                  {syntheticMatter.name}
                </span>
                <a
                  href="#verification"
                  className="ob-research-verify__document-action"
                >
                  Run Verify
                </a>
              </li>
            </ul>
          </Card>
          <EmptyState
            icon={<ShieldCheck size={28} />}
            title="No verification runs yet"
            body="Verify checks a document’s citations, quotations and authorities against stored UK sources. Choose a document above and run it, or open a document in a matter."
            action={
              <a href="#shell" className="ob-research-verify__document-action">
                Open matters
              </a>
            }
          />
        </>
      ) : (
        <>
          <div
            className="ob-research-citation-pills"
            aria-label="Verification states"
          >
            <span className="ob-research-citation-pill is-danger">
              {counts.flagged} flagged
            </span>
            <span className="ob-research-citation-pill is-warning">
              {counts.needsReview} needs review
            </span>
            <span className="ob-research-citation-pill is-neutral">
              {counts.notChecked} not checked
            </span>
            <span className="ob-research-citation-pill is-success">
              {Math.max(
                0,
                activeFindings.length -
                  counts.flagged -
                  counts.needsReview -
                  counts.notChecked -
                  counts.dismissed,
              )}{' '}
              matches checked source
            </span>
            <span className="ob-research-citation-pill is-neutral">
              {counts.dismissed} dismissed
            </span>
          </div>

          <div className="ob-research-verify__dock-box">
            <VerificationDock
              id="catalogue-verification-dock"
              run={activeRun}
              findings={activeFindings}
              ready
              dirty={false}
              stale={false}
              currentUserId={currentUserId}
              checkedVersionNumber={versionNumber}
              currentVersionNumber={versionNumber}
              indexOpen={indexOpen}
              onStartRun={startRun}
              onOpenFinding={(findingId) => {
                const finding = activeFindings.find(
                  (item) => item.id === findingId,
                )
                if (finding) openFinding(finding)
              }}
              onOpenIndex={() => setIndexOpen(true)}
              onCloseIndex={() => setIndexOpen(false)}
              onDismissFinding={(finding, reason) =>
                applyDismissal(finding.id, reason)
              }
              onUndismissFinding={undismissFinding}
            />
          </div>

          {actionMessage ? (
            <p role="status" className="ob-research-section-panel__note">
              {actionMessage}
            </p>
          ) : null}

          <div className="ob-research-verify__layout">
            <div className="ob-research-verify__main">
              <div className="ob-research-verify__toolbar">
                <Tabs
                  value={filter}
                  onValueChange={(value) => {
                    if (isVerifyFilter(value)) setFilter(value)
                  }}
                >
                  <TabsList
                    aria-label="Filter findings"
                    className="ob-research-filter-tabs"
                  >
                    {filterOrder.map((value) => (
                      <TabsTrigger key={value} value={value}>
                        {filterLabels[value]}{' '}
                        <span className="ob-research-tabular">
                          {filteredCounts[value]}
                        </span>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
                <p className="ob-research-verify__toolbar-note">
                  Grouped by matter, then document. Every result names the
                  version it checked.
                </p>
              </div>

              <Card aria-labelledby="verify-matter-title">
                <CardHead
                  titleId="verify-matter-title"
                  title={syntheticMatter.name}
                >
                  <span className="ob-research-verify__matter-label">
                    <span className="ob-research-verify__matter-ref">
                      {syntheticMatter.reference}
                    </span>
                    <span className="ob-research-verify__matter-count">
                      1 document checked
                    </span>
                  </span>
                </CardHead>
                <CardBody className="ob-research-verify__card-body">
                  <VerifyDocumentComposition
                    filename={documentName}
                    versionNumber={versionNumber}
                    run={activeRun}
                    findings={activeFindings}
                    filter={filter}
                    currentUserId={currentUserId}
                    matchesShown={matchesShown}
                    onToggleMatches={() => setMatchesShown((shown) => !shown)}
                    onDismiss={setDismissing}
                    onUndismiss={undismissFinding}
                    onOpenFinding={openFinding}
                    onRetry={() => {
                      setScenario('completed')
                      setActionMessage(
                        'Retry Verify is handled by the application. This synthetic catalogue returns to the completed run.',
                      )
                    }}
                    documentHref="#verification"
                  />
                </CardBody>
              </Card>
            </div>

            <aside className="ob-research-verify__side">
              <Card>
                <CardHead title="Document markers" />
                <CardBody>
                  <div className="ob-research-document-preview__wrap">
                    <div className="ob-research-document-preview">
                      <p className="ob-research-document-preview__mark">
                        Synthetic statement of case · version {versionNumber}
                      </p>
                      <p className="ob-research-document-preview__line">
                        42. The Authority must keep the road open at all times.
                      </p>
                      <p className="ob-research-document-preview__line">
                        43. The Claimant relies on [2026] EWHC 999.
                      </p>
                      <p className="ob-research-document-preview__line">
                        44. Section 4 requires written reasons.
                      </p>
                    </div>
                    <VerificationMarkerLayer
                      markers={markers}
                      activeId={
                        panelOpen ? (selectedFinding?.id ?? null) : null
                      }
                      panelOpen={panelOpen}
                      onOpenFinding={(findingId) => {
                        const finding = activeFindings.find(
                          (item) => item.id === findingId,
                        )
                        if (finding) openFinding(finding)
                      }}
                      onClosePanel={() => setPanelOpen(false)}
                    />
                  </div>
                  <p className="ob-research-preview__caption">
                    Markers show the worst recorded outcome for each checked
                    range in this synthetic document.
                  </p>
                </CardBody>
              </Card>

              {selectedFinding && panelOpen ? (
                <div className="ob-research-verify__panel-demo">
                  <VerificationEvidencePanel
                    open
                    finding={selectedFinding}
                    position={`${String(Math.max(selectedIndex, 0) + 1)} of ${String(activeFindings.length)}`}
                    canGoPrevious={selectedIndex > 0}
                    canGoNext={
                      selectedIndex >= 0 &&
                      selectedIndex < activeFindings.length - 1
                    }
                    onPrevious={() => step(-1)}
                    onNext={() => step(1)}
                    onClose={() => setPanelOpen(false)}
                    onShowInDocument={() => {
                      setPanelOpen(false)
                      setActionMessage(
                        'Show in document is handled by the document workspace.',
                      )
                    }}
                    placement="drawer"
                    storedVersionNote={verificationStoredVersionNote(
                      versionNumber,
                      { unsaved: false, stale: false },
                    )}
                    runId={activeRun.id}
                    evidencePassages={syntheticEvidencePassages}
                    evidenceState="ready"
                  />
                </div>
              ) : (
                <Card>
                  <CardHead title="Finding evidence" />
                  <CardBody>
                    <p className="ob-research-verify__toolbar-note">
                      Select a marker or use Open finding to inspect a finding.
                      The evidence card below stays available.
                    </p>
                    {activeFindings[0] ? (
                      <div className="ob-research-verify__evidence-actions">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openFinding(activeFindings[0]!)}
                        >
                          Reopen first finding
                        </Button>
                      </div>
                    ) : null}
                  </CardBody>
                </Card>
              )}

              {quoteFinding ? (
                <div className="ob-research-verify__evidence-card">
                  <p className="ob-research-verify__evidence-title">
                    Evidence card · quotation
                  </p>
                  <VerificationSourceEvidence
                    finding={quoteFinding}
                    passages={syntheticEvidencePassages}
                    state="ready"
                  />
                </div>
              ) : null}
            </aside>
          </div>
        </>
      )}

      {dismissing ? (
        <VerifyDismissDialog
          finding={dismissing}
          documentLabel={checkedLabel}
          open
          onOpenChange={(open) => {
            if (!open) setDismissing(null)
          }}
          onDismiss={(reason) => {
            applyDismissal(dismissing.id, reason)
            setDismissing(null)
          }}
        />
      ) : null}
    </div>
  )
}
