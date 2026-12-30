import { createSelector } from '@reduxjs/toolkit'
import { methods, selectHistory, type Experiment, type Method } from '../../experiments/state'

export interface Filters {
  method: Method | 'All'
  topK: number | null
  query: string
}

export const initialFilters: Filters = { method: 'All', topK: null, query: '' }

export function filterRuns(history: readonly Experiment[], filters: Filters) {
  const query = filters.query.trim().toLowerCase()
  // History already has the authoritative newest-first order, including timestamp ties.
  return history.filter(({ config }) =>
    (filters.method === 'All' || config.method === filters.method) &&
    (filters.topK === null || config.topK === filters.topK) &&
    config.query.toLowerCase().includes(query),
  )
}

export function summarize(runs: readonly Experiment[]) {
  const count = runs.length
  if (!count) return { count, means: null }

  let recall = 0
  let precision = 0
  let latencyMs = 0
  for (const { metrics } of runs) {
    recall += metrics.recall
    precision += metrics.precision
    latencyMs += metrics.latencyMs
  }
  return { count, means: { recall: recall / count, precision: precision / count, latencyMs: latencyMs / count } }
}

export function groupByMethod(runs: readonly Experiment[]) {
  return methods.map(method => ({
    method,
    ...summarize(runs.filter(run => run.config.method === method)),
  }))
}

// Keep all observed K choices available even if another filter removes every match.
export const selectTopKs = createSelector([selectHistory], history =>
  [...new Set(history.map(run => run.config.topK))].sort((a, b) => a - b),
)

export const selectAnalytics = createSelector(
  [selectHistory, (_state, filters: Filters) => filters],
  (history, filters) => {
    const runs = filterRuns(history, filters)
    return {
      hasHistory: history.length > 0,
      runs,
      overview: summarize(runs),
      groups: groupByMethod(runs),
    }
  },
)

export type Analytics = ReturnType<typeof selectAnalytics>
