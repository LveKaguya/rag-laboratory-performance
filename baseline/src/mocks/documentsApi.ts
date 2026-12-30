import { nanoid } from '@reduxjs/toolkit'
import type { DocumentsApi, KnowledgeDocument } from '../features/knowledge-base/state'
import { delay } from '../shared/api/delay'

export function createMockDocumentsApi(load: () => Promise<KnowledgeDocument[]>, latency = 500): DocumentsApi {
  let documents: KnowledgeDocument[] = []
  let initialization: Promise<void> | undefined

  // Share the initial load. Only a failed attempt may replace it on retry.
  function initialize() {
    initialization ??= load().then(rows => {
      documents = rows
    }).catch(error => {
      initialization = undefined
      throw error
    })
    return initialization
  }

  return {
    async list(simulateFailure = false) {
      await delay(latency)
      if (simulateFailure) throw new Error('Simulated API failure. Retry to load your documents.')
      await initialize()
      return [...documents]
    },
    async create(draft) {
      await delay(latency)
      const document = { ...draft, id: nanoid(), createdAt: new Date().toISOString() }
      documents = [document, ...documents]
      return document
    },
    async remove(id) {
      await delay(latency)
      if (!documents.some(doc => doc.id === id)) throw new Error('Document not found.')
      documents = documents.filter(doc => doc.id !== id)
    },
  }
}
