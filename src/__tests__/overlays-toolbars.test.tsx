import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'bun:test'
import {
  AppUpdateNotice,
  BulkDecisionDialog,
  ChangeEmailDialog,
  ConflictCheckDialog,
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
  RemoveMemberDialog,
  RequiredUpdateDialog,
  ReviewBulkBar,
  ReviewDecisionBar,
  SaveToMatterDialog,
  ShareOutput,
  TransferOwnershipDialog,
  WelcomeGuideDialog,
  centimetresFromPx,
  checkDocumentName,
  pictureSizeToolbarPlacement,
  pxFromCentimetres,
} from '../react/overlays'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function isDisabled(element: HTMLElement) {
  return (element as HTMLButtonElement).disabled
}

const members = [
  {
    id: 'u1',
    name: 'Alex Morgan',
    email: 'alex@northgate.example',
    role: 'owner' as const,
  },
  {
    id: 'u2',
    name: 'Priya Shah',
    email: 'priya@northgate.example',
    role: 'member' as const,
  },
  {
    id: 'u3',
    name: 'Daniel Okonjo',
    email: 'daniel@northgate.example',
    role: 'member' as const,
  },
]

const matters = [
  { matterId: 'm1', title: 'Foxglove Logistics Ltd' },
  { matterId: 'm2', title: 'Harrowgate Housing Association' },
]

describe('shared overlay dialogs', () => {
  it('validates and submits document names', async () => {
    expect(checkDocumentName('  brief.docx ', 'docx')).toEqual({
      ok: true,
      name: 'brief',
    })
    expect(checkDocumentName('a/b')).toEqual({
      ok: false,
      error: 'Names cannot contain slashes or control characters.',
    })
    const onSubmit = vi.fn(async () => {})
    const onOpenChange = vi.fn()
    render(
      <DocumentNameDialog
        open
        onOpenChange={onOpenChange}
        title="Rename document"
        description="Choose a new name."
        submitLabel="Rename"
        initialName="witness-statement.docx"
        extension="docx"
        onSubmit={onSubmit}
      />,
    )
    const dialog = screen.getByRole('dialog', { name: 'Rename document' })
    const name = within(dialog).getByLabelText('Name')
    fireEvent.change(name, { target: { value: '../escape' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Rename' }))
    expect(
      within(dialog).getByText(
        'Names cannot contain slashes or control characters.',
      ),
    ).toBeDefined()
    fireEvent.change(name, { target: { value: 'amended-statement' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Rename' }))
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith('amended-statement'),
    )
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('creates a new document with the docx suffix', async () => {
    const onCreate = vi.fn(async () => {})
    render(
      <NewDocumentDialog open onOpenChange={() => {}} onCreate={onCreate} />,
    )
    const dialog = screen.getByRole('dialog', { name: 'New document' })
    expect(within(dialog).getByText('.docx')).toBeDefined()
    fireEvent.change(within(dialog).getByLabelText('Name'), {
      target: { value: 'Attendance note' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Create' }))
    await waitFor(() =>
      expect(onCreate).toHaveBeenCalledWith('Attendance note'),
    )
  })

  it('submits feedback and reports sent state', async () => {
    const onSubmit = vi.fn(async () => {})
    const onClose = vi.fn()
    render(<FeedbackDialog onClose={onClose} onSubmit={onSubmit} />)
    const dialog = screen.getByRole('dialog', { name: 'Send feedback' })
    fireEvent.change(within(dialog).getByLabelText('Message'), {
      target: { value: 'The export button could be clearer.' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalled())
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'problem',
        message: 'The export button could be clearer.',
        includePage: true,
      }),
    )
    expect(within(dialog).getByRole('status').textContent).toContain('Thanks')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalled()
  })

  it('confirms document deletion and shows failures in place', async () => {
    const onClose = vi.fn()
    const onDeleted = vi.fn()
    const onDelete = vi.fn(async () => {
      throw new Error('The document is locked.')
    })
    render(
      <DeleteDocumentDialog
        documentName="witness-statement.docx"
        onClose={onClose}
        onDelete={onDelete}
        onDeleted={onDeleted}
      />,
    )
    const dialog = screen.getByRole('dialog', { name: 'Delete document' })
    expect(within(dialog).getByText(/witness-statement\.docx/)).toBeDefined()
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Delete document' }),
    )
    expect(await within(dialog).findByRole('alert')).toBeDefined()
    expect(onDeleted).not.toHaveBeenCalled()
    cleanup()
    const resolved = vi.fn(async () => {})
    const close = vi.fn()
    const deleted = vi.fn()
    render(
      <DeleteDocumentDialog
        onClose={close}
        onDelete={resolved}
        onDeleted={deleted}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Delete document' }))
    await waitFor(() => expect(deleted).toHaveBeenCalled())
    expect(close).toHaveBeenCalled()
  })

  it('guards a required update and closes a waiting update', () => {
    const onUpdate = vi.fn()
    const onClose = vi.fn()
    render(
      <RequiredUpdateDialog
        required
        saving={false}
        saveFailed={false}
        onUpdate={onUpdate}
        onClose={onClose}
      />,
    )
    const dialog = screen.getByRole('dialog', { name: 'Update required' })
    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Update now' }))
    expect(onUpdate).toHaveBeenCalled()
    cleanup()
    render(
      <RequiredUpdateDialog
        required={false}
        saving={false}
        saveFailed
        onUpdate={() => {}}
        onClose={onClose}
      />,
    )
    expect(screen.getByRole('alert').textContent).toContain('saved')
  })

  it('renders update notice labels by platform and state', () => {
    const onUpdate = vi.fn()
    const { rerender } = render(
      <AppUpdateNotice ready={false} platform="web" onUpdate={onUpdate} />,
    )
    expect(screen.queryByRole('button')).toBeNull()
    rerender(<AppUpdateNotice ready platform="web" onUpdate={onUpdate} />)
    expect(
      screen.getByRole('button', { name: /Update available/ }),
    ).toBeDefined()
    rerender(<AppUpdateNotice ready platform="desktop" onUpdate={onUpdate} />)
    expect(screen.getByRole('button', { name: /Update ready/ })).toBeDefined()
    rerender(
      <AppUpdateNotice ready platform="web" saving onUpdate={onUpdate} />,
    )
    expect(
      screen.getByRole('button', { name: /Update available/ }).textContent,
    ).toContain('Saving')
    rerender(
      <AppUpdateNotice
        ready
        platform="web"
        required
        onUpdate={onUpdate}
        onClose={() => {}}
      />,
    )
    expect(
      screen.getByRole('dialog', { name: 'Update required' }),
    ).toBeDefined()
  })

  it('steps through the welcome guide with keyboard and buttons', () => {
    const onOpenChange = vi.fn()
    const onMarkSeen = vi.fn()
    const onFinish = vi.fn()
    render(
      <WelcomeGuideDialog
        open
        onOpenChange={onOpenChange}
        onMarkSeen={onMarkSeen}
        onFinish={onFinish}
        steps={[
          { id: 'one', title: 'First step', body: <p>First body</p> },
          { id: 'two', title: 'Second step', body: <p>Second body</p> },
        ]}
      />,
    )
    expect(screen.getByRole('heading', { name: 'First step' })).toBeDefined()
    const next = screen.getByRole('button', { name: 'Next' })
    fireEvent.click(next)
    expect(screen.getByRole('heading', { name: 'Second step' })).toBeDefined()
    fireEvent.keyDown(screen.getByRole('button', { name: 'Get started' }), {
      key: 'ArrowLeft',
    })
    expect(screen.getByRole('heading', { name: 'First step' })).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Step 2: Second step' }))
    fireEvent.click(screen.getByRole('button', { name: 'Get started' }))
    expect(onFinish).toHaveBeenCalled()
    expect(onMarkSeen).toHaveBeenCalled()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('handles email changes and delete-account confirmation', async () => {
    const onClose = vi.fn()
    const onSubmit = vi.fn(async () => {})
    render(<ChangeEmailDialog onClose={onClose} onSubmit={onSubmit} />)
    const emailDialog = screen.getByRole('dialog', {
      name: 'Change sign-in email',
    })
    fireEvent.change(within(emailDialog).getByLabelText('New email'), {
      target: { value: 'alex.new@northgate.example' },
    })
    fireEvent.change(within(emailDialog).getByLabelText('Current password'), {
      target: { value: 'synthetic-password' },
    })
    fireEvent.click(
      within(emailDialog).getByRole('button', { name: 'Send confirmation' }),
    )
    await waitFor(() =>
      expect(
        within(emailDialog).getByText(/Check alex\.new@northgate\.example/),
      ).toBeDefined(),
    )
    cleanup()
    const onDelete = vi.fn(async () => ({ ok: true }))
    const onDeleted = vi.fn()
    const close = vi.fn()
    render(
      <DeleteAccountDialog
        email="alex@northgate.example"
        onClose={close}
        onDelete={onDelete}
        onDeleted={onDeleted}
      />,
    )
    const deleteDialog = screen.getByRole('dialog', { name: 'Delete account' })
    fireEvent.change(within(deleteDialog).getByLabelText('Password'), {
      target: { value: 'synthetic-password' },
    })
    fireEvent.change(
      within(deleteDialog).getByLabelText(
        'Type alex@northgate.example to confirm',
      ),
      { target: { value: 'alex@northgate.example' } },
    )
    expect(
      isDisabled(
        within(deleteDialog).getByRole('button', { name: 'Delete account' }),
      ),
    ).toBe(false)
    fireEvent.click(
      within(deleteDialog).getByRole('button', { name: 'Delete account' }),
    )
    await waitFor(() =>
      expect(onDelete).toHaveBeenCalledWith('synthetic-password'),
    )
    expect(onDeleted).toHaveBeenCalled()
    expect(close).toHaveBeenCalled()
  })

  it('runs conflict checks and renders matches', async () => {
    const onCheck = vi.fn(async (input: { query: string }) => ({
      query: input.query,
      totalMatches: 1,
      checkedAt: '2026-12-20T11:20:00Z',
      matches: [
        {
          matterId: 'm1',
          matterName: 'Foxglove Logistics Ltd',
          clientReference: 'FG-1042',
          status: 'active' as const,
          matchedFields: ['matter_name' as const],
          matchedSnippet: 'Matter title matched.',
          createdAt: '2026-12-18T10:15:00Z',
        },
      ],
    }))
    render(<ConflictCheckDialog onCheck={onCheck} onOpenMatter={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Conflict check' }))
    const dialog = screen.getByRole('dialog', {
      name: 'Organisation conflict check',
    })
    fireEvent.change(
      within(dialog).getByLabelText('Conflict check search query'),
      { target: { value: 'Foxglove' } },
    )
    fireEvent.click(within(dialog).getByRole('button', { name: 'Run check' }))
    expect(
      await within(dialog).findByText(/1 potential conflict/),
    ).toBeDefined()
    expect(within(dialog).getByText('Foxglove Logistics Ltd')).toBeDefined()
    fireEvent.keyDown(dialog, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('validates and creates a matter', async () => {
    const onCreate = vi.fn(async () => {})
    const onCreated = vi.fn()
    render(<CreateMatterDialog onCreate={onCreate} onCreated={onCreated} />)
    fireEvent.click(screen.getByRole('button', { name: 'Create matter' }))
    const dialog = screen.getByRole('dialog', { name: 'Create a matter' })
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Create matter' }),
    )
    expect(within(dialog).getByRole('alert').textContent).toContain(
      'Matter name and primary jurisdiction are required.',
    )
    fireEvent.change(within(dialog).getByLabelText('Matter name'), {
      target: { value: 'Synthetic Matter' },
    })
    fireEvent.change(within(dialog).getByLabelText('Primary jurisdiction'), {
      target: { value: 'England & Wales' },
    })
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Create matter' }),
    )
    await waitFor(() =>
      expect(onCreate).toHaveBeenCalledWith({
        name: 'Synthetic Matter',
        clientReference: undefined,
        primaryJurisdiction: 'England & Wales',
      }),
    )
    expect(onCreated).toHaveBeenCalled()
  })

  it('handles leave, remove-member and ownership dialogs', async () => {
    const onLeave = vi.fn(async () => {})
    const close = vi.fn()
    render(
      <LeaveOrganisationDialog
        organisationName="Northgate Chambers LLP"
        matters={matters}
        members={members}
        selfId="u1"
        onClose={close}
        onLeave={onLeave}
      />,
    )
    expect(
      screen.getByRole('dialog', { name: 'Leave organisation' }),
    ).toBeDefined()
    expect(
      isDisabled(screen.getByRole('button', { name: 'Leave organisation' })),
    ).toBe(true)
    cleanup()
    const onRemove = vi.fn(async () => {})
    const removeClose = vi.fn()
    render(
      <RemoveMemberDialog
        member={{ id: 'u2', name: 'Priya Shah' }}
        members={members}
        selfId="u1"
        matters={matters.slice(0, 1)}
        onClose={removeClose}
        onRemove={onRemove}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Remove member' }))
    await waitFor(() =>
      expect(onRemove).toHaveBeenCalledWith({
        userId: 'u2',
        transfers: [{ matterId: 'm1', newOwnerUserId: 'u1' }],
      }),
    )
    expect(removeClose).toHaveBeenCalled()
    cleanup()
    const onTransfer = vi.fn(async () => {})
    render(
      <TransferOwnershipDialog
        organisationName="Northgate Chambers LLP"
        members={members}
        selfId="u1"
        onClose={() => {}}
        onTransfer={onTransfer}
      />,
    )
    expect(
      isDisabled(screen.getByRole('button', { name: 'Transfer ownership' })),
    ).toBe(true)
    fireEvent.change(
      screen.getByLabelText('Type Northgate Chambers LLP to confirm'),
      { target: { value: 'Northgate Chambers LLP' } },
    )
    expect(
      isDisabled(screen.getByRole('button', { name: 'Transfer ownership' })),
    ).toBe(true)
  })

  it('confirms bulk decisions and discard flows', async () => {
    const onCancel = vi.fn()
    const onConfirm = vi.fn()
    render(
      <BulkDecisionDialog
        open
        accepting={false}
        count={2}
        versionNumber={3}
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    )
    expect(
      screen.getByRole('heading', { name: 'Reject all changes?' }),
    ).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Reject all' }))
    expect(onConfirm).toHaveBeenCalled()
    cleanup()
    const discard = vi.fn(async () => {})
    render(
      <DiscardWorkDialog
        triggerLabel="Discard work"
        title="Discard changes?"
        body="Unsaved edits will be lost."
        confirmLabel="Discard"
        onConfirm={discard}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Discard work' }))
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(discard).toHaveBeenCalled())
  })

  it('reviews parked drafts and applies or copies them', async () => {
    const onCopyAll = vi.fn(async () => {})
    const onApply = vi.fn(async () => ({ applied: 1 }))
    render(
      <ParkedDraftsDialog
        items={[
          {
            draftId: 'd1',
            updatedAt: '2026-12-19T16:05:00Z',
            appliableCount: 1,
            edits: [
              {
                key: 'e1',
                kind: 'text',
                paragraphLabel: 'Clause 4.2',
                oldText: 'old words',
                newText: 'new words',
              },
            ],
          },
        ]}
        onCopyAll={onCopyAll}
        onApply={onApply}
      />,
    )
    fireEvent.click(
      screen.getByRole('button', { name: 'Review unsaved changes' }),
    )
    const dialog = screen.getByRole('dialog', {
      name: 'Unsaved changes from an earlier version',
    })
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Copy all to clipboard' }),
    )
    await waitFor(() => expect(onCopyAll).toHaveBeenCalledWith('d1'))
    expect(within(dialog).getByRole('button', { name: 'Copied' })).toBeDefined()
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Apply to current version' }),
    )
    await waitFor(() => expect(onApply).toHaveBeenCalledWith('d1'))
    expect(within(dialog).getByRole('status').textContent).toContain(
      '1 change(s)',
    )
  })

  it('gates finalisation and submits the chosen output mode', async () => {
    const onFinalize = vi.fn(async () => {})
    render(
      <FinalizeDialog
        sourceFilename="synthetic.docx"
        totalSpans={10}
        counts={{ accepted: 6, rejected: 4, pseudonymised: 0, undecided: 0 }}
        detectionMode="model+supplement"
        open
        onOpenChange={() => {}}
        onFinalize={onFinalize}
      />,
    )
    const dialog = screen.getByRole('dialog', {
      name: 'Finalise this redaction?',
    })
    const finalise = within(dialog).getByRole('button', {
      name: 'Finalise redacted PDF',
    })
    expect(isDisabled(finalise)).toBe(true)
    fireEvent.click(
      within(dialog).getByRole('checkbox', {
        name: /I have reviewed every page/,
      }),
    )
    expect(isDisabled(finalise)).toBe(false)
    fireEvent.click(
      within(dialog).getByRole('radio', { name: /Pseudonymised Word/ }),
    )
    const pseudonymised = within(dialog).getByRole('button', {
      name: 'Finalise pseudonymised copy',
    })
    fireEvent.click(pseudonymised)
    await waitFor(() =>
      expect(onFinalize).toHaveBeenCalledWith({ outputMode: 'pseudonymised' }),
    )
  })

  it('shows warnings for undecided spans and limited detection', () => {
    render(
      <FinalizeDialog
        sourceFilename="synthetic.docx"
        totalSpans={10}
        counts={{ accepted: 6, rejected: 3, pseudonymised: 0, undecided: 1 }}
        firstUndecidedSpanId="span-1"
        detectionMode="heuristics+supplement"
        open
        onOpenChange={() => {}}
        onFinalize={async () => {}}
        onShowSpan={() => {}}
      />,
    )
    expect(
      screen.getByText(/1 detected span has no decision yet/),
    ).toBeDefined()
    expect(screen.getByText('Model detection did not run')).toBeDefined()
    expect(screen.getByText('Show them')).toBeDefined()
  })

  it('saves a copy to a matter and reports loading states', () => {
    const onSave = vi.fn(async () => ({
      documentId: 'doc-1',
      versionNumber: 1,
    }))
    render(
      <SaveToMatterDialog
        matters={matters.map((matter) => ({
          id: matter.matterId,
          name: matter.title,
        }))}
        onSave={onSave}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Save to matter' }))
    const dialog = screen.getByRole('dialog', {
      name: 'Save this copy to a matter',
    })
    expect(
      within(dialog).getByRole('combobox', { name: 'Matter' }),
    ).toBeDefined()
    expect(
      isDisabled(
        within(dialog).getByRole('button', { name: 'Save to matter' }),
      ),
    ).toBe(true)
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    cleanup()
    render(
      <SaveToMatterDialog
        matters={[]}
        loading
        onSave={async () => ({ documentId: 'doc-1', versionNumber: 1 })}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Save to matter' }))
    expect(screen.getByText('Loading matters…')).toBeDefined()
  })
})

describe('menus and toolbars', () => {
  it('renames a document from its row menu', async () => {
    const onRename = vi.fn(async () => {})
    const onRenamed = vi.fn()
    render(
      <DocumentRowMenu
        documentName="witness-statement.docx"
        initialName="witness-statement"
        extension="docx"
        onRename={onRename}
        onRenamed={onRenamed}
      />,
    )
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Actions for witness-statement.docx',
      }),
    )
    const menu = await screen.findByRole('menu', {
      name: 'Actions for witness-statement.docx',
    })
    fireEvent.click(within(menu).getByRole('menuitem', { name: /Rename/ }))
    const dialog = await screen.findByRole('dialog', {
      name: 'Rename document',
    })
    fireEvent.change(within(dialog).getByLabelText('Name'), {
      target: { value: 'amended-statement' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Rename' }))
    await waitFor(() =>
      expect(onRename).toHaveBeenCalledWith('amended-statement'),
    )
    expect(onRenamed).toHaveBeenCalledWith('amended-statement')
  })

  it('drives PDF zoom, find options and export actions', () => {
    const onZoom = vi.fn()
    const onQuery = vi.fn()
    const onToggle = vi.fn()
    const onExport = vi.fn()
    const onDownload = vi.fn()
    render(
      <PdfWorkspaceToolbar
        zoom={100}
        onZoom={onZoom}
        find={{
          query: 'indemnity',
          matchLabel: '2 of 7',
          options: { matchCase: false, wholeWord: false },
          onQuery,
          onToggleOption: onToggle,
          onNext: () => {},
          onPrevious: () => {},
        }}
        onExportText={onExport}
        onDownload={onDownload}
      />,
    )
    const toolbar = screen.getByRole('toolbar', { name: 'Document tools' })
    within(toolbar).getByRole('button', { name: 'Zoom in' }).click()
    expect(onZoom).toHaveBeenCalledWith(110)
    fireEvent.change(within(toolbar).getByLabelText('Find in document'), {
      target: { value: 'notice' },
    })
    expect(onQuery).toHaveBeenCalledWith('notice')
    fireEvent.click(within(toolbar).getByRole('button', { name: 'Match case' }))
    expect(onToggle).toHaveBeenCalledWith('matchCase')
    fireEvent.click(within(toolbar).getByRole('button', { name: 'Export' }))
    expect(onExport).toHaveBeenCalled()
    fireEvent.click(within(toolbar).getByRole('button', { name: 'Download' }))
    expect(onDownload).toHaveBeenCalled()
  })

  it('inserts or cancels a pending citation', () => {
    const onInsert = vi.fn()
    const onCancel = vi.fn()
    const { rerender } = render(
      <PendingCitationBar
        citation="[2026] EWHC 1 (Synthetic)"
        canInsert
        onInsert={onInsert}
        onCancel={onCancel}
      />,
    )
    fireEvent.submit(screen.getByRole('form', { name: 'Pending citation' }))
    expect(onInsert).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalled()
    rerender(
      <PendingCitationBar
        citation="[2026] EWHC 1 (Synthetic)"
        canInsert={false}
        onInsert={onInsert}
        onCancel={onCancel}
      />,
    )
    expect(isDisabled(screen.getByRole('button', { name: 'Insert' }))).toBe(
      true,
    )
  })

  it('positions and edits picture size', () => {
    expect(centimetresFromPx(pxFromCentimetres(12.5))).toBeCloseTo(12.5, 5)
    expect(
      pictureSizeToolbarPlacement({
        picture: { left: 100, top: 120, right: 300, bottom: 240 },
        panel: { width: 220, height: 80 },
        viewport: { width: 1000, height: 700 },
        page: { left: 40, top: 40, right: 760, bottom: 680 },
      }),
    ).toEqual({ left: 100, top: 248 })
    const onResize = vi.fn()
    const onLockRatio = vi.fn()
    const onReset = vi.fn()
    render(
      <div data-document-sheet>
        <figure
          data-picture-run-id="pic-1"
          style={{ width: '360px', height: '240px' }}
        />
        <PictureSizeToolbar
          control={{
            runId: 'pic-1',
            columnWidthPx: 600,
            lockRatio: true,
            resized: true,
            onResize,
            onLockRatio,
            onReset,
          }}
        />
      </div>,
    )
    expect(screen.getByRole('group', { name: 'Picture size' })).toBeDefined()
    fireEvent.click(screen.getByLabelText('Lock aspect ratio'))
    expect(onLockRatio).toHaveBeenCalledWith(false)
    fireEvent.click(
      screen.getByRole('button', { name: 'Reset to original size' }),
    )
    expect(onReset).toHaveBeenCalled()
    const width = screen.getByLabelText('Picture width in centimetres')
    fireEvent.change(width, { target: { value: '10' } })
    fireEvent.blur(width)
    expect(onResize).toHaveBeenCalled()
    const next = onResize.mock.calls[0]?.[0] as { widthPx: number }
    expect(next.widthPx).toBeCloseTo(pxFromCentimetres(10), 0)
  })
})

describe('review, redaction and selection bars', () => {
  it('renders contextual span and area variants', () => {
    const onConfirm = vi.fn()
    const onKeep = vi.fn()
    const onApplyAll = vi.fn()
    render(
      <ContextualBar
        selection={{
          kind: 'span',
          id: 's1',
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
        }}
        canUndo
        onConfirm={onConfirm}
        onKeep={onKeep}
        onApplyAll={onApplyAll}
        onUndo={() => {}}
      />,
    )
    expect(
      screen.getByRole('region', { name: 'Selected redaction item' }),
    ).toBeDefined()
    expect(screen.getByText(/Suggested redaction/)).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: /Redact/ }))
    expect(onConfirm).toHaveBeenCalledWith('s1')
    fireEvent.click(screen.getByRole('button', { name: /Keep visible/ }))
    expect(onKeep).toHaveBeenCalledWith('s1')
    fireEvent.click(
      screen.getByRole('button', { name: 'Apply to all 3 matches' }),
    )
    expect(onApplyAll).toHaveBeenCalledWith('s1', 'confirm')
    cleanup()
    const onRemoveArea = vi.fn()
    render(
      <ContextualBar
        selection={{ kind: 'area', id: 'a1', pageIndex: 1, pageCount: 3 }}
        onConfirm={() => {}}
        onKeep={() => {}}
        onRemoveArea={onRemoveArea}
      />,
    )
    expect(
      screen.getByRole('region', { name: 'Selected covered area' }),
    ).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Remove area' }))
    expect(onRemoveArea).toHaveBeenCalledWith('a1')
    cleanup()
    render(
      <ContextualBar
        label="Selected overlay redaction item"
        areaLabel="Selected overlay covered area"
        selection={{ kind: 'area', id: 'a2', pageIndex: 0, pageCount: 1 }}
        onConfirm={() => {}}
        onKeep={() => {}}
      />,
    )
    expect(
      screen.getByRole('region', { name: 'Selected overlay covered area' }),
    ).toBeDefined()
  })

  it('decides spans with buttons, menu and keyboard shortcuts', async () => {
    const onDecide = vi.fn()
    const onApplyToAll = vi.fn()
    render(
      <DecisionBar
        span={{
          id: 'span-1',
          text: 'Alexandrina Montgomery-Fitzgerald',
          category: 'person_name',
          source: 'model',
          confidence: 'medium',
          page: 2,
          pageCount: 3,
        }}
        position={2}
        total={14}
        decisions={{
          'span-1': {
            decision: 'accept',
            decidedByName: 'Alex Morgan',
            decidedAt: '2026-12-20T12:10:00Z',
          },
        }}
        occurrences={3}
        pending={false}
        error={null}
        canPrevious
        canNext
        onPrevious={() => {}}
        onNext={() => {}}
        onDecide={onDecide}
        onApplyToAll={onApplyToAll}
      />,
    )
    expect(
      screen.getByRole('region', { name: 'Decide the selected span' }),
    ).toBeDefined()
    expect(screen.getByText('Redacted')).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: /Keep visible/ }))
    expect(onDecide).toHaveBeenCalledWith('reject')
    fireEvent.click(screen.getByRole('button', { name: /^Redact/ }))
    expect(onDecide).toHaveBeenCalledWith('accept')
    fireEvent.click(
      screen.getByRole('button', { name: 'Apply to all 3 occurrences' }),
    )
    expect(onApplyToAll).toHaveBeenCalledWith('accept')
    fireEvent.click(
      screen.getByRole('button', { name: 'More decisions for this span' }),
    )
    const menu = await screen.findByRole('menu')
    fireEvent.click(
      within(menu).getByRole('menuitem', { name: /Pseudonymise/ }),
    )
    expect(onDecide).toHaveBeenCalledWith('pseudonymise')
    fireEvent.keyDown(document.body, { key: 'r' })
    expect(onDecide).toHaveBeenCalledWith('reject')
  })

  it('renders review decision and bulk bars', () => {
    const onAccept = vi.fn()
    const onReject = vi.fn()
    const onPrevious = vi.fn()
    const onNext = vi.fn()
    render(
      <ReviewDecisionBar
        item={{
          kindLabel: 'Replacement',
          lead: {
            author: 'Priya Shah',
            text: 'Old words → new words',
            reviewerSlot: 2,
          },
        }}
        location="Clause 4.2"
        position={2}
        total={5}
        reason={null}
        pending={false}
        canPrevious
        canNext
        onPrevious={onPrevious}
        onNext={onNext}
        onAccept={onAccept}
        onReject={onReject}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: /Next/ }))
    expect(onNext).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: /Accept/ }))
    expect(onAccept).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: /Reject/ }))
    expect(onReject).toHaveBeenCalled()
    cleanup()
    const bulkAccept = vi.fn()
    const bulkReject = vi.fn()
    const clear = vi.fn()
    render(
      <ReviewBulkBar
        count={3}
        versionNumber={4}
        reason={null}
        onAccept={bulkAccept}
        onReject={bulkReject}
        onClear={clear}
      />,
    )
    expect(screen.getByText('3 changes selected')).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }))
    expect(clear).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Reject 3 changes' }))
    expect(screen.getByRole('alert').textContent).toContain(
      'This saves version 5',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Reject 3 changes' }))
    expect(bulkReject).toHaveBeenCalled()
    cleanup()
    render(
      <ReviewBulkBar
        count={2}
        onAccept={bulkAccept}
        onReject={bulkReject}
        onClear={clear}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Accept 2 changes' }))
    expect(bulkAccept).toHaveBeenCalled()
  })

  it('operates the inline selection toolbar and log form', async () => {
    const onAskAgent = vi.fn()
    const onCheckPlaybook = vi.fn()
    const onLogDate = vi.fn(async () => {})
    const onCopyCitation = vi.fn()
    const onDismiss = vi.fn()
    render(
      <HighlightBubble
        inline
        documentName="Synthetic supply agreement.docx"
        showPlaybook
        selection={{
          text: 'the Supplier shall indemnify the Client against all losses',
        }}
        onAskAgent={onAskAgent}
        onCheckPlaybook={onCheckPlaybook}
        onLogDate={onLogDate}
        onCopyCitation={onCopyCitation}
        onDismiss={onDismiss}
      />,
    )
    const toolbar = screen.getByRole('toolbar', { name: 'Selection actions' })
    fireEvent.click(
      within(toolbar).getByRole('button', { name: 'Copy citation' }),
    )
    expect(onCopyCitation).toHaveBeenCalledWith(
      '"the Supplier shall indemnify the Client against all losses" — Synthetic supply agreement.docx',
    )
    expect(
      within(toolbar).getByRole('button', { name: 'Copied' }),
    ).toBeDefined()
    fireEvent.click(within(toolbar).getByRole('button', { name: 'Log date' }))
    fireEvent.change(screen.getByLabelText('Event title'), {
      target: { value: 'Indemnity signed' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save event' }))
    await waitFor(() => expect(onLogDate).toHaveBeenCalled())
    expect(onLogDate).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Indemnity signed',
        documentName: 'Synthetic supply agreement.docx',
      }),
    )
    fireEvent.click(within(toolbar).getByRole('button', { name: 'Ask Agent' }))
    expect(onAskAgent).toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onDismiss).toHaveBeenCalled()
  })
})

describe('organisation and matter controls', () => {
  it('erects and lifts ethical walls in the controls dialog', async () => {
    const onCreateWall = vi.fn(async () => {})
    const onLiftWall = vi.fn(async () => {})
    render(
      <MatterEthicalWallsControls
        matterName="Foxglove Logistics Ltd"
        currentUserId="u1"
        canLift
        members={members}
        walls={[
          {
            id: 'w1',
            blockedUserId: 'u3',
            blockedUserName: 'Daniel Okonjo',
            blockedUserEmail: 'daniel@northgate.example',
            reason: 'Conflict screen.',
            createdAt: '2026-12-17T10:15:00Z',
          },
        ]}
        onCreateWall={onCreateWall}
        onLiftWall={onLiftWall}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Ethical walls' }))
    const dialog = screen.getByRole('dialog', { name: 'Ethical walls' })
    expect(within(dialog).getByText('Daniel Okonjo')).toBeDefined()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lift wall' }))
    fireEvent.change(
      within(dialog).getByLabelText('Reason for lifting ethical wall'),
      { target: { value: 'Screen no longer needed.' } },
    )
    fireEvent.click(
      within(dialog).getByRole('button', { name: 'Confirm lift' }),
    )
    await waitFor(() =>
      expect(onLiftWall).toHaveBeenCalledWith({
        wallId: 'w1',
        reason: 'Screen no longer needed.',
      }),
    )
    expect(
      isDisabled(
        within(dialog).getByRole('button', { name: 'Erect ethical wall' }),
      ),
    ).toBe(true)
  })

  it('manages matter shares and transfer controls', async () => {
    const onRevokeShare = vi.fn(async () => {})
    const onGrant = vi.fn(async () => {})
    render(
      <MatterShareControls
        matterName="Foxglove Logistics Ltd"
        owner={{
          id: 'u1',
          name: 'Alex Morgan',
          email: 'alex@northgate.example',
          isOwner: true,
        }}
        ownerIsYou
        shares={[
          {
            id: 's1',
            granteeUserId: 'u2',
            name: 'Priya Shah',
            email: 'priya@northgate.example',
            accessLevel: 'view',
          },
        ]}
        addable={[members[2]!]}
        onGrant={onGrant}
        onUpdateShare={async () => {}}
        onRevokeShare={onRevokeShare}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Share' }))
    const dialog = screen.getByRole('dialog', { name: 'Share this matter' })
    expect(within(dialog).getByText('Access: 2 named people')).toBeDefined()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Remove' }))
    await waitFor(() => expect(onRevokeShare).toHaveBeenCalledWith('s1'))
    expect(
      isDisabled(within(dialog).getByRole('button', { name: 'Add' })),
    ).toBe(true)
    cleanup()
    render(
      <MatterTransferControls
        matterName="Foxglove Logistics Ltd"
        canTransfer={false}
        members={members}
        onTransfer={async () => {}}
      />,
    )
    expect(screen.queryByRole('button')).toBeNull()
    cleanup()
    render(
      <MatterTransferControls
        matterName="Foxglove Logistics Ltd"
        canTransfer
        members={members}
        excludedUserId="u1"
        onTransfer={async () => {}}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Transfer ownership' }))
    const transferDialog = screen.getByRole('dialog', {
      name: 'Transfer ownership',
    })
    expect(
      isDisabled(
        within(transferDialog).getByRole('button', {
          name: 'Confirm transfer',
        }),
      ),
    ).toBe(true)
    fireEvent.click(
      within(transferDialog).getByRole('button', { name: 'Cancel' }),
    )
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('renders share output only when supported', async () => {
    const { rerender } = render(
      <ShareOutput filename="a.pdf" ready supported={false} />,
    )
    expect(screen.queryByRole('button')).toBeNull()
    const onShare = vi.fn(async () => {})
    rerender(
      <ShareOutput
        filename="synthetic-redacted-copy.pdf"
        ready
        supported
        onShare={onShare}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Share' }))
    await waitFor(() => expect(onShare).toHaveBeenCalled())
    expect(screen.getByRole('status').textContent).toBe('Copy shared.')
  })
})

describe('controlled dialog harness', () => {
  it('closes a document dialog through its close button', () => {
    function Harness() {
      const [open, setOpen] = useState(true)
      return (
        <DocumentNameDialog
          open={open}
          onOpenChange={setOpen}
          title="Rename"
          description="Rename the document."
          submitLabel="Save"
          initialName="draft"
          onSubmit={() => {}}
        />
      )
    }
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
