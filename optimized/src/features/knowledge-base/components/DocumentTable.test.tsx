import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { filterDocuments, sortByDate, type KnowledgeDocument } from '../model/document'
import { DocumentTable } from './DocumentTable'

// Supply viewport geometry in Node while keeping the real TanStack range calculation.
const geometry = vi.hoisted(() => ({ initialRect: { width: 1000, height: 640 }, initialOffset: 0 }))
vi.mock('@tanstack/react-virtual', async importOriginal => {
  const actual = await importOriginal<typeof import('@tanstack/react-virtual')>()
  return {
    ...actual,
    useVirtualizer: (options: Parameters<typeof actual.useVirtualizer>[0]) =>
      actual.useVirtualizer({ ...options, ...geometry }),
  }
})

const documents: KnowledgeDocument[] = JSON.parse(readFileSync('public/data/postgresql-17.5/documents.json', 'utf8'))

function render(rows: KnowledgeDocument[], offset: number, ascending = false) {
  geometry.initialOffset = offset
  const html = renderToStaticMarkup(
    <DocumentTable rows={rows} ascending={ascending} viewport={{ current: null }}
      onSort={vi.fn()} onOpen={vi.fn()} onDelete={vi.fn()} />,
  )
  const ids = Array.from(html.matchAll(/data-document-id="([^"]+)"/g), match => match[1])
  const positions = Array.from(html.matchAll(/aria-rowindex="(\d+)"/g), match => Number(match[1]))
  expect(positions.shift()).toBe(1)
  expect(positions).toHaveLength(ids.length)
  expect(html).toContain(`aria-rowcount="${rows.length + 1}"`)
  expect(ids.length).toBeGreaterThan(0)
  expect(ids.length).toBeLessThan(100)
  const first = positions[0]! - 2
  expect(ids).toEqual(rows.slice(first, first + ids.length).map(row => row.id))
  expect(positions.every((position, i) => position === first + i + 2)).toBe(true)
  return { ids, spacers: html.match(/class="row-spacer"/g)?.length ?? 0 }
}

describe('virtual document table', () => {
  it('keeps both boundaries reachable in descending order', () => {
    const rows = sortByDate(documents, false)
    const top = render(rows, 0)
    expect(top.ids[0]).toBe('pg175-0016449e7cd5983f')
    expect(top.spacers).toBe(1)
    const bottom = render(rows, rows.length * 64 + 46 - 640)
    expect(bottom.ids.at(-1)).toBe('pg175-ffb7767b6cb92f00')
    expect(bottom.spacers).toBe(1)
  })

  it('renders a contiguous middle range of the globally sorted ascending collection', () => {
    const rows = sortByDate(documents, true)
    const middle = render(rows, 1500 * 64, true)
    expect(middle.ids).toContain(rows[1500]!.id)
    expect(middle.spacers).toBe(2)
  })

  it('shows every match in a short filtered list without spacers', () => {
    const rows = sortByDate(filterDocuments(documents, 'connection', 'Release Notes'), false)
    const result = render(rows, 0)
    expect(result.ids).toHaveLength(9)
    expect(result.spacers).toBe(0)
  })
})
