import type { ReactNode } from 'react'
import {
  CaretDown,
  CaretUp,
  DownloadSimple,
  FileArrowDown,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
} from '../icons'
import { Button } from '../primitives/button'
import { IconButton } from '../primitives/icon-button'
import {
  Toolbar,
  ToolbarDivider,
  ToolbarGroup,
  ToolbarSpacer,
} from '../primitives/toolbar'

export interface DocumentFindOptions {
  matchCase: boolean
  wholeWord: boolean
}

export interface DocumentFindToolbar {
  query: string
  matchLabel: string
  options: DocumentFindOptions
  onQuery: (query: string) => void
  onToggleOption: (key: keyof DocumentFindOptions) => void
  onNext: () => void
  onPrevious: () => void
}

export interface PdfWorkspaceToolbarProps {
  zoom: number
  onZoom: (next: number) => void
  find?: DocumentFindToolbar
  onExportText: () => void
  onDownload?: () => void
  mark?: ReactNode
}

export function PdfWorkspaceToolbar({
  zoom,
  onZoom,
  find,
  onExportText,
  onDownload,
  mark,
}: PdfWorkspaceToolbarProps) {
  return (
    <Toolbar label="Document tools" className="ob-pdf-toolbar">
      <ToolbarGroup label="Zoom">
        <IconButton
          label="Zoom out"
          tooltipSide="bottom"
          disabled={zoom <= 50}
          onClick={() => onZoom(zoom - 10)}
          icon={<MagnifyingGlassMinus size={16} aria-hidden="true" />}
        />
        <span className="ob-pdf-toolbar__zoom" aria-live="polite">
          {zoom}%
        </span>
        <IconButton
          label="Zoom in"
          tooltipSide="bottom"
          disabled={zoom >= 200}
          onClick={() => onZoom(zoom + 10)}
          icon={<MagnifyingGlassPlus size={16} aria-hidden="true" />}
        />
      </ToolbarGroup>
      {find ? (
        <ToolbarGroup label="Find">
          <input
            id="document-find"
            type="text"
            value={find.query}
            onChange={(event) => find.onQuery(event.target.value)}
            placeholder="Find"
            aria-label="Find in document"
            className="ob-pdf-toolbar__find"
          />
          <span role="status" className="ob-pdf-toolbar__matches">
            {find.matchLabel}
          </span>
          <IconButton
            label="Previous match"
            tooltipSide="bottom"
            onClick={find.onPrevious}
            icon={<CaretUp size={16} aria-hidden="true" />}
          />
          <IconButton
            label="Next match"
            tooltipSide="bottom"
            onClick={find.onNext}
            icon={<CaretDown size={16} aria-hidden="true" />}
          />
          <Button
            variant={find.options.matchCase ? 'secondary' : 'ghost'}
            size="sm"
            aria-pressed={find.options.matchCase}
            onClick={() => find.onToggleOption('matchCase')}
          >
            Match case
          </Button>
          <Button
            variant={find.options.wholeWord ? 'secondary' : 'ghost'}
            size="sm"
            aria-pressed={find.options.wholeWord}
            onClick={() => find.onToggleOption('wholeWord')}
          >
            Whole word
          </Button>
        </ToolbarGroup>
      ) : null}
      <ToolbarDivider />
      <ToolbarGroup label="Export">
        <IconButton
          label="Export"
          tooltipSide="bottom"
          onClick={onExportText}
          icon={<DownloadSimple size={16} aria-hidden="true" />}
        />
        {onDownload ? (
          <IconButton
            label="Download"
            tooltipSide="bottom"
            onClick={onDownload}
            icon={<FileArrowDown size={16} aria-hidden="true" />}
          />
        ) : null}
      </ToolbarGroup>
      <ToolbarSpacer />
      <span className="ob-pdf-toolbar__note">View only, not editable</span>
      {mark ? <span className="ob-pdf-toolbar__mark">{mark}</span> : null}
    </Toolbar>
  )
}
