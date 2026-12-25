import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardFoot,
  CardHead,
  DatePicker,
  DropZone,
  EmptyState,
  ErrorNotice,
  FieldRow,
  IconButton,
  Input,
  LockBadge,
  NewDocumentButton,
  Notice,
  PasswordField,
  PolicySwitch,
  ProgressBar,
  ReadOnlyField,
  SavedNotice,
  SectionHeading,
  SegmentedControl,
  Select,
  Skeleton,
  StatusDot,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  UploadButton,
  WarningNotice,
  WorkspaceHeader,
} from '@obiter/ui'
import { RedactionModelPicker } from '@obiter/ui/documents'
import { AuthCardShell } from '@obiter/ui/settings'
import {
  Check,
  EyeSlash,
  Info,
  Lock,
  Plus,
  ShieldCheck,
  Upload,
  Warning,
  X,
} from '@obiter/ui/icons'

const models = [
  {
    id: 'litura-17m',
    label: 'Litura 17M',
    description: 'Fast on-device pass for long documents and schedules.',
    sizeMb: 19.4,
    fp16SizeMb: 10.2,
    webgpuDtype: 'fp16',
  },
  {
    id: 'litura-32m',
    label: 'Litura 32M',
    description: 'Wider context for dense clauses and cross-references.',
    sizeMb: 34.8,
    fp16SizeMb: 18.6,
    webgpuDtype: 'fp16',
  },
] as const

const organisations = [
  { id: 'org-northgate', name: 'Northgate Chambers LLP', kind: 'organisation' },
  { id: 'org-personal', name: 'Alex Morgan', kind: 'personal' },
] as const

const matters = [
  { id: 'm-1042', name: 'Foxglove Logistics Ltd' },
  { id: 'm-1038', name: 'Harrowgate Housing Association' },
] as const

export function ControlsCatalogue() {
  const [view, setView] = useState('original')
  const [filter, setFilter] = useState('all')
  const [switchOn, setSwitchOn] = useState(true)
  const [policyChecked, setPolicyChecked] = useState(true)
  const [policyLocked, setPolicyLocked] = useState(false)
  const [date, setDate] = useState('2026-10-26')
  const [matter, setMatter] = useState('m-1042')
  const [organisation, setOrganisation] = useState('org-northgate')
  const [password, setPassword] = useState('synthetic-example')
  const [newPassword, setNewPassword] = useState('')
  const [model, setModel] = useState('litura-17m')
  const [filesNote, setFilesNote] = useState('No files selected yet.')
  const [saved, setSaved] = useState(false)

  function acceptFiles(files: File[]) {
    setFilesNote(
      `${files.length} synthetic ${files.length === 1 ? 'file' : 'files'} selected: ${files
        .map((file) => file.name)
        .join(', ')}`,
    )
  }

  return (
    <section className="catalogue-section" id="controls">
      <div className="catalogue-section__head">
        <h2>Controls and forms</h2>
        <p>
          Shared form controls, fields, validation and policy states in light
          and dark themes. Every label, name and document here is synthetic.
        </p>
      </div>

      <div className="catalogue-grid">
        <div className="catalogue-panel">
          <h3>Buttons and icons</h3>
          <div className="catalogue-row">
            <Button>Primary action</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Delete</Button>
          </div>
          <div className="catalogue-row">
            <Button size="sm">Small</Button>
            <Button size="md">Default</Button>
            <Button size="lg">Large</Button>
            <Button disabled>Disabled</Button>
            <Button loading variant="secondary">
              Saving…
            </Button>
          </div>
          <div className="catalogue-row">
            <IconButton
              label="Close details"
              icon={<X size={16} aria-hidden="true" />}
            />
            <IconButton
              label="Add note"
              variant="secondary"
              icon={<Plus size={16} aria-hidden="true" />}
            />
            <IconButton
              label="Hide item"
              variant="secondary"
              pressed
              icon={<EyeSlash size={16} aria-hidden="true" />}
            />
            <IconButton
              label="Upload disabled"
              disabled
              icon={<Upload size={16} aria-hidden="true" />}
            />
          </div>
        </div>

        <div className="catalogue-panel">
          <h3>Inputs and textareas</h3>
          <Input
            label="Matter name"
            defaultValue="Foxglove Logistics Ltd"
            helperText="Shown in the matter header."
          />
          <Input
            label="Reference"
            defaultValue=""
            placeholder="e.g. FOI-2026-114"
            error="Enter a matter reference before saving."
          />
          <Input
            label="Owner"
            defaultValue="Alex Morgan"
            readOnly
            trailing={<Lock size={14} aria-hidden="true" />}
            helperText="Read-only until ownership is transferred."
          />
          <Input label="Disabled field" defaultValue="Unavailable" disabled />
          <Textarea
            label="Review note"
            defaultValue="Check the schedule references before export."
            helperText="Notes stay with the matter audit history."
          />
          <Textarea
            label="Rejection reason"
            defaultValue=""
            placeholder="Explain the decision"
            error="A reason is required."
          />
          <Textarea
            label="Read-only extract"
            defaultValue="Synthetic example extract."
            readOnly
          />
        </div>
      </div>

      <div className="catalogue-grid">
        <div className="catalogue-panel">
          <h3>Selects and date picker</h3>
          <Select
            label="Matter"
            value={matter}
            onValueChange={(next) => {
              if (next) setMatter(next)
            }}
            options={matters.map((item) => ({
              value: item.id,
              label: item.name,
            }))}
            helperText="Switches the active matter."
          />
          <Select
            label="Category"
            value="pending"
            onValueChange={() => {}}
            options={[
              { value: 'pending', label: 'Needs review' },
              { value: 'redacted', label: 'Redacted' },
              { value: 'kept', label: 'Kept visible' },
            ]}
            error="Choose a category before saving."
          />
          <Select
            label="Disabled select"
            value="all"
            onValueChange={() => {}}
            options={[{ value: 'all', label: 'All categories' }]}
            disabled
          />
          <div className="catalogue-row">
            <Select
              ariaLabel="Compact filter"
              size="compact"
              value="all"
              onValueChange={() => {}}
              options={[
                { value: 'all', label: 'All items' },
                { value: 'open', label: 'Open' },
              ]}
            />
            <Badge tone="neutral">Compact</Badge>
          </div>
          <DatePicker
            label="Review deadline"
            value={date}
            onChange={setDate}
            helperText="Stored as an ISO date."
          />
        </div>

        <div className="catalogue-panel">
          <h3>Switches, policy switches and badges</h3>
          <Switch
            label="Keep a copy in the matter"
            checked={switchOn}
            onCheckedChange={setSwitchOn}
          >
            Keep a copy in the matter
          </Switch>
          <Switch
            label="Disabled switch"
            checked={false}
            onCheckedChange={() => {}}
            disabled
          >
            Disabled switch
          </Switch>
          <div className="catalogue-policy-demo">
            <PolicySwitch
              label="Read-only mode"
              description="Blocks write tools until an owner explicitly lifts the policy."
              checked={policyChecked}
              onCheckedChange={setPolicyChecked}
              onLabel="Read-only"
              offLabel="Writes enabled"
              status={
                <LockBadge tone={policyChecked ? 'success' : 'warning'}>
                  {policyChecked ? 'Read-only' : 'Writes gated'}
                </LockBadge>
              }
            />
            <PolicySwitch
              label="Require approval before sending"
              description="The agent asks first, every time."
              switchLabel="Require approval before sending"
              checked={policyLocked}
              onCheckedChange={setPolicyLocked}
              locked
              note="Only an owner or admin can change this policy."
            />
          </div>
          <div className="catalogue-row">
            <Badge tone="neutral">Draft</Badge>
            <Badge tone="brand">Organisation</Badge>
            <Badge tone="info">Reading</Badge>
            <Badge tone="success">Reviewed</Badge>
            <Badge tone="warning">Check</Badge>
            <Badge tone="danger">Blocked</Badge>
          </div>
          <div className="catalogue-row">
            <LockBadge tone="success">Read-only</LockBadge>
            <LockBadge
              tone="warning"
              icon={<Warning size={12} aria-hidden="true" />}
            >
              Writes gated
            </LockBadge>
            <LockBadge tone="neutral" icon={false}>
              No lock icon
            </LockBadge>
          </div>
          <div className="catalogue-row">
            <StatusDot tone="neutral">Kept visible</StatusDot>
            <StatusDot tone="info">Reading document</StatusDot>
            <StatusDot tone="success">Redacted</StatusDot>
            <StatusDot tone="warning">Needs review</StatusDot>
            <StatusDot tone="danger">Detection failed</StatusDot>
          </div>
        </div>
      </div>

      <div className="catalogue-grid">
        <div className="catalogue-panel">
          <h3>Segmented control and tabs</h3>
          <SegmentedControl
            label="Review view"
            value={view}
            onValueChange={setView}
            options={[
              { value: 'original', label: 'Original' },
              { value: 'redacted', label: 'Redacted copy' },
              { value: 'compare', label: 'Compare' },
            ]}
          />
          <SegmentedControl
            label="Filter detected items"
            size="sm"
            value={filter}
            onValueChange={setFilter}
            options={[
              { value: 'all', label: 'All', count: 19 },
              { value: 'pending', label: 'Needs review', count: 4 },
              { value: 'redacted', label: 'Redacted', count: 12 },
              { value: 'disabled', label: 'Kept', disabled: true, count: 3 },
            ]}
          />
          <Tabs defaultValue="existing">
            <TabsList aria-label="Matter review stage">
              <TabsTrigger value="existing">Existing matter</TabsTrigger>
              <TabsTrigger value="new">New matter</TabsTrigger>
              <TabsTrigger value="disabled" disabled>
                Disabled
              </TabsTrigger>
            </TabsList>
            <TabsContent value="existing">
              <p className="catalogue-help">
                Review the document against the existing matter record.
              </p>
            </TabsContent>
            <TabsContent value="new">
              <p className="catalogue-help">
                Start a new matter from the document.
              </p>
            </TabsContent>
          </Tabs>
        </div>

        <div className="catalogue-panel">
          <h3>Feedback, progress and empty states</h3>
          <Notice tone="info" title="Detection is not a guarantee">
            <p>Detection finds candidates, not every sensitive item.</p>
          </Notice>
          <ErrorNotice message="Could not save the redaction decision." />
          <WarningNotice message="Some matches cross a table boundary." />
          <div className="catalogue-row">
            <SavedNotice message="Saved" show={saved} />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setSaved((current) => !current)}
            >
              {saved ? 'Hide saved notice' : 'Show saved notice'}
            </Button>
            <SavedNotice message="Saved" show />
          </div>
          <ProgressBar
            value={68}
            label="Review progress"
            helperText="13 of 19 items decided"
            className="catalogue-progress"
          />
          <ProgressBar
            label="Checking document"
            helperText="Indeterminate state"
            className="catalogue-progress"
          />
          <Skeleton className="catalogue-skeleton catalogue-skeleton--short" />
          <EmptyState
            title="No items match this filter"
            titleAs="h3"
            body="Clear the filter to see all detected items."
            icon={<Info size={18} aria-hidden="true" />}
          />
        </div>
      </div>

      <div className="catalogue-grid">
        <div className="catalogue-panel">
          <h3>Settings fields and headings</h3>
          <SectionHeading
            id="catalogue-settings-profile-heading"
            level="h3"
            title="Profile"
            description="Your name is shown on comments, tracked changes and every matter you share."
            actions={<Badge tone="neutral">Owner</Badge>}
          />
          <FieldRow
            label="Display name"
            htmlFor="catalogue-display-name"
            hint="Use the name your colleagues know you by."
          >
            <Input
              id="catalogue-display-name"
              defaultValue="Alex Morgan"
              required
            />
          </FieldRow>
          <FieldRow
            label="Organisation role"
            error="Select a role before inviting members."
          >
            <Input aria-label="Organisation role" defaultValue="" />
          </FieldRow>
          <dl className="catalogue-dl">
            <ReadOnlyField
              label="Email"
              value="alex.morgan@northgatechambers.example"
              helper="Only an owner can change the sign-in email."
            />
            <ReadOnlyField
              label="Organisation"
              value="Northgate Chambers LLP"
            />
          </dl>
          <PasswordField
            label="Current password"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
            helperText="Use the visibility button to reveal the value."
          />
          <PasswordField
            label="New password"
            autoComplete="new-password"
            value={newPassword}
            onChange={setNewPassword}
            error="Password must be at least 12 characters."
          />
          <PasswordField
            label="Disabled password field"
            value=""
            onChange={() => {}}
            disabled
          />
        </div>

        <div className="catalogue-panel">
          <h3>Cards and model picker</h3>
          <Card className="catalogue-card-demo">
            <CardHead title="Governed connection">
              <Badge tone="brand">Organisation</Badge>
            </CardHead>
            <CardBody>
              <p className="catalogue-help">
                Credentials are encrypted at rest and wiped on member departure.
              </p>
            </CardBody>
            <CardFoot>
              <span>Microsoft 365</span>
              <Button size="sm" variant="secondary">
                Manage
              </Button>
            </CardFoot>
          </Card>
          <RedactionModelPicker
            models={models}
            value={model}
            onChange={setModel}
            runtime="webgpu"
          />
          <RedactionModelPicker
            models={models}
            value="litura-32m"
            onChange={() => {}}
            runtime="checking"
            disabled
          />
          <RedactionModelPicker
            models={models}
            value="litura-17m"
            onChange={() => {}}
            runtime="wasm"
          />
        </div>
      </div>

      <div className="catalogue-grid">
        <div className="catalogue-panel">
          <h3>Upload controls</h3>
          <DropZone onFiles={acceptFiles} className="catalogue-dropzone-demo">
            <div className="catalogue-dropzone-surface">
              <Upload size={18} aria-hidden="true" />
              <p>Drag documents here or use the upload button.</p>
            </div>
          </DropZone>
          <DropZone
            onFiles={acceptFiles}
            dragging
            className="catalogue-dropzone-demo"
          >
            <div className="catalogue-dropzone-surface">
              <p className="catalogue-small">Dragging state preview</p>
            </div>
          </DropZone>
          <DropZone
            onFiles={acceptFiles}
            pending
            className="catalogue-dropzone-demo"
          >
            <div className="catalogue-dropzone-surface">
              <p className="catalogue-small">Uploading 1 synthetic file…</p>
            </div>
          </DropZone>
          <div className="catalogue-row">
            <UploadButton onFiles={acceptFiles} />
            <UploadButton
              onFiles={acceptFiles}
              pending
              activeFile="synthetic-statement.pdf"
            />
            <UploadButton onFiles={acceptFiles} disabled />
            <NewDocumentButton onClick={() => {}} />
            <NewDocumentButton onClick={() => {}} variant="secondary" />
          </div>
          <p className="catalogue-help">{filesNote}</p>
        </div>

        <div className="catalogue-panel">
          <h3>Word add-in workspace header</h3>
          <div className="catalogue-word-header-demo">
            <WorkspaceHeader
              userLabel="Alex Morgan"
              organisations={organisations}
              activeOrganisationId={organisation}
              onSwitchWorkspace={setOrganisation}
              matters={matters}
              activeMatterId={matter}
              onSelectMatter={setMatter}
            />
          </div>
          <div className="catalogue-word-header-demo">
            <WorkspaceHeader
              userLabel="Alex Morgan"
              organisations={organisations}
              activeOrganisationId={organisation}
              switchingWorkspace
              onSwitchWorkspace={setOrganisation}
              matters={[]}
              activeMatterId=""
              onSelectMatter={setMatter}
            />
          </div>
          <p className="catalogue-help">
            Workspace switching disables both selects while pending; an empty
            matter list shows the no-matters state.
          </p>
        </div>
      </div>

      <div className="catalogue-panel">
        <h3>Auth card shell</h3>
        <div className="catalogue-auth-frame">
          <AuthCardShell
            headerAction={
              <Button variant="ghost" size="sm">
                Sign out
              </Button>
            }
          >
            <div>
              <h4 className="catalogue-card-title">Sign in</h4>
              <p className="catalogue-help">
                Use your synthetic account. No real credentials are present in
                this catalogue.
              </p>
            </div>
            <ErrorNotice message="Enter your email address and password." />
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              defaultValue="alex.morgan@northgatechambers.example"
              trailing={<ShieldCheck size={14} aria-hidden="true" />}
            />
            <PasswordField
              label="Password"
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
            />
            <Button
              size="lg"
              iconStart={<Check size={16} aria-hidden="true" />}
            >
              Sign in
            </Button>
          </AuthCardShell>
        </div>
      </div>
    </section>
  )
}
