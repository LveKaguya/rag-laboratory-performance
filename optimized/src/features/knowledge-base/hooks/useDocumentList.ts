import { useCallback, useMemo, useRef, useState } from 'react'
import { filterDocuments, sortByDate, type DocumentType, type KnowledgeDocument } from '../model/document'

export function useDocumentList(documents: KnowledgeDocument[]) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState<DocumentType | 'All'>('All')
  const [ascending, setAscending] = useState(false)
  const viewport = useRef<HTMLDivElement>(null)

  const matches = useMemo(() => filterDocuments(documents, query, type), [documents, query, type])
  const rows = useMemo(() => sortByDate(matches, ascending), [matches, ascending])

  const onSearch = useCallback((value: string) => {
    setQuery(value)
    viewport.current?.scrollTo(0, 0)
  }, [])

  const onFilter = useCallback((value: DocumentType | 'All') => {
    setType(value)
    viewport.current?.scrollTo(0, 0)
  }, [])

  const onSort = useCallback(() => {
    setAscending(previous => !previous)
    viewport.current?.scrollTo(0, 0)
  }, [])

  const clearFilters = useCallback(() => {
    setQuery('')
    setType('All')
    viewport.current?.scrollTo(0, 0)
  }, [])

  const showNewest = useCallback(() => {
    clearFilters()
    setAscending(false)
  }, [clearFilters])

  return {
    clearFilters, showNewest,
    toolbar: { query, type, onSearch, onFilter },
    table: { rows, ascending, viewport, onSort },
  }
}
