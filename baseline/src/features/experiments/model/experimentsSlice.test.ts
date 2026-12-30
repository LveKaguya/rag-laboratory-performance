import { describe, expect, it, vi } from 'vitest'
import { createAppStore } from '../../../app/store'
import { loadDemoDocuments } from '../../../mocks/demoDocuments'
import { createMockDocumentsApi } from '../../../mocks/documentsApi'
import { createMockExperimentsApi } from '../../../mocks/experimentsApi'
import { loadDocuments, deleteDocument } from '../../knowledge-base/testing'
import { selectDocuments } from '../../knowledge-base/state'
import { methods, type ExperimentConfig } from './experiment'
import {
  runExperiment, selectFailedConfig, selectHistory, selectLatest, selectRunError, selectRunStatus,
} from './experimentsSlice'

const config: ExperimentConfig = {
  query: '  Backup strategies  ', method: 'BM25', topK: 2, documentIds: ['demo-1', 'demo-2', 'demo-3'],
}

function setup() {
  const api = createMockExperimentsApi(0)
  const service = vi.spyOn(api, 'run')
  const { dispatch, getState } = createAppStore(createMockDocumentsApi(loadDemoDocuments, 0), api)
  return {
    service,
    load: () => dispatch(loadDocuments()),
    remove: (id: string) => dispatch(deleteDocument(id)),
    documents: () => selectDocuments(getState()),
    run: (input = config, simulateFailure = false) =>
      dispatch(runExperiment({ config: input, simulateFailure })),
    history: () => selectHistory(getState()),
    latest: () => selectLatest(getState()),
    status: () => selectRunStatus(getState()),
    error: () => selectRunError(getState()),
    failed: () => selectFailedConfig(getState()),
  }
}

describe('experiment state and service integration', () => {
  it('loads documents first, then sends a trimmed query and only selected documents', async () => {
    const { status, run, service, load, latest, history } = setup()
    expect(status()).toBe('idle')
    await load()
    const pending = run()
    expect(status()).toBe('pending')
    expect(history()).toEqual([])
    await pending
    expect(status()).toBe('succeeded')
    expect(service.mock.calls[0]?.[1].map(doc => doc.id)).toEqual(config.documentIds)
    expect(latest()?.config.query).toBe('Backup strategies')
    expect(latest()?.id).toBeTruthy()
    expect(Number.isFinite(Date.parse(latest()!.createdAt))).toBe(true)
  })

  it('rejects a cold start and invalid submissions before invoking the experiment API', async () => {
    const { load, run, service, error, status } = setup()
    await run()
    expect(status()).toBe('failed')
    expect(error()).toMatch(/knowledge base/i)
    await load()
    await run({ ...config, topK: 4 })
    expect(error()).toMatch(/Top-K/)
    await run({ ...config, query: '' })
    expect(error()).toMatch(/query/)
    expect(service).not.toHaveBeenCalled()
  })

  it('blocks duplicate and competing submissions while a request is in flight', async () => {
    const { load, run, service, history, latest } = setup()
    await load()
    await Promise.all([run(), run(), run({ ...config, query: 'Competing' }, true)])
    expect(service).toHaveBeenCalledTimes(1)
    expect(history()).toHaveLength(1)
    expect(latest()?.config.query).toBe(config.query.trim())
  })

  it('keeps the last success through a forced failure and retries the failed configuration once', async () => {
    const { load, run, status, history, latest, failed, error } = setup()
    await load()
    await run()
    const before = history()
    const next = { ...config, query: 'Connection limits' }
    await run(next, true)
    expect(status()).toBe('failed')
    expect(failed()).toEqual(next)
    expect(error()).toMatch(/simulated/i)
    expect(history()).toBe(before)
    expect(latest()).toBe(before[0])
    const pending = run(failed()!)
    expect(status()).toBe('pending')
    expect(error()).toBeNull()
    await pending
    expect(failed()).toBeNull()
    expect(status()).toBe('succeeded')
    expect(latest()?.config).toEqual(next)
    expect(history()).toEqual([latest(), before[0]])
    expect(latest()?.id).not.toBe(before[0]?.id)
  })

  it('retains titles and excerpts after deletion and revalidates retries against live IDs', async () => {
    const { load, run, remove, history, latest, error, failed, service, documents } = setup()
    await load()
    await run()
    const previous = structuredClone(latest()!)
    const id = previous.hits[0]!.documentId
    await run(config, true)
    await remove(id)
    expect(documents().some(doc => doc.id === id)).toBe(false)
    await run(failed()!)
    expect(service).toHaveBeenCalledTimes(2)
    expect(error()).toMatch(/no longer available/)
    expect(history()).toEqual([previous])
    expect(latest()?.titles[id]).toBeTruthy()
    expect(latest()?.hits[0]?.excerpt).toBeTruthy()
  })

  it.each(methods)('produces repeatable bounded results for %s independent of selection order', async method => {
    const { load, documents } = setup()
    await load()
    const api = createMockExperimentsApi(0)
    const input = { ...config, method }
    const result = await api.run(input, documents())
    const reversed = { ...input, documentIds: [...input.documentIds].reverse() }
    const again = await api.run(reversed, [...documents()].reverse())
    expect(result.hits).toEqual(again.hits)
    expect(result.metrics).toEqual(again.metrics)
    expect(result.hits).toHaveLength(input.topK)
    expect(Object.keys(result.titles)).toEqual(config.documentIds)
    for (const hit of result.hits) {
      expect(input.documentIds).toContain(hit.documentId)
      expect(hit.score).toBeGreaterThanOrEqual(0)
      expect(hit.score).toBeLessThanOrEqual(1)
    }
    expect(result.hits[0]!.score).toBeGreaterThanOrEqual(result.hits[1]!.score)
    for (const ratio of [result.metrics.recall, result.metrics.precision]) {
      expect(ratio).toBeGreaterThanOrEqual(0)
      expect(ratio).toBeLessThanOrEqual(1)
    }
    expect(result.metrics.latencyMs).toBeGreaterThanOrEqual(25)
    expect(result.metrics.latencyMs).toBeLessThanOrEqual(250)
  })
})
