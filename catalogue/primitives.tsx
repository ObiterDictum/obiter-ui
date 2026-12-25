import { useState } from 'react'
import {
  ActionBar,
  Badge,
  Button,
  DatePicker,
  DocumentCompare,
  DocumentMark,
  DocumentPageNumber,
  DocumentSheet,
  EmptyState,
  IconButton,
  Input,
  KeyboardHint,
  Notice,
  ProgressBar,
  RedactionBar,
  ReviewList,
  ReviewListRow,
  SegmentedControl,
  Select,
  Skeleton,
  SplitPane,
  StatusDot,
  Switch,
  Toolbar,
  ToolbarDivider,
  ToolbarGroup,
  ToolbarSpacer,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  UndoRedoControls,
  ZoomControls,
} from '@obiter/ui'
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  Check,
  CheckCircle,
  DownloadSimple,
  EyeSlash,
  Info,
  Lock,
  MagnifyingGlass,
  Plus,
  Warning,
  X,
} from '@obiter/ui/icons'

const galleryItems = [
  {
    id: 'g1',
    category: 'Person name',
    state: 'Needs review',
    tone: 'warning' as const,
    text: 'Alexandrina Montgomery-Fitzgerald',
    meta: 'Page 1 · synthetic example',
  },
  {
    id: 'g2',
    category: 'Address',
    state: 'Redacted',
    tone: 'success' as const,
    text: 'Apartment 1A, 1 Example Court, Exampleton ZZ0 0ZZ',
    meta: 'Page 1 · synthetic example',
  },
  {
    id: 'g3',
    category: 'Email address',
    state: 'Redacted',
    tone: 'success' as const,
    text: 'alexandrina.montgomery-fitzgerald@northgatefoods.example',
    meta: 'Page 1 · synthetic example',
  },
  {
    id: 'g4',
    category: 'Date of birth',
    state: 'Kept visible',
    tone: 'neutral' as const,
    text: '9 May 1988',
    meta: 'Page 1 · synthetic example',
  },
]

function Section({
  id,
  title,
  description,
  children,
}: {
  id?: string
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className="catalogue-section" id={id}>
      <div className="catalogue-section__head">
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {children}
    </section>
  )
}

export function ComponentsGallery() {
  const [view, setView] = useState('original')
  const [undoDepth, setUndoDepth] = useState(0)
  const [redoDepth, setRedoDepth] = useState(0)
  const [loading, setLoading] = useState(false)
  const [filterOpen, setFilterOpen] = useState(true)
  const [dateValue, setDateValue] = useState('2026-03-03')
  const [selectedRow, setSelectedRow] = useState('g1')
  const [splitSize, setSplitSize] = useState(50)
  const [zoom, setZoom] = useState(100)
  const [compactCompare, setCompactCompare] = useState(false)

  return (
    <div className="catalogue-components">
      <Section
        id="components"
        title="Components and interaction states"
        description="Portable primitives with one visual language, keyboard support, touch targets and reduced-motion behaviour."
      >
        <div className="catalogue-grid">
          <div className="catalogue-panel">
            <h3>Buttons and icon buttons</h3>
            <div className="catalogue-row">
              <Button>Primary action</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Delete…</Button>
            </div>
            <div className="catalogue-row">
              <Button size="sm">Small</Button>
              <Button size="md">Default</Button>
              <Button size="lg">Large</Button>
              <Button disabled>Disabled</Button>
              <Button
                loading={loading}
                variant="secondary"
                onClick={() => {
                  setLoading(true)
                  window.setTimeout(() => setLoading(false), 1500)
                }}
              >
                {loading ? 'Working…' : 'Try loading'}
              </Button>
            </div>
            <div className="catalogue-row">
              <IconButton
                label="Close panel"
                icon={<X size={16} aria-hidden="true" />}
              />
              <IconButton
                label="Add item"
                variant="secondary"
                icon={<Plus size={16} aria-hidden="true" />}
              />
              <IconButton
                label="Hide selected item"
                variant="secondary"
                pressed
                icon={<EyeSlash size={16} aria-hidden="true" />}
              />
              <IconButton
                label="Download disabled"
                disabled
                icon={<DownloadSimple size={16} aria-hidden="true" />}
              />
              <Tooltip>
                <TooltipTrigger
                  render={<Button variant="ghost">Focus/hover tooltip</Button>}
                />
                <TooltipContent side="bottom">
                  Tooltips appear on hover and keyboard focus.
                </TooltipContent>
              </Tooltip>
              <KeyboardHint>Ctrl K</KeyboardHint>
            </div>
          </div>

          <div className="catalogue-panel">
            <h3>Compact toolbar and history</h3>
            <Toolbar
              label="Example document toolbar"
              className="catalogue-toolbar"
            >
              <ToolbarGroup label="History">
                <UndoRedoControls
                  canUndo={undoDepth > 0}
                  canRedo={redoDepth > 0}
                  onUndo={() => {
                    setUndoDepth((depth) => depth - 1)
                    setRedoDepth((depth) => depth + 1)
                  }}
                  onRedo={() => {
                    setRedoDepth((depth) => depth - 1)
                    setUndoDepth((depth) => depth + 1)
                  }}
                  undoShortcut="Ctrl+Z"
                  redoShortcut="Ctrl+Shift+Z"
                />
              </ToolbarGroup>
              <ToolbarDivider />
              <ToolbarGroup label="View">
                <SegmentedControl
                  label="Document view"
                  size="sm"
                  value={view}
                  onValueChange={setView}
                  options={[
                    { value: 'original', label: 'Original' },
                    { value: 'redacted', label: 'Redacted copy' },
                    { value: 'compare', label: 'Compare' },
                  ]}
                />
              </ToolbarGroup>
              <ToolbarSpacer />
              <ToolbarGroup label="Actions">
                <IconButton
                  label="Record a decision"
                  tooltipSide="bottom"
                  icon={<Check size={16} aria-hidden="true" />}
                  onClick={() => {
                    setUndoDepth((depth) => depth + 1)
                    setRedoDepth(0)
                  }}
                />
                <IconButton
                  label="Search document"
                  tooltipSide="bottom"
                  icon={<MagnifyingGlass size={16} aria-hidden="true" />}
                />
              </ToolbarGroup>
            </Toolbar>
            <p className="catalogue-help">
              Use Tab to enter the toolbar, then Left/Right arrows, Home and End
              to move between controls. Disabled controls are skipped.
            </p>
            <div className="catalogue-row">
              <StatusDot tone="info">{`Selected view: ${view}`}</StatusDot>
              <StatusDot tone="neutral">
                {`History undo steps: ${undoDepth}`}
              </StatusDot>
              {redoDepth > 0 ? (
                <StatusDot tone="neutral">Redo available</StatusDot>
              ) : null}
            </div>
          </div>
        </div>

        <div className="catalogue-grid">
          <div className="catalogue-panel">
            <h3>Statuses and feedback</h3>
            <div className="catalogue-row">
              <StatusDot tone="neutral">Kept visible</StatusDot>
              <StatusDot tone="info">Reading document</StatusDot>
              <StatusDot tone="success">Redacted</StatusDot>
              <StatusDot tone="warning">Needs review</StatusDot>
              <StatusDot tone="danger">Detection failed</StatusDot>
            </div>
            <div className="catalogue-row">
              <Badge tone="neutral">Draft</Badge>
              <Badge tone="success">Reviewed</Badge>
              <Badge tone="warning">Check</Badge>
              <Badge tone="danger">Blocked</Badge>
            </div>
            <Notice tone="warning" title="Detection is not a guarantee">
              <p>
                Detection finds candidates, not every sensitive item. Check the
                whole document before export.
              </p>
            </Notice>
            <Notice
              tone="danger"
              title="Export failed"
              icon={<Warning size={16} aria-hidden="true" />}
              action={
                <Button variant="secondary" size="sm">
                  Try again
                </Button>
              }
            >
              <p>
                The redacted copy was not created. The original is unchanged.
              </p>
            </Notice>
            <div className="catalogue-row catalogue-row--wide">
              <ProgressBar
                value={68}
                label="Review progress"
                helperText="13 of 19 items decided"
                className="catalogue-progress"
              />
              <Skeleton className="catalogue-skeleton catalogue-skeleton--short" />
            </div>
            <EmptyState
              title="No items match this filter"
              titleAs="h3"
              body="Clear the filter to see all detected items."
              icon={<Info size={18} aria-hidden="true" />}
            />
          </div>

          <div className="catalogue-panel">
            <h3>Review list rows</h3>
            <ReviewList
              label="Example review items"
              className="catalogue-review-list"
            >
              {galleryItems.map((item) => (
                <ReviewListRow
                  key={item.id}
                  role="option"
                  category={item.category}
                  state={item.state}
                  tone={item.tone}
                  text={item.text}
                  meta={item.meta}
                  wrapText={item.text.length > 34}
                  selected={selectedRow === item.id}
                  onClick={() => setSelectedRow(item.id)}
                />
              ))}
              <ReviewListRow
                role="option"
                category="Phone number"
                state="Needs review"
                tone="warning"
                text="07700 900 482"
                meta="Decision could not be saved"
                error="Try again before exporting."
                selected={false}
                disabled
              />
            </ReviewList>
            <p className="catalogue-help">
              Selected row:{' '}
              {galleryItems.find((item) => item.id === selectedRow)?.text}.
              Arrow keys move through the options; status uses text and a dot.
            </p>
          </div>
        </div>

        <div className="catalogue-grid">
          <div className="catalogue-panel">
            <h3>Forms and controls</h3>
            <Input
              label="Matter name"
              defaultValue="FOI request: Cheshire Council"
              helperText="Shown in the matter header."
            />
            <Input
              label="Reference"
              defaultValue=""
              placeholder="e.g. FOI-2026-114"
              error="Enter a matter reference before saving."
            />
            <Input label="Disabled field" defaultValue="Read only" disabled />
            <Select
              ariaLabel="Filter by category"
              value="all"
              onValueChange={() => {}}
              options={[
                { value: 'all', label: 'All categories' },
                { value: 'name', label: 'Person name' },
                { value: 'address', label: 'Address' },
              ]}
            />
            <Switch
              label="Keep a copy in the matter"
              checked={filterOpen}
              onCheckedChange={setFilterOpen}
            >
              Keep a copy in the matter
            </Switch>
            <DatePicker
              label="Review deadline"
              value={dateValue}
              onChange={setDateValue}
              helperText="Stored as an ISO date."
            />
          </div>

          <div className="catalogue-panel">
            <h3>Document primitives</h3>
            <DocumentSheet label="Example document sheet">
              <p className="ob-document-sheet__mark">
                In the County Court at Exampleton · Claim no. LS26C00418
              </p>
              <p className="catalogue-doc-title">
                Witness statement of Priya Shah
              </p>
              <p>
                I,{' '}
                <DocumentMark
                  state="pending"
                  category="Person name"
                  onClick={() => {}}
                >
                  Priya Shah
                </DocumentMark>
                , of{' '}
                <DocumentMark
                  state="redacted"
                  category="Address"
                  onClick={() => {}}
                >
                  1 Example Avenue, Exampleton ZZ0 0ZZ
                </DocumentMark>
                , will say as follows.
              </p>
              <p>
                My email is{' '}
                <DocumentMark
                  state="kept"
                  category="Email address"
                  onClick={() => {}}
                >
                  priya.shah@northgatefoods.example
                </DocumentMark>
                . A redacted output replaces text with{' '}
                <RedactionBar label="Redacted example" />.
              </p>
              <DocumentPageNumber page={1} total={3} />
            </DocumentSheet>
            <p className="catalogue-help">
              Marks use border patterns as well as colour; each button includes
              its category and state in the accessible name.
            </p>
          </div>
        </div>

        <div className="catalogue-panel">
          <h3>Split pane with keyboard resizing</h3>
          <p className="catalogue-help">
            Focus the divider and use Arrow keys, Shift for larger steps,
            Home/End for limits, or double-click to reset. Focus stays on the
            divider while resizing. Current split: {Math.round(splitSize)}%.
          </p>
          <div className="catalogue-split-frame">
            <SplitPane
              primaryLabel="Document pane"
              secondaryLabel="Review details pane"
              size={splitSize}
              onSizeChange={setSplitSize}
              minSize={30}
              maxSize={70}
              compactBreakpoint={760}
              primary={
                <div className="catalogue-split-pane">
                  <h4>Document</h4>
                  <p>
                    The document stays the focus. This pane can hold the
                    document surface or comparison view while the side pane
                    stays available on demand.
                  </p>
                </div>
              }
              secondary={
                <div className="catalogue-split-pane">
                  <h4>Review details</h4>
                  <p>
                    Secondary filters, technical details and audit history live
                    here rather than competing with the document.
                  </p>
                </div>
              }
            />
          </div>
        </div>

        <div className="catalogue-grid">
          <div className="catalogue-panel">
            <h3>Comparison layout and zoom</h3>
            <p className="catalogue-help">
              Authorised reviewers can compare original and redacted copies with
              linked scrolling and shared zoom. When comparison is not allowed,
              the original is never mounted in the DOM.
            </p>
            <div className="catalogue-row">
              <ZoomControls zoom={zoom} onZoomChange={setZoom} />
              <Switch
                label="Force compact single-document view"
                checked={compactCompare}
                onCheckedChange={setCompactCompare}
              >
                Compact single-document view
              </Switch>
            </div>
            <div className="catalogue-compare-frame">
              <DocumentCompare
                key={compactCompare ? 'compact' : 'wide'}
                controlsLabel="Comparison layout example"
                compact={compactCompare}
                canCompare
                defaultMode="redacted"
                originalLabel="Original · version 2 of 4"
                redactedLabel="Redacted copy · preview"
                original={
                  <DocumentSheet label="Original example">
                    <p className="catalogue-doc-title">
                      Witness statement of Priya Shah
                    </p>
                    <p>Original text visible only to authorised reviewers.</p>
                    <p>Additional paragraph for linked scrolling.</p>
                    <p>Additional paragraph for linked scrolling.</p>
                    <p>Additional paragraph for linked scrolling.</p>
                  </DocumentSheet>
                }
                redacted={
                  <DocumentSheet label="Redacted example">
                    <p className="catalogue-doc-title">
                      Witness statement of [redacted]
                    </p>
                    <p>
                      Redacted text is replaced with solid bars and no original
                      words remain.
                    </p>
                  </DocumentSheet>
                }
              />
            </div>
          </div>

          <div className="catalogue-panel">
            <h3>Tokens and typography</h3>
            <div className="catalogue-type-sample">
              <p className="catalogue-type-page">Page title</p>
              <p className="catalogue-type-section">Section title</p>
              <p className="catalogue-type-item">Item title</p>
              <p className="catalogue-type-body">
                Body text uses Inter at 14px with comfortable line height.
              </p>
              <p className="catalogue-type-meta">
                Meta text for context, dates and counts.
              </p>
              <p className="catalogue-type-caption">
                Caption text for helper copy and status notes.
              </p>
            </div>
            <div className="catalogue-swatches" aria-label="Colour tokens">
              {[
                ['Background', 'var(--obiter-bg)'],
                ['Surface', 'var(--obiter-surface)'],
                ['Raised', 'var(--obiter-surface-raised)'],
                ['Ink', 'var(--obiter-text)'],
                ['Muted', 'var(--obiter-text-muted)'],
                ['Brand', 'var(--obiter-brand)'],
                ['Info', 'var(--obiter-status-info)'],
                ['Success', 'var(--obiter-status-success)'],
                ['Warning', 'var(--obiter-status-warning)'],
                ['Danger', 'var(--obiter-status-danger)'],
              ].map(([label, value]) => (
                <div key={label} className="catalogue-swatch">
                  <span
                    aria-hidden="true"
                    className="catalogue-swatch__chip"
                    style={{ background: value }}
                  />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="catalogue-panel">
          <h3>Action bar and quiet completion states</h3>
          <div className="catalogue-action-examples">
            <ActionBar
              label="Example selected-item actions"
              context={
                <>
                  <p className="catalogue-action-title">
                    Alexandrina Montgomery-Fitzgerald
                  </p>
                  <p className="catalogue-action-meta">
                    Person name ·{' '}
                    <StatusDot tone="warning">Needs review</StatusDot>
                  </p>
                </>
              }
              status="Check the surrounding words on the page before deciding."
              navigation={
                <>
                  <IconButton
                    label="Previous item"
                    tooltip={false}
                    icon={
                      <ArrowCounterClockwise size={16} aria-hidden="true" />
                    }
                  />
                  <span className="catalogue-action-count">2 of 4</span>
                  <IconButton
                    label="Next item"
                    tooltip={false}
                    icon={<ArrowClockwise size={16} aria-hidden="true" />}
                  />
                </>
              }
              secondary={
                <Button variant="secondary" size="sm">
                  Keep visible
                </Button>
              }
              primary={
                <Button
                  variant="primary"
                  size="sm"
                  iconStart={<EyeSlash size={14} aria-hidden="true" />}
                >
                  Redact
                </Button>
              }
            />
            <ActionBar
              label="Example export actions"
              context={
                <>
                  <p className="catalogue-action-title">
                    <CheckCircle size={16} aria-hidden="true" /> Redacted copy
                    exported
                  </p>
                </>
              }
              status="Sanitised copy · 3 pages · 412 KB · exported 26 October 2026, 14:42"
              secondary={
                <Button variant="secondary" size="sm">
                  Save to matter
                </Button>
              }
              primary={
                <Button
                  variant="primary"
                  size="sm"
                  iconStart={<DownloadSimple size={14} aria-hidden="true" />}
                >
                  Download redacted copy
                </Button>
              }
            />
          </div>
        </div>
      </Section>
    </div>
  )
}

export function StandardsChecklist() {
  const checklist = [
    'Make the document the focus from opening through export; keep it large, legible and in place.',
    'Keep one obvious primary action per state, with secondary actions quiet and on demand.',
    'Label the version being viewed and keep original and redacted labels explicit.',
    'Never mount the original in a shared or presentation view unless comparison is authorised.',
    'Preserve review gates and safety warnings; never show a false all-clear.',
    'Show loading, failed detection, unsupported content and empty review as distinct states.',
    'Use plain UK English; avoid model jargon and unexplained badges.',
    'Support keyboard-only use, visible focus, screen-reader labels, 200% zoom and touch targets.',
    'Do not rely on colour alone for status; pair tone with text and border pattern.',
    'Respect prefers-reduced-motion and avoid decorative gradients or excessive cards.',
  ]
  return (
    <section className="catalogue-section" id="standards">
      <div className="catalogue-section__head">
        <h2>Visual and interaction checklist</h2>
        <p>
          A concise standard for integrators. It is a design target, not a claim
          of conformance from automated checks alone.
        </p>
      </div>
      <ul className="catalogue-checklist">
        {checklist.map((item) => (
          <li key={item}>
            <Lock size={14} aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <div className="catalogue-panel">
        <h3>Usage pointers</h3>
        <ul className="catalogue-help-list">
          <li>
            Import <code>@obiter/ui</code>, <code>@obiter/ui/tokens.css</code>,{' '}
            <code>@obiter/ui/fonts.css</code> and icons from{' '}
            <code>@obiter/ui/icons</code>.
          </li>
          <li>
            Use <code>DocumentCompare</code> with <code>canCompare=false</code>{' '}
            for shared or finished views; the original content is not mounted.
          </li>
          <li>
            Compose <code>DocumentSheet</code>, <code>DocumentMark</code> and{' '}
            <code>RedactionBar</code> for document surfaces; keep redaction
            decisions in the application layer.
          </li>
          <li>
            Put <code>ActionBar</code> at the document edge for the selected
            item or the current state’s single primary action.
          </li>
          <li>
            Put filters, audit history and technical details in{' '}
            <code>SidePanel</code> or a similar on-demand surface.
          </li>
        </ul>
      </div>
    </section>
  )
}
