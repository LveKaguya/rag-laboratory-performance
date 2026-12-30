import { useCallback, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { requestDocuments, selectDocuments, selectError, selectStatus } from '../model/knowledgeSlice'

export function useKnowledgeBase() {
  const dispatch = useAppDispatch()
  const documents = useAppSelector(selectDocuments)
  const status = useAppSelector(selectStatus)
  const error = useAppSelector(selectError)

  useEffect(() => {
    if (status === 'idle') dispatch(requestDocuments({ kind: 'load' }))
  }, [status, dispatch])

  const reload = useCallback(() => dispatch(requestDocuments({ kind: 'load' })), [dispatch])
  return { documents, status, error, reload }
}
