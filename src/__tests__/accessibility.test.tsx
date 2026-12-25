import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'bun:test'
import axe from 'axe-core'
import {
  Button,
  DatePicker,
  DocumentCompare,
  DropZone,
  ErrorNotice,
  FieldRow,
  Input,
  LockBadge,
  NewDocumentButton,
  PasswordField,
  PolicySwitch,
  ReadOnlyField,
  SavedNotice,
  SectionHeading,
  Select,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  UploadButton,
  WarningNotice,
  WorkspaceHeader,
  IconButton as ControlsIconButton,
  DocumentMark,
  DocumentSheet,
  IconButton,
  Notice,
  ReviewList,
  ReviewListRow,
  SegmentedControl,
  StatusDot,
  ToastProvider,
  Toolbar,
  UndoRedoControls,
} from '../react'
import { RedactionModelPicker } from '../react/domains/documents'
import { AuthCardShell } from '../react/domains/settings'
import { Feather, Folders, House, X } from '../react/icons'
import { AgentCatalogue } from '../../catalogue/compositions/agent/agent'
import {
  AgentDiagram,
  AgentPanelContext,
  AgentPanelToggle,
  AgentTurn,
  AgentVerificationBanner,
} from '../react/domains/agent'
import { TablesCatalogue } from '../../catalogue/compositions/tables/tables'
import { OverlaysCatalogue } from '../../catalogue/compositions/overlays/overlays'
import {
  SearchCommandBar,
  SearchFacets,
  SearchPreview,
  SearchResultList,
  LegislationProvisionBody,
  VerificationDock,
  VerifyFinding,
  searchResultRows,
} from '../react/domains/research'
import {
  syntheticJudgments,
  syntheticProvision,
  syntheticSearchResponse,
  syntheticVerificationFindings,
  syntheticVerificationRun,
} from '../../catalogue/compositions/research/data'
import {
  MatterContents,
  MatterSplitSide,
  MatterTabStrip,
  MatterTabsPane,
  PageScaffold,
  RightSlot,
  ShellFrame,
} from '../react/shell'
import {
  DocxDesk,
  FinalizedOutput,
  RedactionWorkspace,
  RedactLanding,
} from '../react/domains/documents'

afterEach(cleanup)

describe('accessibility smoke checks', () => {
  it('has no axe violations in a document review composition', async () => {
    render(
      <main>
        <h1>Review redaction</h1>
        <Toolbar label="Document review actions">
          <UndoRedoControls
            canUndo
            canRedo={false}
            onUndo={() => {}}
            onRedo={() => {}}
          />
          <SegmentedControl
            label="Document view"
            value="original"
            onValueChange={() => {}}
            options={[
              { value: 'original', label: 'Original' },
              { value: 'redacted', label: 'Redacted copy' },
              { value: 'compare', label: 'Compare' },
            ]}
          />
          <IconButton
            label="Close review"
            icon={<X size={16} aria-hidden="true" />}
          />
        </Toolbar>
        <DocumentCompare
          canCompare={false}
          original={
            <DocumentSheet label="Original document">
              <p>Original</p>
            </DocumentSheet>
          }
          redacted={
            <DocumentSheet label="Redacted copy">
              <h2>Witness statement</h2>
              <p>
                I,{' '}
                <DocumentMark
                  state="pending"
                  category="Person name"
                  onClick={() => {}}
                >
                  Priya Shah
                </DocumentMark>
                , will say as follows.
              </p>
              <DocumentMark
                state="redacted"
                category="Address"
                onClick={() => {}}
              >
                1 Example Avenue
              </DocumentMark>
            </DocumentSheet>
          }
          redactedLabel="Redacted copy"
        />
        <Notice tone="warning" title="Check the whole document">
          Detection finds candidates, not every sensitive item.
        </Notice>
        <StatusDot tone="warning">Needs review</StatusDot>
        <ReviewList label="Detected items">
          <ReviewListRow
            role="option"
            selected
            category="Person name"
            state="Needs review"
            tone="warning"
            text="Priya Shah"
          />
        </ReviewList>
        <Button>Export redacted copy</Button>
      </main>,
    )
    const results = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations).toEqual([])
  })
})

describe('shell navigation accessibility smoke checks', () => {
  it('has no axe violations in a shell frame composition', async () => {
    render(
      <ShellFrame
        platform="web"
        me={{ name: 'Alex Morgan', email: 'alex.morgan@obiter.example' }}
        modules={[
          { id: 'home', label: 'Home', href: '#home', icon: House },
          {
            id: 'matters',
            label: 'Matters',
            href: '#matters',
            icon: Folders,
            count: 2,
          },
          { id: 'agent', label: 'Agent', href: '#agent', icon: Feather },
        ]}
        section="matters"
        trail={[
          { label: 'Matters', href: '#matters' },
          { label: 'Foxglove Logistics Ltd' },
        ]}
        contentsLabel="Test contents"
        contents={
          <MatterContents
            documents={[
              {
                id: 'd1',
                label: 'Agreement.docx',
                href: '#d1',
                current: true,
              },
            ]}
          />
        }
        rightSlot={
          <RightSlot
            tabs={[
              {
                id: 'agent',
                label: 'Agent',
                icon: Feather,
                content: <p>Agent body</p>,
              },
            ]}
            tab="agent"
            onTabChange={() => {}}
          />
        }
        rightSlotOpen
        sidebarLabel="Test workspace"
        breadcrumbLabel="Test breadcrumb"
        isMac={false}
      >
        <MatterTabsPane
          strip={
            <MatterTabStrip
              tabs={[
                {
                  id: 'document:d1',
                  kind: 'document',
                  target: 'd1',
                  title: 'Agreement.docx',
                  preview: false,
                },
              ]}
              activeId="document:d1"
              statuses={{
                d1: {
                  save: {
                    label: 'Unsaved changes',
                    detail: 'Not saved.',
                    indicator: 'dot',
                    status: 'unsaved',
                  },
                  trackChanges: true,
                },
              }}
              presence={
                <span role="img" aria-label="Alex Morgan, viewing">
                  AM
                </span>
              }
              onSelectTab={() => {}}
              onCloseTab={() => {}}
              onNewDocument={() => {}}
              onUploadDocuments={() => {}}
              isMac={false}
            />
          }
          side={
            <MatterSplitSide
              title="Agreement.docx"
              versionLabel="version 1"
              onClose={() => {}}
              onSwap={() => {}}
            >
              <p>Read only preview</p>
            </MatterSplitSide>
          }
        >
          <PageScaffold compact title="Agreement review" eyebrow="Matter M-1">
            <p>Body</p>
          </PageScaffold>
        </MatterTabsPane>
      </ShellFrame>,
    )
    const results = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations).toEqual([])
  })
})

describe('overlays and toolbars accessibility smoke checks', () => {
  it('has no axe violations in the overlays catalogue composition', async () => {
    render(
      <ToastProvider>
        <main>
          <h1>Overlays and toolbars</h1>
          <h2>Examples</h2>
          <OverlaysCatalogue />
        </main>
      </ToastProvider>,
    )
    const results = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations).toEqual([])
  })
})

describe('documents and redaction accessibility smoke checks', () => {
  it('has no axe violations in the workspace, desk, finalised copy and landing', async () => {
    render(
      <main>
        <h1>Documents and redaction</h1>
        <section>
          <h2>Review workspace</h2>
          <RedactionWorkspace
            document={{
              name: 'synthetic.txt',
              kind: 'text',
              pageCount: 1,
              text: 'Harriet Example lives in Bristol.',
            }}
            spans={[
              {
                id: 'name',
                start: 0,
                end: 7,
                text: 'Harriet',
                category: 'person_name',
                suggestion: 'redact',
              },
            ]}
            decisions={{}}
            detection={{ status: 'complete', mode: 'model+supplement' }}
            selectedId="name"
            selectedKind="span"
            onConfirm={() => {}}
            onKeep={() => {}}
            titleAs="p"
          />
        </section>
        <section>
          <h2>Document desk</h2>
          <DocxDesk
            title="Foxglove delivery note"
            fileName="foxglove-delivery-note.docx"
            versionLabel="Version 2 of 3"
            pages={[
              {
                id: 'p1',
                label: 'Page 1 of 1',
                children: <p>Delivery note body.</p>,
              },
            ]}
          />
        </section>
        <section>
          <h2>Finalised disclosure</h2>
          <FinalizedOutput
            filename="foxglove-delivery-note.pdf"
            outputFilename="foxglove-delivery-note-redacted.pdf"
            outputMimeType="application/pdf"
            counts={{ accepted: 1, rejected: 1 }}
            totalItems={2}
            reviewedItems={2}
            pageCount={1}
            previewStatus={{ kind: 'ready', pageCount: 1 }}
            headingLevel={3}
          />
        </section>
        <section>
          <h2>Landing</h2>
          <RedactLanding />
        </section>
      </main>,
    )
    const results = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations).toEqual([])
  })
})

describe('research accessibility smoke checks', () => {
  it('has no axe violations in search, legislation and verification components', async () => {
    const rows = searchResultRows(syntheticSearchResponse)
    render(
      <main>
        <h1>Search, citations and evidence</h1>
        <section aria-label="Synthetic legal search">
          <SearchCommandBar
            query="duty of care"
            isSearching={false}
            onQueryChange={() => {}}
            onClear={() => {}}
            onSubmit={() => {}}
          />
          <SearchFacets
            response={syntheticSearchResponse}
            filters={{ court: '', dateFrom: '', dateTo: '' }}
            type="all"
            onTypeChange={() => {}}
            onFiltersChange={() => {}}
            onClear={() => {}}
          />
          <SearchResultList
            rows={rows}
            selectedIndex={0}
            onSelectIndex={() => {}}
            onPreview={() => {}}
          />
          <SearchPreview row={rows[0]} />
        </section>
        <section aria-label="Synthetic legislation provision">
          <LegislationProvisionBody
            provision={syntheticProvision}
            documentIdentity={syntheticProvision.documentIdentity}
            provisionLabel={syntheticProvision.provisionLabel}
            title={syntheticProvision.title}
            heading={syntheticProvision.heading}
            standalone
            officialBaseUrl="https://legislation.example"
          />
        </section>
        <section aria-label="Synthetic verification">
          <VerificationDock
            ready
            run={syntheticVerificationRun}
            findings={syntheticVerificationFindings}
            checkedVersionNumber={3}
            currentVersionNumber={3}
          />
          <VerifyFinding
            finding={syntheticVerificationFindings[0]!}
            checkedLabel="Checked 20 Nov 2026, 10:02"
            currentUserId="user-alex"
          />
        </section>
      </main>,
    )
    const results = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations).toEqual([])
    expect(syntheticJudgments).toHaveLength(3)
  })
})

describe('tables and review grid accessibility smoke checks', () => {
  it('has no axe violations in the tables catalogue composition', async () => {
    render(
      <main>
        <h1>Tables and review grids</h1>
        <TablesCatalogue />
      </main>,
    )
    const results = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations).toEqual([])
  })
})

describe('controls and forms accessibility smoke checks', () => {
  it('has no axe violations across form controls and validation states', async () => {
    render(
      <main>
        <h1>Controls and forms</h1>
        <Button>Save changes</Button>
        <ControlsIconButton
          label="Close dialog"
          icon={<X size={16} aria-hidden="true" />}
        />
        <Input
          label="Matter name"
          defaultValue="Foxglove Logistics Ltd"
          helperText="Shown in the matter header."
        />
        <Input label="Reference" error="Enter a reference." defaultValue="" />
        <Textarea
          label="Review note"
          defaultValue="Check schedule references."
        />
        <Select
          label="Category"
          value="pending"
          onValueChange={() => {}}
          options={[{ value: 'pending', label: 'Needs review' }]}
          error="Choose a category."
        />
        <DatePicker
          label="Review deadline"
          value="2026-10-26"
          onChange={() => {}}
        />
        <Switch label="Keep a copy" checked={false} onCheckedChange={() => {}}>
          Keep a copy
        </Switch>
        <PolicySwitch
          label="Read-only mode"
          checked
          onCheckedChange={() => {}}
          status={<LockBadge tone="success">Read-only</LockBadge>}
        />
        <Tabs defaultValue="original">
          <TabsList aria-label="Review stage">
            <TabsTrigger value="original">Original</TabsTrigger>
            <TabsTrigger value="redacted">Redacted</TabsTrigger>
          </TabsList>
          <TabsContent value="original">
            <p>Original document</p>
          </TabsContent>
        </Tabs>
        <SectionHeading
          id="profile-heading"
          level="h2"
          title="Profile"
          description="Shown on comments."
        />
        <FieldRow label="Display name" htmlFor="display-name">
          <Input id="display-name" defaultValue="Alex Morgan" />
        </FieldRow>
        <dl>
          <ReadOnlyField label="Email" value="alex@example.test" />
        </dl>
        <PasswordField label="Password" value="synthetic" onChange={() => {}} />
        <SavedNotice message="Saved" show />
        <ErrorNotice message="Could not save." />
        <WarningNotice message="Check the whole document." />
        <DropZone onFiles={() => {}}>
          <p>Drop synthetic files here.</p>
        </DropZone>
        <UploadButton onFiles={() => {}} />
        <NewDocumentButton onClick={() => {}} />
        <RedactionModelPicker
          models={[
            {
              id: 'small',
              label: 'Small model',
              description: 'Fast pass.',
              sizeMb: 19.4,
            },
          ]}
          value="small"
          onChange={() => {}}
        />
        <WorkspaceHeader
          userLabel="Alex Morgan"
          organisations={[{ id: 'org-1', name: 'Northgate Chambers LLP' }]}
          activeOrganisationId="org-1"
          onSwitchWorkspace={() => {}}
          matters={[{ id: 'm-1', name: 'Foxglove Logistics Ltd' }]}
          activeMatterId="m-1"
          onSelectMatter={() => {}}
        />
        <AuthCardShell>
          <h2>Sign in</h2>
          <Input label="Email" type="email" defaultValue="alex@example.test" />
        </AuthCardShell>
      </main>,
    )
    const results = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations).toEqual([])
  })
})

describe('agent accessibility smoke checks', () => {
  it('has no axe violations in the agent catalogue composition', async () => {
    render(
      <main>
        <h1>Agent catalogue</h1>
        <AgentCatalogue />
      </main>,
    )
    const results = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations).toEqual([])
  })

  it('has no axe violations in an interactive diagram and streaming turn', async () => {
    const evidence = {
      kind: 'case_law_paragraph' as const,
      evidenceId: 'case-1:p:7',
      authorityId: 'case-1',
      title: 'Foxglove Logistics Ltd v Harrowgate HA',
      neutralCitation: '[2026] EWHC 114 (Synthetic)',
      paragraphNumber: 7,
      court: 'ewhc-kb',
      decisionDate: '2026-02-14',
      speaker: 'Mr Justice Example',
      passageType: 'reasoning' as const,
      treatmentStatus: 'not_checked' as const,
      treatmentNote: null,
      excerpt: 'Clear words are required.',
    }
    render(
      <main>
        <h1>Agent diagram and streaming</h1>
        <h2>Agent controls and diagram</h2>
        <div id="agent-panel-target" />
        <AgentPanelContext.Provider value={{ open: true, toggle: () => {} }}>
          <AgentPanelToggle controlsId="agent-panel-target" />
        </AgentPanelContext.Provider>
        <AgentVerificationBanner state="partial" failedSourceChecks={1} />
        <AgentTurn
          run={{
            id: 'run-streaming',
            matterId: null,
            goal: 'Can a carrier exclude liability?',
            status: 'running',
            stopReason: null,
          }}
          live
          progress={{ stage: 'tool_batch', detail: 'get_paragraph' }}
          draftText="The synthetic judgment suggests clear words are needed."
          steps={[
            {
              event: 'step_started',
              step: 1,
              kind: 'tool',
              tool: 'search_law',
            },
            { event: 'tool_called', step: 1, status: 'ok' },
          ]}
          stepsOpen
        />
        <AgentDiagram
          block={{
            kind: 'diagram',
            title: 'Notice rules diagram',
            layout: 'hierarchy',
            nodes: [
              {
                id: 'n1',
                label: 'Leading authority',
                subtitle: '[2026] EWHC 114 (Synthetic)',
                group: 'Authority',
                target: {
                  evidenceId: evidence.evidenceId,
                  citation: '[2026] EWHC 114 (Synthetic)',
                  pinpoint: 'para 7',
                },
              },
              {
                id: 'n2',
                label: 'Two-stage notice test',
                subtitle: '2 elements',
                group: 'Test',
                details: [
                  {
                    badge: '01',
                    label: 'Written notice',
                    description: 'Notice must be delivered in writing.',
                  },
                ],
              },
            ],
            edges: [
              {
                id: 'e1',
                from: 'n1',
                to: 'n2',
                label: 'establishes',
                relation: 'primary',
                evidenceIds: [evidence.evidenceId],
              },
            ],
          }}
          run={{ id: 'run_1', matterId: null, evidence: [evidence] }}
          evidenceHref={() => '#case'}
        />
      </main>,
    )
    const results = await axe.run(document.body, {
      rules: { 'color-contrast': { enabled: false } },
    })
    expect(results.violations).toEqual([])
  })
})
