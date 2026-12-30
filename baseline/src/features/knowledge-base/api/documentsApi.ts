import type { DocumentDraft, KnowledgeDocument } from '../model/document'

export interface DocumentsApi {
  list(simulateFailure?: boolean): Promise<KnowledgeDocument[]>
  create(draft: DocumentDraft): Promise<KnowledgeDocument>
  remove(id: string): Promise<void>
}
