import { useState } from 'react'
import {
  AuthorityCard,
  Button,
  Card,
  CardBody,
  CardHead,
  FilterOption,
  FilterRow,
  PageContainer,
  PageHeader,
  RelationshipConnectorLabel,
  ResponsiveTable,
  StatusLabel,
  TreatmentStatusBadge,
  type AuthorityRelationship,
  type AuthorityTreatmentStatus,
  type ResponsiveTableColumn,
} from '@obiter/ui'

const tones = [
  { tone: 'neutral' as const, label: 'Draft' },
  { tone: 'info' as const, label: 'In review' },
  { tone: 'success' as const, label: 'Checked' },
  { tone: 'warning' as const, label: 'Needs attention' },
  { tone: 'danger' as const, label: 'Failed' },
]

const relationships: AuthorityRelationship[] = [
  'cites',
  'distinguishes',
  'doubts',
  'overrules',
]

const authorities: Array<{
  id: string
  title: string
  citation: string
  court: string
  date: string
  relationship: AuthorityRelationship
  treatmentStatus: AuthorityTreatmentStatus
  body: string
}> = [
  {
    id: 'a1',
    title: 'Invented Holdings Ltd v Example Publishing Ltd',
    citation: '[2026] EWHC 114 (Synthetic)',
    court: 'Example High Court',
    date: '18 November 2026',
    relationship: 'cites',
    treatmentStatus: 'no_adverse',
    body: 'Follows the invented principle about notice periods.',
  },
  {
    id: 'a2',
    title: 'Sample Logistics Ltd v Meridian Freight Ltd',
    citation: '[2025] EWCA Civ 42 (Synthetic)',
    court: 'Example Court of Appeal',
    date: '2 October 2026',
    relationship: 'distinguishes',
    treatmentStatus: 'not_checked',
    body: 'Distinguishes the invented principle on different facts.',
  },
  {
    id: 'a3',
    title: 'Exampleton Supplies Ltd v Northgate Sample Co',
    citation: '[2024] EWHC 900 (Synthetic)',
    court: 'Example High Court',
    date: '14 February 2026',
    relationship: 'overrules',
    treatmentStatus: 'overruled',
    body: 'A synthetic authority shown with a red connector label.',
  },
  {
    id: 'a4',
    title: 'Northgate Sample Ltd v Invented Media Ltd',
    citation: '[2025] EWHC 301 (Synthetic)',
    court: 'Example High Court',
    date: '5 June 2026',
    relationship: 'doubts',
    treatmentStatus: 'qualified',
    body: 'A synthetic doubted authority with a qualified treatment badge.',
  },
]

const filterOptions = [
  { id: 'all', label: 'All' },
  { id: 'cites', label: 'Cites' },
  { id: 'distinguishes', label: 'Distinguishes' },
  { id: 'doubts', label: 'Doubts' },
  { id: 'overrules', label: 'Overrules' },
]

interface DocumentRow {
  id: string
  name: string
  kind: string
  verify: string
  verifyTone: 'neutral' | 'info' | 'success' | 'warning' | 'danger'
}

const documents: DocumentRow[] = [
  {
    id: 'doc-1',
    name: 'invented-claim.pdf',
    kind: 'PDF · version 1',
    verify: '1 flagged',
    verifyTone: 'danger',
  },
  {
    id: 'doc-2',
    name: 'example-note.docx',
    kind: 'Word · version 2',
    verify: 'Finalised',
    verifyTone: 'success',
  },
  {
    id: 'doc-3',
    name: 'sample-witness-statement.pdf',
    kind: 'PDF · version 1',
    verify: 'Not run',
    verifyTone: 'neutral',
  },
]

const columns: ResponsiveTableColumn<DocumentRow>[] = [
  {
    id: 'name',
    header: 'Name',
    stacked: 'block',
    cell: (row) => (
      <span className="catalogue-design-table__name">
        <strong>{row.name}</strong>
        <span>{row.kind}</span>
      </span>
    ),
  },
  {
    id: 'verify',
    header: 'Verify',
    stacked: 'labelled',
    widthClassName: 'catalogue-design-table__column',
    cell: (row) => (
      <StatusLabel tone={row.verifyTone}>{row.verify}</StatusLabel>
    ),
  },
  {
    id: 'updated',
    header: 'Updated',
    align: 'end',
    stacked: 'labelled',
    cell: () => '22 December 2026',
  },
]

export function DesignStandardCatalogue() {
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState('a1')
  const visibleAuthorities =
    filter === 'all'
      ? authorities
      : authorities.filter((authority) => authority.relationship === filter)

  return (
    <PageContainer className="catalogue-design-standard">
      <PageHeader
        title="Design standard and map primitives"
        subtitle="Invented data only. One page title, one primary action, opaque status tags and readable dark-mode accents."
        meta={
          <>
            <span>EX-001</span>
            <span>Design standard</span>
          </>
        }
        secondaryActions={<Button variant="secondary">Share</Button>}
        primaryAction={<Button>Add document</Button>}
      />

      <Card>
        <CardHead title="Status labels" />
        <CardBody>
          <div className="catalogue-design-row">
            {tones.map((item) => (
              <StatusLabel key={item.tone} tone={item.tone}>
                {item.label}
              </StatusLabel>
            ))}
          </div>
          <div className="catalogue-design-row">
            {tones.map((item) => (
              <StatusLabel key={item.tone} tone={item.tone} variant="tag">
                {item.label}
              </StatusLabel>
            ))}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHead title="Responsive documents table" />
        <CardBody>
          <FilterRow label="Filter authorities">
            {filterOptions.map((option) => (
              <FilterOption
                key={option.id}
                active={filter === option.id}
                count={
                  option.id === 'all'
                    ? authorities.length
                    : authorities.filter(
                        (authority) => authority.relationship === option.id,
                      ).length
                }
                onClick={() => setFilter(option.id)}
              >
                {option.label}
              </FilterOption>
            ))}
          </FilterRow>
          <ResponsiveTable
            label="Example documents"
            columns={columns}
            rows={documents}
            rowKey={(row) => row.id}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHead title="Authority map primitives" />
        <CardBody>
          <div className="catalogue-design-row">
            {relationships.map((relation) => (
              <RelationshipConnectorLabel key={relation} relation={relation} />
            ))}
            <TreatmentStatusBadge status="no_adverse" />
            <TreatmentStatusBadge status="qualified" />
            <TreatmentStatusBadge status="doubted" />
            <TreatmentStatusBadge status="overruled" />
            <TreatmentStatusBadge status="adverse" />
            <TreatmentStatusBadge
              status="not_checked"
              notCheckedLabel="Not checked"
            />
          </div>
          <div className="catalogue-design-authorities">
            {visibleAuthorities.map((authority) => (
              <AuthorityCard
                key={authority.id}
                title={authority.title}
                citation={authority.citation}
                court={authority.court}
                date={authority.date}
                relationship={authority.relationship}
                treatmentStatus={authority.treatmentStatus}
                selected={selected === authority.id}
                onSelect={() => setSelected(authority.id)}
              >
                {authority.body}
              </AuthorityCard>
            ))}
          </div>
        </CardBody>
      </Card>
    </PageContainer>
  )
}
