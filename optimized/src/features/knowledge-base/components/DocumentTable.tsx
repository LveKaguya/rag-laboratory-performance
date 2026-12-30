import { memo, useCallback, useLayoutEffect, useRef, useSyncExternalStore, type RefObject } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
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

interface RowProps extends Pick<Props, 'onOpen' | 'onDelete'> {
  doc: KnowledgeDocument
  index: number
  measure: (element: HTMLTableRowElement | null) => void
}

const DocumentRow = memo(function DocumentRow({ doc, index, measure, onOpen, onDelete }: RowProps) {
  const { Icon, tone } = styles[doc.type]
  const attach = useCallback((row: HTMLTableRowElement | null) => {
    if (!row) return
    measure(row)
    return () => {
      // A wheel or keyboard jump can unmount the focused button.
      if (row.contains(document.activeElement)) {
        row.closest<HTMLElement>('.document-viewport')?.focus({ preventScroll: true })
      }
      measure(null)
    }
  }, [measure])

  return (
    <tr ref={attach} data-index={index} aria-rowindex={index + 2} data-document-id={doc.id}>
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
})

// Match the sticky header and responsive td height in styles.css.
const headerHeight = 46

function subscribeToResize(notify: () => void) {
  window.addEventListener('resize', notify)
  return () => window.removeEventListener('resize', notify)
}

function estimateHeight() {
  return Math.round(Math.max(58, Math.min(72, window.innerHeight * 0.069)))
}

function Spacer({ height }: { height: number }) {
  if (height <= 0) return null
  // A fixed colSpan introduces phantom columns when responsive styles hide cells.
  return <tr aria-hidden="true"><td className="row-spacer" style={{ height }} /></tr>
}

export const DocumentTable = memo(function DocumentTable({
  rows, viewport, ascending, onSort, onOpen, onDelete,
}: Props) {
  const getItemKey = useCallback((index: number) => rows[index]!.id, [rows])
  const rowHeight = useSyncExternalStore(subscribeToResize, estimateHeight, () => 64)
  const previousHeight = useRef(rowHeight)
  // eslint-disable-next-line react-hooks/incompatible-library -- Read the mutable range on every render. Only parent props are memoized.
  const virtualizer = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: rows.length,
    getScrollElement: () => viewport.current,
    getItemKey,
    estimateSize: () => rowHeight,
    overscan: 8,
    paddingStart: headerHeight,
    scrollPaddingStart: headerHeight,
  })

  useLayoutEffect(() => {
    if (previousHeight.current === rowHeight) return
    previousHeight.current = rowHeight
    // Rebuild off-screen estimates while keeping the same document in view.
    const offset = virtualizer.scrollOffset ?? 0
    const anchor = virtualizer.getVirtualItemForOffset(offset + headerHeight)
    virtualizer.measure()
    if (anchor && offset > 0) virtualizer.scrollToIndex(anchor.index, { align: 'start' })
  }, [rowHeight, virtualizer])

  const items = virtualizer.getVirtualItems()
  const before = (items[0]?.start ?? headerHeight) - headerHeight
  const after = virtualizer.getTotalSize() - (items.at(-1)?.end ?? headerHeight)
  const SortIcon = ascending ? ArrowUp : ArrowDown
  return (
    <div className="panel document-viewport" ref={viewport} tabIndex={0} role="region" aria-label="Document list">
      <table aria-label="Knowledge documents" aria-rowcount={rows.length + 1}>
        <thead>
          <tr aria-rowindex={1}>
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
          <Spacer height={before} />
          {items.map(({ index, key }) => (
            <DocumentRow key={key} doc={rows[index]!} index={index} measure={virtualizer.measureElement}
              onOpen={onOpen} onDelete={onDelete} />
          ))}
          <Spacer height={after} />
        </tbody>
      </table>
    </div>
  )
})
