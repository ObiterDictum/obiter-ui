import { useState } from 'react'
import { Button } from '../../primitives/button'
import { cn } from '../../lib/cn'
import {
  layoutDiagram,
  mergeConnectors,
  truncateDiagramText,
  type PositionedNode,
} from './agent-diagram-layout'
import { EvidencePanel, type CaseLawEvidenceItem } from './agent-evidence-panel'
import type {
  AgentCompletedSessionRun,
  AgentDiagramBlock,
  AgentEvidence,
} from './types'

type DiagramRunContext = Pick<
  AgentCompletedSessionRun,
  'id' | 'matterId' | 'evidence'
>

function ReasoningNotes({ notes }: { notes: readonly string[] }) {
  if (notes.length === 0) return null
  return (
    <div className="ob-agent-diagram__notes">
      {notes.map((note, index) => {
        const parts = note
          .split(/\n{2,}/u)
          .map((part) => part.trim())
          .filter((part) => part.length > 0)
        return (
          <div key={index} className="ob-agent-diagram__note-group">
            {parts.map((part, partIndex) =>
              part.startsWith('“') || part.startsWith('"') ? (
                <blockquote key={partIndex} className="ob-agent-diagram__quote">
                  {part}
                </blockquote>
              ) : (
                <p key={partIndex} className="ob-agent-diagram__note">
                  {part}
                </p>
              ),
            )}
          </div>
        )
      })}
    </div>
  )
}

export interface AgentDiagramProps {
  block: AgentDiagramBlock
  run: DiagramRunContext
  fullHeight?: boolean
  className?: string
  evidenceHref?: (evidence: AgentEvidence) => string | undefined
  onOpenJudgment?: (evidence: CaseLawEvidenceItem) => void
}

export function AgentDiagram({
  block,
  run,
  fullHeight = false,
  className,
  evidenceHref,
  onOpenJudgment,
}: AgentDiagramProps) {
  const groups = [
    ...new Set(
      block.nodes
        .map((node) => node.group)
        .filter((group): group is string => group !== undefined),
    ),
  ]
  const [groupFilter, setGroupFilter] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string>(
    block.nodes[1]?.id ?? block.nodes[0]?.id ?? '',
  )
  const [scale, setScale] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [dragOrigin, setDragOrigin] = useState<{ x: number; y: number } | null>(
    null,
  )

  const layout = layoutDiagram(block, groupFilter, fullHeight)
  if (!layout) return null
  const { root, targets, visibleEdges, byId, viewW, viewH, busX } = layout
  const connectors = mergeConnectors(visibleEdges, root.node.id)
  const selectedNode = byId.get(selectedId)?.node ?? root.node
  const selectedConnector = connectors.find((item) => item.id === selectedId)
  const nodeConnector = selectedConnector
    ? undefined
    : connectors.find((item) => item.to === selectedNode.id)
  const rootY = root.y + root.h / 2
  const edgeYs = connectors
    .map((connector) => byId.get(connector.to))
    .filter((item): item is PositionedNode => item !== undefined)
    .map((item) => item.y + item.h / 2)

  const linkedEvidenceIds = new Set<string>()
  if (selectedConnector) {
    for (const id of selectedConnector.evidenceIds) linkedEvidenceIds.add(id)
  } else {
    if (selectedNode.target)
      linkedEvidenceIds.add(selectedNode.target.evidenceId)
    for (const edge of visibleEdges) {
      if (edge.from === selectedNode.id || edge.to === selectedNode.id) {
        for (const id of edge.evidenceIds) linkedEvidenceIds.add(id)
      }
    }
  }
  const linkedEvidence = run.evidence.filter((item) =>
    linkedEvidenceIds.has(item.evidenceId),
  )

  return (
    <div
      role="group"
      aria-label={block.title}
      className={cn(
        'ob-agent-diagram',
        fullHeight && 'ob-agent-diagram--full',
        className,
      )}
    >
      <div className="ob-agent-diagram__head">
        <div className="ob-agent-diagram__heading">
          <h3>{block.title}</h3>
          <span className="ob-agent-diagram__stats">
            {`${block.nodes.length} nodes · ${block.edges.length} edges`}
          </span>
        </div>
        <div className="ob-agent-diagram__actions">
          <Button
            size="sm"
            variant="secondary"
            aria-label="Zoom in"
            onClick={() => setScale((value) => Math.min(2, value * 1.15))}
          >
            +
          </Button>
          <Button
            size="sm"
            variant="secondary"
            aria-label="Zoom out"
            onClick={() => setScale((value) => Math.max(0.5, value / 1.15))}
          >
            −
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setScale(1)
              setPan({ x: 0, y: 0 })
            }}
          >
            Reset
          </Button>
        </div>
      </div>

      {groups.length > 1 ? (
        <div
          role="group"
          aria-label="Filter diagram groups"
          className="ob-agent-diagram__filters"
        >
          <button
            type="button"
            aria-pressed={groupFilter === null}
            className={cn(
              'ob-agent-diagram__filter',
              groupFilter === null && 'is-active',
            )}
            onClick={() => setGroupFilter(null)}
          >
            All
          </button>
          {groups.map((group) => (
            <button
              key={group}
              type="button"
              aria-pressed={groupFilter === group}
              className={cn(
                'ob-agent-diagram__filter',
                groupFilter === group && 'is-active',
              )}
              onClick={() => setGroupFilter(group)}
            >
              {group}
            </button>
          ))}
        </div>
      ) : null}

      <div className="ob-agent-diagram__layout">
        <div
          className={cn(
            'ob-agent-diagram__canvas',
            fullHeight && 'ob-agent-diagram__canvas--full',
          )}
          onWheel={
            fullHeight
              ? (event) => {
                  event.preventDefault()
                  const factor = event.deltaY < 0 ? 1.08 : 1 / 1.08
                  setScale((value) =>
                    Math.min(2.5, Math.max(0.5, value * factor)),
                  )
                }
              : undefined
          }
          onMouseDown={(event) =>
            setDragOrigin({
              x: event.clientX - pan.x,
              y: event.clientY - pan.y,
            })
          }
          onMouseMove={(event) => {
            if (!dragOrigin) return
            setPan({
              x: event.clientX - dragOrigin.x,
              y: event.clientY - dragOrigin.y,
            })
          }}
          onMouseUp={() => setDragOrigin(null)}
          onMouseLeave={() => setDragOrigin(null)}
        >
          <svg
            role="group"
            aria-label={`${block.title} interactive diagram`}
            className={cn(
              'ob-agent-diagram__svg',
              fullHeight && 'ob-agent-diagram__svg--full',
            )}
            viewBox={`0 0 ${viewW} ${viewH}`}
            preserveAspectRatio="xMidYMid meet"
          >
            <g transform={`translate(${pan.x}, ${pan.y}) scale(${scale})`}>
              {edgeYs.length > 0 ? (
                <>
                  <line
                    x1={root.x + root.w}
                    y1={rootY}
                    x2={busX}
                    y2={rootY}
                    stroke="var(--obiter-border-strong)"
                    strokeWidth={1.2}
                  />
                  <line
                    x1={busX}
                    y1={Math.min(rootY, ...edgeYs)}
                    x2={busX}
                    y2={Math.max(rootY, ...edgeYs)}
                    stroke="var(--obiter-border)"
                    strokeWidth={1.2}
                  />
                </>
              ) : null}

              {connectors.map((connector) => {
                const target = byId.get(connector.to)
                if (!target) return null
                const targetY = target.y + target.h / 2
                const active =
                  selectedId === connector.id || selectedId === connector.to
                return (
                  <g
                    key={connector.id}
                    className="ob-agent-diagram__connector"
                    onClick={() => setSelectedId(connector.id)}
                  >
                    <line
                      x1={busX}
                      y1={targetY}
                      x2={target.x - 2}
                      y2={targetY}
                      stroke={
                        active
                          ? 'var(--obiter-brand)'
                          : 'var(--obiter-border-strong)'
                      }
                      strokeWidth={active ? 1.8 : 1.1}
                    />
                    <text
                      x={(busX + target.x) / 2}
                      y={targetY - 5}
                      textAnchor="middle"
                      fontSize={fullHeight ? 10 : 9}
                      fill={
                        active
                          ? 'var(--obiter-text)'
                          : 'var(--obiter-text-subtle)'
                      }
                      className="ob-agent-diagram__mono"
                    >
                      {truncateDiagramText(
                        connector.label,
                        fullHeight ? 28 : 18,
                      )}
                    </text>
                  </g>
                )
              })}

              {[root, ...targets].map((item) => {
                const selected = selectedId === item.node.id
                return (
                  <g
                    key={item.node.id}
                    transform={`translate(${item.x}, ${item.y})`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={selected}
                    className="ob-agent-diagram__node"
                    onClick={() => setSelectedId(item.node.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setSelectedId(item.node.id)
                      }
                    }}
                  >
                    <rect
                      width={item.w}
                      height={item.h}
                      rx={7}
                      fill={
                        selected
                          ? 'var(--obiter-surface-raised)'
                          : 'var(--obiter-surface)'
                      }
                      stroke={
                        selected
                          ? 'var(--obiter-brand)'
                          : 'var(--obiter-border)'
                      }
                      strokeWidth={selected ? 1.6 : 1}
                    />
                    <text
                      x={12}
                      y={item.h > 60 ? 34 : item.h > 46 ? 21 : 18}
                      fontSize={fullHeight ? 12.5 : 11.5}
                      fontWeight={500}
                      fill="var(--obiter-text)"
                    >
                      {truncateDiagramText(
                        item.node.label,
                        item.w > 340 ? 52 : item.w > 220 ? 34 : 22,
                      )}
                    </text>
                    {item.node.subtitle ? (
                      <text
                        x={12}
                        y={item.h > 60 ? 54 : item.h > 46 ? 38 : 32}
                        fontSize={fullHeight ? 10.5 : 9.5}
                        fill="var(--obiter-text-muted)"
                        className="ob-agent-diagram__mono"
                      >
                        {truncateDiagramText(
                          item.node.subtitle,
                          item.w > 340 ? 56 : item.w > 220 ? 36 : 24,
                        )}
                      </text>
                    ) : null}
                  </g>
                )
              })}
            </g>
          </svg>
        </div>

        <div
          role="group"
          aria-label="Diagram details"
          className="ob-agent-diagram__aside"
        >
          {selectedConnector ? (
            <>
              <div className="ob-agent-diagram__eyebrow">
                {selectedConnector.label}
              </div>
              <ReasoningNotes notes={selectedConnector.notes} />
            </>
          ) : (
            <>
              {selectedNode.group ? (
                <div className="ob-agent-diagram__eyebrow">
                  {selectedNode.group}
                </div>
              ) : null}
              <h4 className="ob-agent-diagram__node-title">
                {selectedNode.label}
              </h4>
              {selectedNode.subtitle ? (
                <p className="ob-agent-diagram__subtitle">
                  {selectedNode.subtitle}
                </p>
              ) : null}
              {nodeConnector ? (
                <div className="ob-agent-diagram__node-connector">
                  <div className="ob-agent-diagram__eyebrow">
                    {nodeConnector.label}
                  </div>
                  <ReasoningNotes notes={nodeConnector.notes} />
                </div>
              ) : null}
              {selectedNode.details && selectedNode.details.length > 0 ? (
                <ol className="ob-agent-diagram__details">
                  {selectedNode.details.map((detail, index) => (
                    <li key={index}>
                      <span className="ob-agent-diagram__detail-label">
                        {detail.badge ? `${detail.badge} ` : `${index + 1}. `}
                        {detail.label}
                      </span>
                      {detail.description ? (
                        <p className="ob-agent-diagram__detail-text">
                          {detail.description}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              ) : null}
            </>
          )}

          {linkedEvidence.length > 0 ? (
            <div className="ob-agent-diagram__evidence">
              {linkedEvidence.map((evidence) => (
                <EvidencePanel
                  key={evidence.evidenceId}
                  id={`diagram-evidence-${run.id}-${evidence.evidenceId}`}
                  evidence={evidence}
                  evidenceHref={evidenceHref}
                  onOpenJudgment={onOpenJudgment}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
