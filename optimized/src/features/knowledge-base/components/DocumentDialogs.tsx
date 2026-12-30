import { useState } from 'react'
import { Dialog } from '../../../shared/ui/Dialog'
import { documentTypes, type DocumentDraft, type KnowledgeDocument } from '../model/document'
import { TypeBadge } from './DocumentTable'

interface ActionProps {
  busy: boolean
  error: string | null
  onClose: () => void
}

interface FormProps extends ActionProps {
  onSave: (draft: DocumentDraft) => void
  validate: (draft: DocumentDraft) => Partial<Record<keyof DocumentDraft, string>>
}

export function AddDialog({ onSave, busy, validate, error, onClose }: FormProps) {
  const [draft, setDraft] = useState<DocumentDraft>({
    title: '', source: '', content: '', type: 'Documentation',
  })
  const [submitted, setSubmitted] = useState(false)
  const errors = submitted ? validate(draft) : {}

  return (
    <Dialog title="Add document" onClose={onClose} busy={busy}>
      <form noValidate onSubmit={event => {
        event.preventDefault()
        setSubmitted(true)
        if (!Object.keys(validate(draft)).length) onSave(draft)
      }}>
        <fieldset disabled={busy} className="grid gap-4">
          <label>Title
            <input required autoFocus value={draft.title} placeholder="Document title" aria-invalid={!!errors.title}
              onChange={e => setDraft({ ...draft, title: e.target.value })} />
            {errors.title && <small role="alert">{errors.title}</small>}
          </label>
          <label>Document type
            <select aria-invalid={!!errors.type} value={draft.type} onChange={e => setDraft({ ...draft, type: e.target.value as DocumentDraft['type'] })}>
              {documentTypes.map(type => <option key={type}>{type}</option>)}
            </select>
            {errors.type && <small role="alert">{errors.type}</small>}
          </label>
          <label>Source
            <input required value={draft.source} placeholder="Source name or URL" aria-invalid={!!errors.source}
              onChange={e => setDraft({ ...draft, source: e.target.value })} />
            {errors.source && <small role="alert">{errors.source}</small>}
          </label>
          <label>Content
            <textarea required rows={5} value={draft.content} placeholder="Paste or write the document content" aria-invalid={!!errors.content}
              onChange={e => setDraft({ ...draft, content: e.target.value })} />
            {errors.content && <small role="alert">{errors.content}</small>}
          </label>
          {error && <p role="alert">{error}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" className="button" onClick={onClose}>Cancel</button>
            <button className="button primary">{busy ? 'Saving…' : error ? 'Retry' : 'Add document'}</button>
          </div>
        </fieldset>
      </form>
    </Dialog>
  )
}

interface DocumentProps {
  doc: KnowledgeDocument
  onClose: () => void
}

export function DeleteDialog({ doc, busy, onClose, error, onConfirm }: ActionProps & DocumentProps & { onConfirm: (id: string) => void }) {
  return (
    <Dialog title="Delete document?" onClose={onClose} busy={busy}>
      <p className="wrap-anywhere text-muted">“{doc.title}” will be removed from this knowledge base. This action cannot be undone.</p>
      {error && <p role="alert">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button className="button" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="button danger" disabled={busy} onClick={() => onConfirm(doc.id)}>
          {busy ? 'Deleting…' : error ? 'Retry' : 'Delete document'}
        </button>
      </div>
    </Dialog>
  )
}

export function DetailsDialog({ doc, onClose }: DocumentProps) {
  return (
    <Dialog title={doc.title} onClose={onClose}>
      <div className="flex flex-wrap items-center gap-3 text-sm wrap-anywhere text-muted">
        <TypeBadge type={doc.type} /> {doc.source} · {doc.createdAt.slice(0, 10)}
      </div>
      <p className="mt-6 leading-relaxed whitespace-pre-wrap wrap-anywhere">{doc.content}</p>
    </Dialog>
  )
}
