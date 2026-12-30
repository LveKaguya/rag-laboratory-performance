import { FailureButton } from '../components/Feedback'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { requestDocuments, selectStatus } from '../model/knowledgeSlice'

export function FailureControl({ onSimulate }: { onSimulate: () => void }) {
  const dispatch = useAppDispatch()
  const status = useAppSelector(selectStatus)

  function simulate() {
    onSimulate()
    dispatch(requestDocuments({ kind: 'load', simulateFailure: true }))
  }

  return <FailureButton disabled={status !== 'succeeded'} onClick={simulate} />
}
