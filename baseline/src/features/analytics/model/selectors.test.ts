import { describe, expect, it } from 'vitest'
import { createAppStore } from '../../../app/store'
import { loadDemoDocuments } from '../../../mocks/demoDocuments'
import { createMockDocumentsApi } from '../../../mocks/documentsApi'
import { createMockExperimentsApi } from '../../../mocks/experimentsApi'
import type { ExperimentConfig } from '../../experiments/state'
import { runExperiment } from '../../experiments/testing'
import { deleteDocument, loadDocuments } from '../../knowledge-base/testing'
import { initialFilters, selectAnalytics, selectTopKs } from './analytics'

const config: ExperimentConfig = {
  query: 'Connection pool', topK: 2, method: 'Dense', documentIds: ['demo-1', 'demo-2'],
}

async function setup() {
  const { dispatch, getState } = createAppStore(createMockDocumentsApi(loadDemoDocuments, 0), createMockExperimentsApi(0))
  await dispatch(loadDocuments())
  return {
    dispatch, getState,
    read: () => selectAnalytics(getState(), initialFilters),
  }
}

describe('analytics derived from the app store', () => {
  it('updates after fulfillment and caches the same result while pending', async () => {
    const { dispatch, read } = await setup()
    const before = read()
    expect(before.hasHistory).toBe(false)
    const pending = dispatch(runExperiment({ config }))
    expect(read()).toBe(before)
    await pending
    const after = read()
    expect(after.hasHistory).toBe(true)
    expect(after.overview).toEqual({ count: 1, means: after.runs[0]!.metrics })
    expect(after.groups.find(group => group.method === 'Dense')?.count).toBe(1)
    expect(read()).toBe(after)
  })

  it('preserves the summary on rejection and counts the successful retry exactly once', async () => {
    const { dispatch, read } = await setup()
    await dispatch(runExperiment({ config }))
    const before = read()
    const result = await dispatch(runExperiment({ config, simulateFailure: true }))
    expect(runExperiment.rejected.match(result)).toBe(true)
    expect(read()).toBe(before)
    await dispatch(runExperiment({ config }))
    expect(read().overview.count).toBe(2)
    expect(read().runs[1]).toBe(before.runs[0])
  })

  it('updates a filtered view, keeps choices sorted and distinguishes no matches from no history', async () => {
    const { dispatch, getState } = await setup()
    const filters = { ...initialFilters, topK: 1 }
    await dispatch(runExperiment({ config }))
    expect(selectAnalytics(getState(), filters)).toMatchObject({ hasHistory: true, runs: [] })
    await dispatch(runExperiment({ config: { ...config, topK: 1 } }))
    await dispatch(runExperiment({ config }))
    expect(selectTopKs(getState())).toEqual([1, 2])
    const view = selectAnalytics(getState(), filters)
    expect(view.overview.count).toBe(1)
    expect(view.groups.map(group => group.count)).toEqual([0, 1, 0])
    expect(view.runs[0]?.config.topK).toBe(1)
  })

  it('does not recompute or lose historical metrics after document deletion', async () => {
    const { dispatch, read } = await setup()
    await dispatch(runExperiment({ config }))
    const before = read()
    await dispatch(deleteDocument('demo-1')).unwrap()
    expect(read()).toBe(before)
    expect(read().overview.count).toBe(1)
  })
})
