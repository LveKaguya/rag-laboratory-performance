export const documentTypes = ['Documentation', 'Troubleshooting Guide', 'FAQ', 'Release Notes'] as const
export type DocumentType = (typeof documentTypes)[number]

export interface DocumentDraft {
  title: string
  type: DocumentType
  source: string
  content: string
}

export interface KnowledgeDocument extends DocumentDraft {
  id: string
  createdAt: string
}

export function cleanDraft(draft: DocumentDraft): DocumentDraft {
  return {
    ...draft,
    title: draft.title.trim(),
    source: draft.source.trim(),
    content: draft.content.trim(),
  }
}

export function validateDraft(draft: DocumentDraft) {
  const errors: Partial<Record<keyof DocumentDraft, string>> = {}
  const { title, source, content } = cleanDraft(draft)
  if (!documentTypes.includes(draft.type)) errors.type = 'Choose a supported document type.'
  if (!title) errors.title = 'Enter a title.'
  if (!source) errors.source = 'Enter a source.'
  if (!content) errors.content = 'Enter the document content.'
  return errors
}

export function filterDocuments(
  documents: KnowledgeDocument[], query: string, type: DocumentType | 'All',
) {
  const term = query.trim().toLowerCase()
  return documents.filter(doc =>
    (type === 'All' || type === doc.type) &&
    (doc.title.toLowerCase().includes(term) || doc.content.toLowerCase().includes(term)),
  )
}

export function sortByDate(documents: readonly KnowledgeDocument[], ascending: boolean) {
  // Preserve the cached matches and their original order for ties in both directions.
  const direction = ascending ? 1 : -1
  return [...documents].sort((a, b) => direction * a.createdAt.localeCompare(b.createdAt))
}
