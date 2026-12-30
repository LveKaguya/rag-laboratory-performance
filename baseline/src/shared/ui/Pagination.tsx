import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Props {
  page: number
  pages: number
  total: number
  offset: number
  rowCount: number
  item: string
  onPage: (page: number) => void
}

export function Pagination({ page, pages, total, offset, rowCount, item, onPage }: Props) {
  return (
    <footer>
      <span>Showing <b>{offset + 1}–{offset + rowCount}</b> of <b>{total}</b> {total === 1 ? item : item + 's'}</span>
      <div className="flex gap-1.5" aria-label="Pagination">
        <button disabled={page === 1} aria-label="Previous page" onClick={() => onPage(page - 1)}><ChevronLeft /></button>
        {Array.from({ length: pages }, (_, i) => i + 1)
          .filter(number => Math.abs(number - Math.max(2, Math.min(page, pages - 1))) <= 1)
          .map(number => (
            <button key={number} aria-current={number === page ? 'page' : undefined} onClick={() => onPage(number)}>{number}</button>
          ))}
        <button disabled={page === pages} aria-label="Next page" onClick={() => onPage(page + 1)}><ChevronRight /></button>
      </div>
    </footer>
  )
}
