import { useEffect, useState } from 'react'
import { CircleCheck } from 'lucide-react'
import { useAppDispatch } from '../../../app/hooks'
import { useKnowledgeBase } from '../hooks/useKnowledgeBase'
import { useDocumentList } from '../hooks/useDocumentList'
import { validateDraft, type DocumentDraft, type KnowledgeDocument } from '../model/document'
import { requestDocuments } from '../model/knowledgeSlice'
import { Toolbar } from '../components/Toolbar'
import { DocumentTable } from '../components/DocumentTable'
import { AddDialog, DeleteDialog, DetailsDialog } from '../components/DocumentDialogs'
import { EmptyState, LoadFeedback } from '../components/Feedback'
import { Wave } from '../../../shared/ui/Wave'

type Modal = { kind: 'add' } | { kind: 'delete' | 'details'; doc: KnowledgeDocument }

export function KnowledgeBaseContainer() {
  const dispatch = useAppDispatch()
  const { documents, status, error, reload } = useKnowledgeBase()
  const [modal, setModal] = useState<Modal | null>(null)
  const list = useDocumentList(documents)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(timer)
  }, [notice])

  function close() {
    setModal(null)
    if (error) reload()
  }

  async function save(draft: DocumentDraft) {
    const result = await dispatch(requestDocuments({ kind: 'add', draft }))
    if (requestDocuments.fulfilled.match(result)) {
      list.showNewest()
      setModal(null)
      setNotice('Document added')
    }
  }

  async function remove(id: string) {
    const result = await dispatch(requestDocuments({ kind: 'delete', id }))
    if (requestDocuments.fulfilled.match(result)) {
      setModal(null)
      setNotice('Document deleted')
    }
  }

  const actions = { busy: status === 'pending', error, onClose: close }
  return (
    <>
      <div className="hero">
        <Wave />
        <h1>Knowledge Base</h1>
        <p>Manage your documents for retrieval experiments.</p>
      </div>
      {!modal && status !== 'succeeded' ?
        <LoadFeedback error={error} onRetry={reload} /> :
        <>
          <Toolbar {...list.toolbar} onAdd={() => setModal({ kind: 'add' })} />
          <div className="mb-3 flex items-center justify-between gap-2 text-sm text-muted">
            <span role="status">
              <strong className="text-primary">{list.table.rows.length.toLocaleString('en-US')}</strong>
              {' of '}{documents.length.toLocaleString('en-US')} documents
            </span>
            <button className="compact-sort" onClick={list.table.onSort}>
              Date {list.table.ascending ? '↑' : '↓'}
            </button>
          </div>
          {list.table.rows.length ?
            <DocumentTable {...list.table}
              onOpen={doc => setModal({ kind: 'details', doc })}
              onDelete={doc => setModal({ kind: 'delete', doc })} /> :
            <EmptyState filtered={documents.length > 0} onClear={list.clearFilters} />}
        </>}
      {modal?.kind === 'add' && <AddDialog {...actions} onSave={save} validate={validateDraft} />}
      {modal?.kind === 'delete' && <DeleteDialog {...actions} doc={modal.doc} onConfirm={() => remove(modal.doc.id)} />}
      {modal?.kind === 'details' && <DetailsDialog doc={modal.doc} onClose={close} />}
      {notice && status === 'succeeded' && <div className="toast panel" role="status"><CircleCheck size={18} />{notice}</div>}
    </>
  )
}
