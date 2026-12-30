import type { KnowledgeDocument } from '../features/knowledge-base/state'

const corpusPath = '/data/postgresql-17.5/documents.json'
const importedTypes = new Set(['Documentation', 'Troubleshooting Guide', 'Release Notes'])

function isPassage(value: unknown): value is KnowledgeDocument {
  if (!value || typeof value !== 'object' || Object.keys(value).length !== 6) return false
  const { id, title, content, type, source, createdAt } = value as Record<string, unknown>
  if (typeof id !== 'string' || !/^pg175-[a-f0-9]{16}$/.test(id) ||
      typeof title !== 'string' || !title.trim() || typeof content !== 'string' || !content.trim() ||
      typeof type !== 'string' || !importedTypes.has(type) ||
      typeof source !== 'string' || !URL.canParse(source) ||
      typeof createdAt !== 'string' || !Number.isFinite(Date.parse(createdAt)) ||
      new Date(createdAt).toISOString().replace('.000Z', 'Z') !== createdAt) return false

  const url = new URL(source)
  return url.origin === 'https://www.postgresql.org' && !url.username && !url.password &&
    url.pathname.startsWith('/docs/17/')
}

export function validateCorpus(data: unknown): KnowledgeDocument[] {
  if (!Array.isArray(data) || data.length !== 3000) {
    throw new Error('Expected 3,000 PostgreSQL 17.5 passages.')
  }
  const ids = new Set<string>()
  const bodies = new Set<string>()
  return data.map((row, index) => {
    if (!isPassage(row) || ids.has(row.id) || bodies.has(row.content)) {
      throw new Error(`Invalid or duplicate PostgreSQL passage at row ${index + 1}.`)
    }
    ids.add(row.id)
    bodies.add(row.content)
    return row
  })
}

export async function loadPostgresDocuments() {
  const response = await fetch(corpusPath, { mode: 'same-origin', redirect: 'error' })
  if (!response.ok) throw new Error(`PostgreSQL document request failed (HTTP ${response.status}).`)
  let data: unknown
  try {
    data = await response.json()
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Check that documents.json is available and contains valid PostgreSQL document data.', { cause: error })
    }
    throw error
  }
  return validateCorpus(data)
}
