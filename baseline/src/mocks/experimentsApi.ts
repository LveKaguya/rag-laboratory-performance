import { nanoid } from '@reduxjs/toolkit'
import type { ExperimentsApi } from '../features/experiments/state'
import { delay } from '../shared/api/delay'

// A repeatable source of synthetic numbers. No text matching or retrieval takes place.
function hash(...parts: string[]) {
  let value = 2166136261
  for (const char of JSON.stringify(parts)) {
    value = Math.imul(value ^ char.charCodeAt(0), 16777619)
  }
  return value >>> 0
}

export function createMockExperimentsApi(delayMs = 950): ExperimentsApi {
  return {
    async run(config, documents, simulateFailure = false) {
      await delay(delayMs)
      if (simulateFailure) throw new Error('Simulated execution failure. Retry this configuration to continue.')

      const { query, method, documentIds, topK } = config
      const selected = documents.filter(doc => documentIds.includes(doc.id))
      const titles = Object.fromEntries(selected.map(doc => [doc.id, doc.title]))
      // Independent synthetic labels keep the relevant set identical across methods.
      const relevant = new Set(selected.filter(doc => hash(query, doc.id) % 3 === 0).map(doc => doc.id))
      const hits = selected.map(doc => ({
        documentId: doc.id,
        excerpt: doc.content.length > 150 ? doc.content.slice(0, 150) + '…' : doc.content,
        score: (hash(query, method, doc.id) % 1001) / 1000,
      })).sort((a, b) => b.score - a.score || a.documentId.localeCompare(b.documentId, 'en')).slice(0, topK)

      const matches = hits.filter(hit => relevant.has(hit.documentId)).length
      return {
        id: nanoid(),
        createdAt: new Date().toISOString(),
        config,
        titles,
        hits,
        metrics: {
          recall: relevant.size ? matches / relevant.size : 0,
          precision: hits.length ? matches / hits.length : 0,
          latencyMs: 25 + hash(query, method, String(topK), ...[...documentIds].sort()) % 226,
        },
      }
    },
  }
}
