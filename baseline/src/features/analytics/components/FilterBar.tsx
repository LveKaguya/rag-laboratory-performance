import { ChevronDown, ListFilter, RotateCcw, Search } from 'lucide-react'
import { methods } from '../../experiments/state'
import type { Filters } from '../model/analytics'

interface Props {
  filters: Filters
  topKs: readonly number[]
  onChange: (filters: Filters) => void
  onReset: () => void
}

export function FilterBar({ filters, topKs, onChange, onReset }: Props) {
  return (
    <div className="dashboard-filters" role="search" aria-label="Filter experiments">
      <label className="search">
        <Search size={18} />
        <input type="search" aria-label="Search queries" placeholder="Search queries..."
          value={filters.query} onChange={e => onChange({ ...filters, query: e.target.value })} />
      </label>
      <label className="filter">
        <ListFilter size={17} />
        <span>{filters.method === 'All' ? 'All methods' : filters.method}</span>
        <ChevronDown size={16} />
        <select aria-label="Retrieval method" value={filters.method}
          onChange={e => onChange({ ...filters, method: e.target.value as Filters['method'] })}>
          <option value="All">All methods</option>
          {methods.map(method => <option key={method}>{method}</option>)}
        </select>
      </label>
      <label className="filter">
        <span>{filters.topK === null ? 'All Top-K' : `Top-${filters.topK}`}</span>
        <ChevronDown size={16} />
        <select aria-label="Top-K" value={filters.topK ?? ''}
          onChange={e => onChange({ ...filters, topK: e.target.value ? Number(e.target.value) : null })}>
          <option value="">All Top-K</option>
          {topKs.map(k => <option key={k} value={k}>Top-{k}</option>)}
        </select>
      </label>
      <button onClick={onReset} disabled={!filters.query && filters.method === 'All' && filters.topK === null}>
        <RotateCcw size={15} />Reset filters
      </button>
    </div>
  )
}
