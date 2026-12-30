import { describe, expect, it } from 'vitest'
import { cleanDraft, filterDocuments, validateDraft, type KnowledgeDocument } from './document'

const documents: KnowledgeDocument[] = [
  { id: '1', title: 'Index types', content: 'B-tree lookup', type: 'Documentation', source: 'Manual', createdAt: '2026-01-01' },
  { id: '2', title: 'Slow queries', content: 'Check index usage', type: 'FAQ', source: 'Wiki', createdAt: '2026-01-02' },
]

describe('document filtering', () => {
  it('matches title or content, ignoring case and surrounding spaces', () => {
    expect(filterDocuments(documents, ' INDEX ', 'All')).toEqual(documents)
    expect(filterDocuments(documents, 'b-tree', 'All')).toEqual([documents[0]])
    expect(filterDocuments(documents, 'Wiki', 'All')).toEqual([])
  })

  it('intersects search with type and returns an independent list', () => {
    expect(filterDocuments(documents, 'index', 'FAQ')).toEqual([documents[1]])
    expect(filterDocuments(documents, 'slow', 'Documentation')).toEqual([])
    expect(filterDocuments(documents, ' ', 'All').reverse()).toEqual([documents[1], documents[0]])
    expect(documents[0]?.id).toBe('1')
  })
})

describe('draft validation', () => {
  it('reports every missing field including whitespace-only input', () => {
    const errors = validateDraft({ title: ' ', type: 'FAQ', content: '\n', source: '' })
    expect(Object.keys(errors).sort()).toEqual(['content', 'source', 'title'])
  })

  it('trims outer spaces while keeping internal formatting', () => {
    const draft = { title: ' How? ', type: 'FAQ' as const, content: ' Line 1\nLine 2 ', source: ' Wiki ' }
    expect(validateDraft(draft)).toEqual({})
    expect(cleanDraft(draft)).toEqual({ title: 'How?', type: 'FAQ', content: 'Line 1\nLine 2', source: 'Wiki' })
  })
})
