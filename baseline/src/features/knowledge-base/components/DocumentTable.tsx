import type { RefObject } from 'react'
import { ArrowDown, ArrowUp, BookOpen, CircleHelp, Megaphone, Trash2, Wrench } from 'lucide-react'
import type { DocumentType, KnowledgeDocument } from '../model/document'

const styles = {
  'Documentation': { Icon: BookOpen, tone: 'purple' },
  'Troubleshooting Guide': { Icon: Wrench, tone: 'amber' },
  'FAQ': { Icon: CircleHelp, tone: 'teal' },
  'Release Notes': { Icon: Megaphone, tone: 'blue' },
}

export function TypeBadge({ type }: { type: DocumentType }) {
  return <span className={`badge ${styles[type].tone}`}>{type}</span>
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
})

interface Props {
  rows: KnowledgeDocument[]
  viewport: RefObject<HTMLDivElement | null>
  ascending: boolean
  onSort: () => void
  onOpen: (doc: KnowledgeDocument) => void
  onDelete: (doc: KnowledgeDocument) => void
}

export function DocumentTable({
  rows, viewport, ascending, onSort, onOpen, onDelete,
}: Props) {
  const SortIcon = ascending ? ArrowUp : ArrowDown
  return (
    <div className="panel document-viewport" ref={viewport} tabIndex={0} role="region" aria-label="Document list">
      <table aria-label="Knowledge documents">
        <thead>
          <tr>
            <th>Document title</th>
            <th className="type-col">Type</th>
            <th className="source-col">Source</th>
            <th className="date-col" aria-sort={ascending ? 'ascending' : 'descending'}>
              <button className="flex items-center gap-1.5 hover:text-white" onClick={onSort}>
                Date <SortIcon size={14} />
              </button>
            </th>
            <th className="action-col"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(doc => {
            const { Icon, tone } = styles[doc.type]
            return (
              <tr key={doc.id} data-document-id={doc.id}>
                <td>
                  <button className="doc-link" onClick={() => onOpen(doc)}>
                    <span className={`doc-icon ${tone}`}><Icon size={17} /></span>
                    <span className="min-w-0">
                      <span className="block truncate">{doc.title}</span>
                      <span className="compact-type">{doc.type}</span>
                    </span>
                  </button>
                </td>
                <td className="type-col"><TypeBadge type={doc.type} /></td>
                <td className="source-col truncate" title={doc.source}>{doc.source}</td>
                <td className="date-col"><time dateTime={doc.createdAt}>{dateFormat.format(new Date(doc.createdAt))}</time></td>
                <td className="action-col">
                  <button className="icon-button trash" onClick={() => onDelete(doc)} aria-label={`Delete ${doc.title}`}><Trash2 /></button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
