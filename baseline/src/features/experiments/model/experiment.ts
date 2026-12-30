export const methods = ['BM25', 'Dense', 'Hybrid RRF'] as const
export type Method = typeof methods[number]
export const maxTopK = 10

export interface ExperimentConfig {
  query: string
  method: Method
  topK: number
  documentIds: string[]
}

export interface Experiment {
  id: string
  createdAt: string
  config: ExperimentConfig
  titles: Record<string, string>
  hits: { documentId: string; excerpt: string; score: number }[]
  metrics: { recall: number; precision: number; latencyMs: number }
}

export type ConfigErrors = Partial<Record<keyof ExperimentConfig, string>>

export function validateConfig(config: ExperimentConfig, available: readonly { id: string }[]) {
  const errors: ConfigErrors = {}
  const { query, method, topK, documentIds } = config
  const ids = new Set(available.map(doc => doc.id))
  if (!query.trim()) errors.query = 'Enter a retrieval query.'
  if (!methods.includes(method)) errors.method = 'Choose a supported retrieval method.'
  if (documentIds.length === 0) errors.documentIds = 'Select at least one document.'
  else if (documentIds.some(id => !ids.has(id))) errors.documentIds = 'Some documents are no longer available.'
  else if (new Set(documentIds).size !== documentIds.length) errors.documentIds = 'Select each document only once.'
  if (!Number.isInteger(topK) || topK < 1 || topK > maxTopK) {
    errors.topK = `Enter a whole number from 1 to ${maxTopK}.`
  } else if (documentIds.length && topK > documentIds.length) {
    errors.topK = 'Top-K cannot exceed the number of selected documents.'
  }
  return errors
}

export function reuseConfig(config: ExperimentConfig, available: readonly { id: string }[]) {
  const ids = new Set(available.map(doc => doc.id))
  const documentIds = config.documentIds.filter(id => ids.has(id))
  return { draft: { ...config, documentIds }, missing: config.documentIds.length - documentIds.length }
}
