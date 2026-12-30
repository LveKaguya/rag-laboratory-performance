import { useRef, useState } from 'react'
import { filterDocuments, type DocumentType, type KnowledgeDocument } from '../model/document'

export function useDocumentList(documents: KnowledgeDocument[]) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState<DocumentType | 'All'>('All')
  const [ascending, setAscending] = useState(false)
  const viewport = useRef<HTMLDivElement>(null)

  // filterDocuments returns a new array. Sorting it leaves the Redux snapshot intact.
  const rows = filterDocuments(documents, query, type)
  rows.sort((a, b) => (ascending ? 1 : -1) * a.createdAt.localeCompare(b.createdAt))

  function scrollToStart() {
    viewport.current?.scrollTo(0, 0)
  }

  function clearFilters() {
    setQuery('')
    setType('All')
    scrollToStart()
  }

  return {
    clearFilters,
    showNewest() {
      clearFilters()
      setAscending(false)
    },
    toolbar: {
      query,
      type,
      onSearch(value: string) { setQuery(value); scrollToStart() },
      onFilter(value: DocumentType | 'All') { setType(value); scrollToStart() },
    },
    table: {
      rows, ascending, viewport,
      onSort() { setAscending(!ascending); scrollToStart() },
    },
  }
}
