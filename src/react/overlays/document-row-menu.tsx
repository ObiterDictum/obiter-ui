import { useState } from 'react'
import { DotsThree, PencilSimple } from '../icons'
import { Button } from '../primitives/button'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '../primitives/menu'
import { DocumentNameDialog } from './document-name-dialog'

export interface DocumentRowMenuProps {
  documentName: string
  initialName?: string
  extension?: string
  onRename: (name: string) => Promise<void> | void
  onRenamed?: (name: string) => void
}

export function DocumentRowMenu({
  documentName,
  initialName,
  extension,
  onRename,
  onRenamed,
}: DocumentRowMenuProps) {
  const [renaming, setRenaming] = useState(false)
  return (
    <>
      <Menu>
        <MenuTrigger
          render={
            <button
              type="button"
              aria-label={`Actions for ${documentName}`}
              className="ob-document-row-menu__trigger"
            >
              <DotsThree size={16} aria-hidden="true" />
            </button>
          }
        />
        <MenuContent aria-label={`Actions for ${documentName}`}>
          <MenuItem onClick={() => setRenaming(true)}>
            <PencilSimple size={15} aria-hidden="true" />
            Rename…
          </MenuItem>
        </MenuContent>
      </Menu>
      <DocumentNameDialog
        open={renaming}
        onOpenChange={setRenaming}
        title="Rename document"
        description="The new name shows wherever this document appears. Versions and their history are unchanged."
        submitLabel="Rename"
        initialName={initialName ?? documentName}
        extension={extension}
        onSubmit={async (next) => {
          if (next === documentName) return
          await onRename(next)
          onRenamed?.(next)
        }}
      />
    </>
  )
}
