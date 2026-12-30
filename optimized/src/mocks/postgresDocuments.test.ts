import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createAppStore } from '../app/store'
import { filterDocuments, validateDraft } from '../features/knowledge-base/model/document'
import { requestDocuments } from '../features/knowledge-base/model/knowledgeSlice'
import { createMockDocumentsApi } from './documentsApi'
import { loadPostgresDocuments, validateCorpus } from './postgresDocuments'

const json = readFileSync('public/data/postgresql-17.5/documents.json', 'utf8')
const documents = validateCorpus(JSON.parse(json))

describe('PostgreSQL 17.5 baseline', () => {
  it('matches the supplied file, unique passages and original schema', () => {
    expect(createHash('sha256').update(json).digest('hex')).toBe(
      'ee651152b214da0595c36cad6d4d83e1ed28043095f53fd21aa8f4333cf1684e',
    )
    expect(documents).toHaveLength(3000)
    for (const key of ['id', 'title', 'content'] as const) {
      expect(new Set(documents.map(doc => doc[key])).size).toBe(3000)
    }
    expect(documents.every(doc => !Object.keys(validateDraft(doc)).length)).toBe(true)
    expect(filterDocuments(documents, '', 'Documentation')).toHaveLength(2764)
    expect(filterDocuments(documents, '', 'Release Notes')).toHaveLength(196)
    expect(filterDocuments(documents, '', 'Troubleshooting Guide')).toHaveLength(40)
    expect(filterDocuments(documents, '', 'FAQ')).toHaveLength(0)
  })

  it.each([
    ['connection', 273], ['index', 270], ['replication', 174], ['vacuum', 89],
  ] as const)('finds the expected matches for %s', (query, count) => {
    expect(filterDocuments(documents, query, 'All')).toHaveLength(count)
  })

  it('combines a trimmed query with a type filter', () => {
    expect(filterDocuments(documents, ' CONNECTION ', 'Release Notes')).toHaveLength(9)
  })

  it('rejects incomplete, malformed, unsafe and duplicate records', () => {
    expect(() => validateCorpus(documents.slice(1))).toThrow(/3,000/)
    const first = documents[0]!
    for (const change of [
      { title: ' ' }, { createdAt: '2025-02-30T00:00:00Z' }, { type: 'FAQ' }, { extra: true },
      { source: 'javascript:alert(1)' }, { source: 'https://www.postgresql.org.example/docs/17/' },
      { id: documents[1]!.id }, { content: documents[1]!.content },
    ]) {
      expect(() => validateCorpus([{ ...first, ...change }, ...documents.slice(1)])).toThrow(/row 1|row 2/)
    }
  })
})

describe('document initialization', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('recovers from an HTTP failure, invalid JSON and an invalid corpus using the same store', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(new Response('<html>'))
      .mockResolvedValueOnce(new Response('[]'))
      .mockResolvedValueOnce(new Response(json))
    vi.stubGlobal('fetch', fetchMock)
    const store = createAppStore(createMockDocumentsApi(loadPostgresDocuments, 0))
    const load = () => store.dispatch(requestDocuments({ kind: 'load' }))
    for (const message of ['HTTP 503', 'documents.json', '3,000']) {
      await load()
      expect(store.getState().knowledgeBase).toMatchObject({
        status: 'failed', initialized: false, documents: [], error: expect.stringContaining(message),
      })
    }
    await load()
    expect(store.getState().knowledgeBase.status).toBe('succeeded')
    expect(store.getState().knowledgeBase.documents).toHaveLength(3000)
    expect(fetchMock).toHaveBeenCalledWith('/data/postgresql-17.5/documents.json', {
      mode: 'same-origin', redirect: 'error',
    })
    expect(fetchMock).toHaveBeenCalledTimes(4)
  })

  it('keeps edits across a simulated failure and reload and isolates different service instances', async () => {
    const load = vi.fn(async () => documents)
    const api = createMockDocumentsApi(load, 0)
    await Promise.all([api.list(), api.list()])
    const first = documents[0]!
    await api.remove(first.id)
    const added = await api.create({ type: 'FAQ', title: first.title, content: first.content, source: first.source })
    await expect(api.list(true)).rejects.toThrow(/Simulated/)
    const edited = await api.list()
    expect(edited).toHaveLength(3000)
    expect(edited[0]).toEqual(added)
    expect(edited.some(doc => doc.id === first.id)).toBe(false)
    expect(load).toHaveBeenCalledTimes(1)
    const fresh = await createMockDocumentsApi(load, 0).list()
    expect(fresh[0]).toEqual(first)
    expect(load).toHaveBeenCalledTimes(2)
  })
})
