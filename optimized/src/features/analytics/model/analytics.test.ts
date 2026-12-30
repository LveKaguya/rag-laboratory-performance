import { describe, expect, it } from 'vitest'
import type { Experiment, Method } from '../../experiments/state'
import { filterRuns, groupByMethod, initialFilters, summarize } from './analytics'

function run(id: string, query: string, method: Method, topK: number, metrics: Experiment['metrics']): Experiment {
  return {
    id, createdAt: `2026-05-0${id}T08:00:00Z`,
    config: { query, method, topK, documentIds: ['a', 'b', 'c'] },
    titles: { a: 'First', b: 'Second', c: 'Third' }, hits: [], metrics,
  }
}

const history = [
  run('3', 'Backup plan', 'BM25', 1, { recall: 0, precision: 0, latencyMs: 21 }),
  run('2', 'Index usage', 'Dense', 3, { recall: 0.25, precision: 1, latencyMs: 39 }),
  run('1', 'Backup plan', 'BM25', 3, { recall: 0.5, precision: 0.5, latencyMs: 91 }),
]

describe('completed run summaries', () => {
  it('distinguishes empty history from a zero metric', () => {
    expect(summarize([])).toEqual({ count: 0, means: null })
    expect(groupByMethod([]).every(group => group.count === 0 && group.means === null)).toBe(true)
  })

  it('uses the exact single-record values including real zeros', () => {
    expect(summarize(history.slice(0, 1))).toEqual({ count: 1, means: history[0]!.metrics })
  })

  it('weights each run equally across differently sized groups and keeps full precision', () => {
    expect(summarize(history)).toEqual({
      count: 3, means: { recall: 0.25, precision: 0.5, latencyMs: 151 / 3 },
    })
  })

  it('aggregates each method separately and represents a missing method explicitly', () => {
    expect(groupByMethod(history)).toEqual([
      { method: 'BM25', count: 2, means: { recall: 0.25, precision: 0.25, latencyMs: 56 } },
      { method: 'Dense', count: 1, means: history[1]!.metrics },
      { method: 'Hybrid RRF', count: 0, means: null },
    ])
  })
})

describe('filtering newest-first history', () => {
  it('selects the requested retrieval method', () => {
    expect(filterRuns(history, { ...initialFilters, method: 'Dense' })).toEqual([history[1]])
  })

  it('matches a trimmed substring without case sensitivity', () => {
    expect(filterRuns(history, { ...initialFilters, query: '  aCKuP ' })).toEqual([history[0], history[2]])
  })

  it('selects an exact Top-K', () => {
    expect(filterRuns(history, { ...initialFilters, topK: 3 })).toEqual(history.slice(1))
  })

  it('intersects method, Top-K and query', () => {
    expect(filterRuns(history, { query: 'plan', topK: 3, method: 'BM25' })).toEqual([history[2]])
  })

  it('returns no records or means when filters conflict', () => {
    const matches = filterRuns(history, { query: 'plan', topK: 3, method: 'Dense' })
    expect(matches).toEqual([])
    expect(summarize(matches).means).toBeNull()
  })

  it('retains the source order when two runs share a timestamp', () => {
    const tied = history.map(record => ({ ...record, createdAt: history[0]!.createdAt }))
    expect(filterRuns(tied, initialFilters).map(record => record.id)).toEqual(['3', '2', '1'])
  })

  it('does not change the source array or its records', () => {
    const original = structuredClone(history)
    const frozen = Object.freeze([...history])
    groupByMethod(frozen)
    summarize(frozen)
    filterRuns(frozen, { ...initialFilters, topK: 3 })
    expect(frozen).toEqual(original)
  })
})
