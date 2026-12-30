import { useCallback, useEffect, useRef, useState } from 'react'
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
  const { toolbar, table, showNewest, clearFilters } = useDocumentList(documents)
  const count = useRef<HTMLSpanElement>(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(timer)
  }, [notice])

  const add = useCallback(() => setModal({ kind: 'add' }), [])
  const open = useCallback((doc: KnowledgeDocument) => setModal({ kind: 'details', doc }), [])
  const confirmDelete = useCallback((doc: KnowledgeDocument) => setModal({ kind: 'delete', doc }), [])

  const close = useCallback(() => {
    setModal(null)
    if (error) reload()
  }, [error, reload])

  const save = useCallback(async (draft: DocumentDraft) => {
    const result = await dispatch(requestDocuments({ kind: 'add', draft }))
    if (requestDocuments.fulfilled.match(result)) {
      showNewest()
      setModal(null)
      setNotice('Document added')
    }
  }, [dispatch, showNewest])

  const { viewport } = table
  const focusAfterDelete = useRef(false)
  useEffect(() => {
    if (modal || !focusAfterDelete.current) return
    // The original delete button no longer exists when the dialog closes.
    focusAfterDelete.current = false
    const target = viewport.current ?? count.current
    target?.focus({ preventScroll: true })
  }, [modal, viewport])

  const remove = useCallback(async (id: string) => {
    const result = await dispatch(requestDocuments({ kind: 'delete', id }))
    if (requestDocuments.fulfilled.match(result)) {
      focusAfterDelete.current = true
      setModal(null)
      setNotice('Document deleted')
    }
  }, [dispatch])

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
          <Toolbar {...toolbar} onAdd={add} />
          <div className="mb-3 flex items-center justify-between gap-2 text-sm text-muted">
            <span ref={count} tabIndex={-1} role="status">
              <strong className="text-primary">{table.rows.length.toLocaleString('en-US')}</strong>
              {' of '}{documents.length.toLocaleString('en-US')} documents
            </span>
            <button className="compact-sort" onClick={table.onSort}>
              Date {table.ascending ? '↑' : '↓'}
            </button>
          </div>
          {table.rows.length ?
            <DocumentTable {...table} onOpen={open} onDelete={confirmDelete} /> :
            <EmptyState filtered={documents.length > 0} onClear={clearFilters} />}
        </>}
      {modal?.kind === 'add' && <AddDialog {...actions} onSave={save} validate={validateDraft} />}
      {modal?.kind === 'delete' && <DeleteDialog {...actions} doc={modal.doc} onConfirm={remove} />}
      {modal?.kind === 'details' && <DetailsDialog doc={modal.doc} onClose={close} />}
      {notice && status === 'succeeded' && <div className="toast panel" role="status"><CircleCheck size={18} />{notice}</div>}
    </>
  )
}
