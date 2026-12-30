// Store integration tests can arrange a collection without exposing writes through state.ts.
import { requestDocuments } from './model/knowledgeSlice'

export const loadDocuments = () => requestDocuments({ kind: 'load' })
export const deleteDocument = (id: string) => requestDocuments({ kind: 'delete', id })
