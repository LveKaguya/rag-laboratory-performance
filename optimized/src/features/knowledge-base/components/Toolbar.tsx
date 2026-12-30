import { memo, useEffect, useRef } from 'react'
import { ChevronDown, ListFilter, Plus, Search } from 'lucide-react'
import { documentTypes, type DocumentType } from '../model/document'

interface Props {
  query: string
  type: DocumentType | 'All'
  onSearch: (value: string) => void
  onFilter: (value: DocumentType | 'All') => void
  onAdd: () => void
}

export const Toolbar = memo(function Toolbar({ query, type, onSearch, onFilter, onAdd }: Props) {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key === '/' && !event.ctrlKey && !event.altKey && !event.metaKey &&
        !(event.target instanceof Element && event.target.closest('input, textarea, select, dialog'))) {
        event.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  return (
    <div className="toolbar">
      <label className="search">
        <Search size={18} />
        <input ref={input} type="search" placeholder="Search documents..." aria-label="Search by title or content"
          value={query} onChange={e => onSearch(e.target.value)} />
        {!query && <kbd>/</kbd>}
      </label>
      <label className="filter">
        <ListFilter size={17} />
        <span>{type === 'All' ? 'All types' : type}</span>
        <ChevronDown size={16} />
        <select aria-label="Filter by type" value={type} onChange={e => onFilter(e.target.value as Props['type'])}>
          <option value="All">All types</option>
          {documentTypes.map(item => <option key={item}>{item}</option>)}
        </select>
      </label>
      <button className="button primary ml-auto" onClick={onAdd}><Plus size={18} /> Add document</button>
    </div>
  )
})
