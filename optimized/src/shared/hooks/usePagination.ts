import { useState } from 'react'

export function usePagination<T>(items: T[], size: number) {
  const [requested, setPage] = useState(1)
  const pages = Math.max(1, Math.ceil(items.length / size))
  const page = Math.min(pages, Math.max(1, requested))
  const offset = (page - 1) * size
  return { page, pages, setPage, offset, rows: items.slice(offset, offset + size) }
}
