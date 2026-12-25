import { useState } from 'react'
import { Button, buttonClassName } from '../../primitives/button'
import { Menu, MenuContent, MenuItem, MenuTrigger } from '../../primitives/menu'
import { formatSourceCitation } from './search-helpers'
import type { CitationTarget, MatterOption, SaveableSource } from './types'

export type LoadState = 'ready' | 'loading' | 'error'

export interface SourceActionsProps {
  source: SaveableSource
  matters?: readonly MatterOption[]
  mattersState?: LoadState
  targets?: readonly CitationTarget[]
  targetsState?: LoadState
  onSaveToMatter?: (matterId: string) => void
  onCiteInDocument?: (target: CitationTarget) => void
  onCopyCitation?: (citation: string) => void | Promise<void>
  savePending?: boolean
  targetsPending?: boolean
}

export function sourceCitation(source: SaveableSource) {
  return formatSourceCitation(source)
}

export function citationTargetRefusal(target: CitationTarget) {
  if (target.refusal !== undefined) return target.refusal
  if (!target.canEdit) return 'You have view-only access to this matter'
  const file = target.filename.toLowerCase()
  if (target.fileType === 'docx' || file.endsWith('.docx')) return null
  if (target.fileType === 'pdf' || file.endsWith('.pdf')) {
    return 'PDF documents open read-only'
  }
  if (target.fileType === 'txt' || file.endsWith('.txt')) {
    return 'Text documents open read-only'
  }
  return 'This document cannot be edited'
}

export function SourceActions({
  source,
  matters = [],
  mattersState = 'ready',
  targets = [],
  targetsState = 'ready',
  onSaveToMatter,
  onCiteInDocument,
  onCopyCitation,
  savePending = false,
  targetsPending = false,
}: SourceActionsProps) {
  const [status, setStatus] = useState<string | null>(null)
  const citation = sourceCitation(source)

  async function copyCitation() {
    try {
      if (onCopyCitation) await onCopyCitation(citation)
      else await navigator.clipboard.writeText(citation)
      setStatus('Citation copied')
    } catch {
      setStatus('The citation could not be copied')
    }
  }

  return (
    <div className="ob-research-source-actions">
      <Menu>
        <MenuTrigger
          render={
            <button
              type="button"
              className={buttonClassName({
                variant: 'secondary',
                size: 'md',
                loading: mattersState === 'loading' || savePending,
              })}
              disabled={mattersState === 'loading' || savePending}
            />
          }
        >
          Save to matter
        </MenuTrigger>
        <MenuContent aria-label="Save to matter">
          {mattersState === 'error' ? (
            <MenuItem disabled>Your matters could not be loaded</MenuItem>
          ) : mattersState === 'loading' ? (
            <MenuItem disabled>Loading matters…</MenuItem>
          ) : matters.length === 0 ? (
            <MenuItem disabled>No matters yet — create one first</MenuItem>
          ) : (
            matters.map((matter) => (
              <MenuItem
                key={matter.id}
                onClick={() => onSaveToMatter?.(matter.id)}
              >
                {matter.name}
                {matter.clientReference ? (
                  <span className="ob-research-source-actions__meta">
                    {matter.clientReference}
                  </span>
                ) : null}
              </MenuItem>
            ))
          )}
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger
          render={
            <button
              type="button"
              className={buttonClassName({
                variant: 'secondary',
                size: 'md',
                loading: targetsState === 'loading' || targetsPending,
              })}
              disabled={targetsState === 'loading' || targetsPending}
            />
          }
        >
          Cite in document
        </MenuTrigger>
        <MenuContent aria-label="Cite in document">
          {targetsState === 'error' ? (
            <MenuItem disabled>Your documents could not be loaded</MenuItem>
          ) : targetsState === 'loading' ? (
            <MenuItem disabled>Loading documents…</MenuItem>
          ) : targets.length === 0 ? (
            <MenuItem disabled>
              No documents opened yet — open a Word document first
            </MenuItem>
          ) : (
            targets.map((target) => {
              const refusal = citationTargetRefusal(target)
              return (
                <MenuItem
                  key={target.documentId}
                  disabled={refusal !== null}
                  onClick={() => onCiteInDocument?.(target)}
                >
                  <span className="ob-research-source-actions__target">
                    <span className="ob-research-source-actions__target-name">
                      {target.filename}
                    </span>
                    <span className="ob-research-source-actions__target-meta">
                      {refusal ?? target.matterName}
                    </span>
                  </span>
                </MenuItem>
              )
            })
          )}
        </MenuContent>
      </Menu>
      <Button variant="ghost" size="md" onClick={() => void copyCitation()}>
        Copy citation
      </Button>
      <span role="status" aria-live="polite" className="ob-sr">
        {status}
      </span>
    </div>
  )
}
