import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import {
  DatePicker,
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
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  UploadButton,
  WarningNotice,
  WorkspaceHeader,
} from '../react'
import { RedactionModelPicker } from '../react/domains/documents'
import { AuthCardShell } from '../react/domains/settings'

afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute('data-theme')
})

function syntheticFile(name = 'statement.pdf') {
  return new File(['synthetic'], name, { type: 'application/pdf' })
}

describe('text entry controls', () => {
  it('renders a labelled textarea with error description', () => {
    const onChange = vi.fn()
    render(
      <Textarea
        label="Review note"
        defaultValue="Check schedule references."
        onChange={onChange}
        error="A note is required."
      />,
    )
    const textarea = screen.getByLabelText('Review note')
    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea.getAttribute('aria-invalid')).toBe('true')
    const describedBy = textarea.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()
    expect(document.getElementById(describedBy!)?.textContent).toBe(
      'A note is required.',
    )
    fireEvent.change(textarea, { target: { value: 'Updated note' } })
    expect(onChange).toHaveBeenCalled()
  })

  it('supports read-only and disabled states without losing labels', () => {
    render(
      <>
        <Textarea label="Read-only note" defaultValue="Fixed" readOnly />
        <Input label="Disabled field" defaultValue="Unavailable" disabled />
      </>,
    )
    const readOnly = screen.getByLabelText('Read-only note')
    expect((readOnly as HTMLTextAreaElement).readOnly).toBe(true)
    const disabled = screen.getByLabelText('Disabled field')
    expect((disabled as HTMLInputElement).disabled).toBe(true)
  })

  it('exposes helper text through aria-describedby and accepts a trailing slot', () => {
    render(
      <Input
        label="Reference"
        helperText="Shown on the matter header."
        trailing={<span aria-hidden="true">#</span>}
      />,
    )
    const input = screen.getByLabelText('Reference')
    const id = input.getAttribute('aria-describedby')
    expect(id).toBeTruthy()
    expect(document.getElementById(id!)?.textContent).toBe(
      'Shown on the matter header.',
    )
    expect(input.className).toContain('has-trailing')
  })

  it('toggles password visibility and reports validation', () => {
    function Harness() {
      const [value, setValue] = useState('synthetic-pass')
      return (
        <PasswordField
          label="Password"
          autoComplete="current-password"
          value={value}
          onChange={setValue}
          error="Password is too short."
        />
      )
    }
    render(<Harness />)
    const field = screen.getByLabelText('Password') as HTMLInputElement
    expect(field.type).toBe('password')
    expect(field.required).toBe(true)
    expect(field.getAttribute('aria-invalid')).toBe('true')
    const toggle = screen.getByRole('button', { name: 'Show password' })
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(toggle)
    expect(field.type).toBe('text')
    const hide = screen.getByRole('button', { name: 'Hide password' })
    expect(hide.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(hide)
    expect(field.type).toBe('password')
    fireEvent.change(field, { target: { value: 'new-value' } })
    expect(field.value).toBe('new-value')
  })
})

describe('select and date controls', () => {
  it('renders select error text and invalid state', () => {
    render(
      <Select
        label="Category"
        value="pending"
        onValueChange={() => {}}
        options={[{ value: 'pending', label: 'Needs review' }]}
        error="Choose a category before saving."
      />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Category' })
    expect(trigger.getAttribute('aria-invalid')).toBe('true')
    const describedBy = trigger.getAttribute('aria-describedby')
    expect(document.getElementById(describedBy!)?.textContent).toBe(
      'Choose a category before saving.',
    )
  })

  it('opens the date picker by keyboard and returns focus on Escape', () => {
    const onChange = vi.fn()
    render(
      <DatePicker
        label="Review deadline"
        value="2026-03-03"
        onChange={onChange}
        helperText="Stored as an ISO date."
      />,
    )
    const input = screen.getByLabelText('Review deadline')
    input.focus()
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    const calendar = screen.getByRole('group', {
      name: 'Review deadline date calendar',
    })
    expect(calendar).toBeTruthy()
    fireEvent.keyDown(calendar, { key: 'Escape' })
    expect(
      screen.queryByRole('group', { name: 'Review deadline date calendar' }),
    ).toBeNull()
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Choose Review deadline date' }),
    )
    fireEvent.change(input, { target: { value: '09/05/1988' } })
    expect(onChange).toHaveBeenLastCalledWith('1988-05-09')
  })

  it('supports tab selection and keyboard focus on tabs', () => {
    render(
      <Tabs defaultValue="existing">
        <TabsList aria-label="Review stage">
          <TabsTrigger value="existing">Existing matter</TabsTrigger>
          <TabsTrigger value="new">New matter</TabsTrigger>
        </TabsList>
        <TabsContent value="existing">Existing content</TabsContent>
        <TabsContent value="new">New content</TabsContent>
      </Tabs>,
    )
    const existing = screen.getByRole('tab', { name: 'Existing matter' })
    const fresh = screen.getByRole('tab', { name: 'New matter' })
    expect(existing.getAttribute('aria-selected')).toBe('true')
    fireEvent.click(fresh)
    expect(fresh.getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText('New content')).toBeTruthy()
  })
})

describe('field wrappers, notices and saved state', () => {
  it('wraps a field with label, hint and error', () => {
    render(
      <>
        <FieldRow
          label="Display name"
          htmlFor="display-name"
          hint="Use your full name."
        >
          <input id="display-name" />
        </FieldRow>
        <FieldRow label="Role" error="Select a role.">
          <select aria-label="Role" />
        </FieldRow>
      </>,
    )
    expect(screen.getByLabelText('Display name')).toBeTruthy()
    expect(screen.getByText('Use your full name.')).toBeTruthy()
    expect(screen.getByText('Select a role.').className).toContain(
      'ob-field__hint--error',
    )
  })

  it('renders read-only fields, headings and saved notices', () => {
    render(
      <>
        <SectionHeading
          id="profile-heading"
          level="h3"
          title="Profile"
          description="Shown on comments."
          actions={<span>Action</span>}
        />
        <dl>
          <ReadOnlyField
            label="Email"
            value="alex@example.test"
            helper="Fixed"
          />
        </dl>
        <SavedNotice message="Saved" show />
        <SavedNotice message="Hidden" show={false} />
      </>,
    )
    const heading = screen.getByRole('heading', { level: 3, name: 'Profile' })
    expect(heading.id).toBe('profile-heading')
    expect(screen.getByText('Shown on comments.')).toBeTruthy()
    expect(screen.getByText('Email').tagName).toBe('DT')
    expect(screen.getByText('alex@example.test').tagName).toBe('DD')
    expect(screen.getByText('Fixed').tagName).toBe('SPAN')
    expect(screen.getByRole('status').textContent).toContain('Saved')
    expect(screen.queryByText('Hidden')).toBeNull()
  })

  it('renders inline error and warning notices with accessible roles', () => {
    render(
      <>
        <ErrorNotice message="Could not save." />
        <WarningNotice message="Check the whole document." />
      </>,
    )
    expect(screen.getByRole('alert').textContent).toContain('Could not save.')
    expect(screen.getByRole('status').textContent).toContain(
      'Check the whole document.',
    )
  })
})

describe('policy controls', () => {
  it('renders lock badges and toggles a policy switch', () => {
    const onCheckedChange = vi.fn()
    render(
      <>
        <LockBadge tone="success">Read-only</LockBadge>
        <PolicySwitch
          label="Read-only mode"
          description="Blocks write tools."
          checked
          onCheckedChange={onCheckedChange}
          onLabel="Read-only"
          offLabel="Writes enabled"
          status={<LockBadge tone="success">Read-only</LockBadge>}
        />
      </>,
    )
    expect(screen.getAllByText('Read-only').length).toBeGreaterThanOrEqual(1)
    const toggle = screen.getByRole('switch', { name: 'Read-only mode' })
    expect(toggle.getAttribute('aria-checked')).toBe('true')
    expect(toggle.textContent).toContain('Read-only')
    fireEvent.click(toggle)
    expect(onCheckedChange).toHaveBeenCalledWith(false)
  })

  it('locks a policy switch and shows the read-only badge', () => {
    const onCheckedChange = vi.fn()
    render(
      <PolicySwitch
        label="Require approval"
        checked={false}
        locked
        onCheckedChange={onCheckedChange}
      />,
    )
    const toggle = screen.getByRole('switch', { name: 'Require approval' })
    expect(toggle.getAttribute('aria-disabled')).toBe('true')
    expect(toggle.getAttribute('data-disabled')).toBe('')
    expect(screen.getByText('Read-only')).toBeTruthy()
    fireEvent.click(toggle)
    expect(onCheckedChange).not.toHaveBeenCalled()
  })
})

describe('upload controls', () => {
  it('accepts dropped files and shows the pending and dragging states', () => {
    const onFiles = vi.fn()
    const file = syntheticFile()
    const { rerender } = render(
      <DropZone onFiles={onFiles}>
        <p>Drop area content</p>
      </DropZone>,
    )
    const zone = screen.getByText('Drop area content').parentElement!
    fireEvent.dragEnter(zone, {
      dataTransfer: { types: ['Files'], files: [] },
    })
    expect(screen.getByText('Drop to upload to this matter')).toBeTruthy()
    fireEvent.dragLeave(zone, { relatedTarget: null })
    expect(screen.queryByText('Drop to upload to this matter')).toBeNull()
    fireEvent.drop(zone, {
      dataTransfer: { types: ['Files'], files: [file] },
    })
    expect(onFiles).toHaveBeenCalledWith([file])
    rerender(
      <DropZone onFiles={onFiles} pending>
        <p>Drop area content</p>
      </DropZone>,
    )
    expect(zone.getAttribute('aria-busy')).toBe('true')
  })

  it('handles file input changes and disables while pending or disabled', () => {
    const onFiles = vi.fn()
    const file = syntheticFile()
    const { rerender } = render(
      <UploadButton onFiles={onFiles} label="Upload document" />,
    )
    const input = screen.getByLabelText('Upload document') as HTMLInputElement
    expect(input.type).toBe('file')
    Object.defineProperty(input, 'files', {
      value: [file],
      configurable: true,
    })
    fireEvent.change(input)
    expect(onFiles).toHaveBeenCalledWith([file])
    rerender(
      <UploadButton
        onFiles={onFiles}
        label="Upload document"
        pending
        activeFile="statement.pdf"
      />,
    )
    expect(screen.getByText('Uploading statement.pdf…')).toBeTruthy()
    expect(
      (screen.getByLabelText('Upload document') as HTMLInputElement).disabled,
    ).toBe(true)
    rerender(
      <UploadButton onFiles={onFiles} label="Upload document" disabled />,
    )
    expect(
      (screen.getByLabelText('Upload document') as HTMLInputElement).disabled,
    ).toBe(true)
  })

  it('renders the new document button with disabled and pending states', () => {
    const onClick = vi.fn()
    const { rerender } = render(<NewDocumentButton onClick={onClick} />)
    fireEvent.click(screen.getByRole('button', { name: 'New document' }))
    expect(onClick).toHaveBeenCalledTimes(1)
    rerender(<NewDocumentButton onClick={onClick} disabled />)
    const button = screen.getByRole('button', {
      name: 'New document',
    }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe('workspace header', () => {
  it('renders labelled workspace and matter selects with empty and pending states', () => {
    const { rerender } = render(
      <WorkspaceHeader
        userLabel="Alex Morgan"
        organisations={[
          { id: 'org-1', name: 'Northgate Chambers LLP' },
          { id: 'org-2', name: 'Alex Morgan', kind: 'personal' },
        ]}
        activeOrganisationId="org-1"
        onSwitchWorkspace={() => {}}
        matters={[{ id: 'm-1', name: 'Foxglove Logistics Ltd' }]}
        activeMatterId="m-1"
        onSelectMatter={() => {}}
      />,
    )
    expect(screen.getByText('Alex Morgan')).toBeTruthy()
    const workspace = screen.getByRole('combobox', { name: 'Workspace' })
    const matter = screen.getByRole('combobox', { name: 'Matter' })
    expect((workspace as HTMLButtonElement).disabled).toBe(false)
    expect((matter as HTMLButtonElement).disabled).toBe(false)
    rerender(
      <WorkspaceHeader
        userLabel="Alex Morgan"
        organisations={[{ id: 'org-1', name: 'Northgate Chambers LLP' }]}
        activeOrganisationId="org-1"
        switchingWorkspace
        onSwitchWorkspace={() => {}}
        matters={[]}
        activeMatterId=""
        onSelectMatter={() => {}}
      />,
    )
    expect(
      (screen.getByRole('combobox', { name: 'Workspace' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true)
    expect(
      (screen.getByRole('combobox', { name: 'Matter' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true)
  })
})

describe('redaction model picker', () => {
  const models = [
    {
      id: 'small',
      label: 'Small model',
      description: 'Fast pass.',
      sizeMb: 19.4,
      fp16SizeMb: 10.2,
      webgpuDtype: 'fp16',
    },
    {
      id: 'large',
      label: 'Large model',
      description: 'Wider context.',
      sizeMb: 34.8,
      fp16SizeMb: 18.6,
      webgpuDtype: 'fp16',
    },
  ]

  it('selects with clicks and arrow keys with roving tabindex', () => {
    function Harness() {
      const [value, setValue] = useState('small')
      return (
        <RedactionModelPicker
          models={models}
          value={value}
          onChange={setValue}
          runtime="webgpu"
        />
      )
    }
    render(<Harness />)
    const group = screen.getByRole('radiogroup', { name: 'Detection model' })
    expect(group).toBeTruthy()
    expect(screen.getByText('On-device WebGPU (FP16)')).toBeTruthy()
    expect(screen.getByText('10.2 MB')).toBeTruthy()
    const small = screen.getByRole('radio', { name: /Small model/ })
    const large = screen.getByRole('radio', { name: /Large model/ })
    expect(small.getAttribute('aria-checked')).toBe('true')
    expect(small.tabIndex).toBe(0)
    expect(large.tabIndex).toBe(-1)
    small.focus()
    fireEvent.keyDown(small, { key: 'ArrowRight' })
    expect(
      screen
        .getByRole('radio', { name: /Large model/ })
        .getAttribute('aria-checked'),
    ).toBe('true')
    expect(document.activeElement).toBe(
      screen.getByRole('radio', { name: /Large model/ }),
    )
    expect(screen.getByText('18.6 MB')).toBeTruthy()
    const active = screen.getByRole('radio', { name: /Large model/ })
    fireEvent.keyDown(active, { key: 'Home' })
    expect(
      screen
        .getByRole('radio', { name: /Small model/ })
        .getAttribute('aria-checked'),
    ).toBe('true')
    fireEvent.click(screen.getByRole('radio', { name: /Large model/ }))
    expect(
      screen
        .getByRole('radio', { name: /Large model/ })
        .getAttribute('aria-checked'),
    ).toBe('true')
  })

  it('shows runtime labels and disabled state', () => {
    const { rerender } = render(
      <RedactionModelPicker
        models={models}
        value="small"
        onChange={() => {}}
        runtime="checking"
      />,
    )
    expect(screen.getByText('Checking on-device runtime…')).toBeTruthy()
    rerender(
      <RedactionModelPicker
        models={models}
        value="small"
        onChange={() => {}}
        runtime="wasm"
        disabled
      />,
    )
    expect(screen.getByText('On-device WASM (INT8)')).toBeTruthy()
    expect(screen.getByText('19.4 MB')).toBeTruthy()
    for (const radio of screen.getAllByRole('radio')) {
      expect((radio as HTMLButtonElement).disabled).toBe(true)
    }
  })
})

describe('auth card shell', () => {
  it('renders the brand, theme toggle, header action and children', () => {
    document.documentElement.setAttribute('data-theme', 'light')
    render(
      <AuthCardShell headerAction={<button type="button">Sign out</button>}>
        <h1>Sign in</h1>
        <p>Synthetic account access.</p>
      </AuthCardShell>,
    )
    expect(screen.getByText('Obiter')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'Switch to dark theme' }),
    ).toBeTruthy()
    const shell = screen.getByText('Obiter').closest('.ob-auth-shell')
    expect(shell).toBeTruthy()
    expect(
      within(shell as HTMLElement).getByText('Synthetic account access.'),
    ).toBeTruthy()
  })
})
