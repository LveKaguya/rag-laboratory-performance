import { describe, expect, it, vi } from 'vitest'
import { createAppStore } from '../../../app/store'
import { loadDemoDocuments } from '../../../mocks/demoDocuments'
import { createMockDocumentsApi } from '../../../mocks/documentsApi'
import { requestDocuments, selectDocuments, selectError, selectStatus } from './knowledgeSlice'

const draft = { title: ' Added ', type: 'FAQ' as const, source: 'Support', content: 'An answer' }

function setup() {
  const api = createMockDocumentsApi(loadDemoDocuments, 0)
  const { dispatch, getState } = createAppStore(api)
  return {
    api,
    documents: () => selectDocuments(getState()),
    status: () => selectStatus(getState()),
    error: () => selectError(getState()),
    load: (simulateFailure = false) => dispatch(requestDocuments({ kind: 'load', simulateFailure })),
    add: (input = draft) => dispatch(requestDocuments({ kind: 'add', draft: input })),
    remove: (id: string) => dispatch(requestDocuments({ kind: 'delete', id })),
  }
}

describe('knowledge base with a real Redux store and isolated mock service', () => {
  it('loads only once for overlapping requests and rejects a concurrent write', async () => {
    const { api, load, add, documents, status } = setup()
    const list = vi.spyOn(api, 'list')
    expect(status()).toBe('idle')
    const loading = load()
    expect(status()).toBe('pending')
    await Promise.all([load(), add(), loading])
    expect(status()).toBe('succeeded')
    expect(list).toHaveBeenCalledTimes(1)
    expect(documents().length).toBeGreaterThan(0)
    expect(documents()).toEqual(await api.list())
  })

  it('preserves the last snapshot on a simulated failure and clears the error on retry', async () => {
    const { load, documents, error, status } = setup()
    await load()
    const before = documents()
    await load(true)
    expect(status()).toBe('failed')
    expect(error()).toMatch(/simulated/i)
    expect(documents()).toBe(before)
    const retry = load()
    expect(status()).toBe('pending')
    expect(error()).toBeNull()
    await retry
    expect(status()).toBe('succeeded')
    expect(documents()).toEqual(before)
  })

  it('commits changes only on success and keeps the mock consistent across reloads', async () => {
    const { load, add, remove, documents, status } = setup()
    await load()
    const before = documents()
    const creating = add()
    expect(status()).toBe('pending')
    expect(documents()).toBe(before)
    await creating
    const created = documents()[0]!
    expect(created.title).toBe('Added')
    expect(created.id).toBeTruthy()
    expect(Number.isFinite(Date.parse(created.createdAt))).toBe(true)
    await load()
    expect(documents()).toEqual([created, ...before])
    const deleting = remove(created.id)
    expect(status()).toBe('pending')
    expect(documents()).toContainEqual(created)
    await deleting
    expect(status()).toBe('succeeded')
    expect(documents()).toEqual(before)
    await load()
    expect(documents()).toEqual(before)
  })

  it('rejects an unsupported runtime document type before it can reach the table', async () => {
    const { load, api, add, documents, status } = setup()
    const create = vi.spyOn(api, 'create')
    await load()
    const before = documents()
    // Simulate a value from an untyped caller bypassing the form's select options.
    await add({ ...draft, type: 'Unknown' } as unknown as typeof draft)
    expect(status()).toBe('failed')
    expect(create).not.toHaveBeenCalled()
    expect(documents()).toBe(before)
  })

  it('prevents invalid drafts from reaching the API', async () => {
    const { load, add, api, status } = setup()
    const create = vi.spyOn(api, 'create')
    await load()
    await add({ ...draft, title: '   ' })
    expect(status()).toBe('failed')
    expect(create).not.toHaveBeenCalled()
  })

  it('recovers from create and delete failures without duplicates or lost documents', async () => {
    const { api, load, add, remove, documents, status, error } = setup()
    await load()
    const before = documents()
    vi.spyOn(api, 'create').mockRejectedValueOnce(new Error('Create failed'))
    await add()
    expect(error()).toBe('Create failed')
    expect(documents()).toBe(before)
    await add()
    expect(documents()).toHaveLength(before.length + 1)
    const id = documents()[0]!.id
    vi.spyOn(api, 'remove').mockRejectedValueOnce(new Error('Delete failed'))
    await remove(id)
    expect(error()).toBe('Delete failed')
    expect(documents()[0]?.id).toBe(id)
    await remove(id)
    expect(status()).toBe('succeeded')
    expect(documents()).toEqual(before)
  })

  it('blocks both writes after a failed initial load until a snapshot exists', async () => {
    const { load, api, add, remove, status, documents } = setup()
    const create = vi.spyOn(api, 'create')
    const deleting = vi.spyOn(api, 'remove')
    await load(true)
    await add()
    await remove('demo-1')
    expect(create).not.toHaveBeenCalled()
    expect(deleting).not.toHaveBeenCalled()
    expect(status()).toBe('failed')
    await load()
    await add()
    expect(documents()[0]?.title).toBe('Added')
  })

  it('allows adding the first document to a successfully loaded empty collection', async () => {
    const { load, api, add, documents } = setup()
    vi.spyOn(api, 'list').mockResolvedValueOnce([])
    await load()
    await add()
    expect(documents()).toHaveLength(1)
  })
})
