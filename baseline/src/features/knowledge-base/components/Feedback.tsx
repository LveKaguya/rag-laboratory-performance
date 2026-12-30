import { CircleAlert, FileSearch, LoaderCircle, RotateCw, Zap } from 'lucide-react'

export function LoadFeedback({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  return (
    <div className="panel feedback" role={error ? 'alert' : 'status'}>
      {error ? <>
        <CircleAlert className="text-rose-400" />
        <h2>Couldn’t load documents</h2>
        <p>{error}</p>
        <button className="button" onClick={onRetry}><RotateCw size={16} />Retry</button>
      </> : <><LoaderCircle className="animate-spin text-accent" />Loading documents…</>}
    </div>
  )
}

export function EmptyState({ filtered, onClear }: { filtered: boolean; onClear: () => void }) {
  return (
    <div className="panel feedback" role="status">
      <FileSearch className="text-accent" />
      <h2>{filtered ? 'No matching documents' : 'No documents yet'}</h2>
      {filtered ? <button className="button" onClick={onClear}>Clear filters</button>
        : <p>Add a document to start your knowledge base.</p>}
    </div>
  )
}

export function FailureButton({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  return (
    <button className="button mt-4 w-full" disabled={disabled} onClick={onClick}>
      <Zap size={15} /> Simulate API failure
    </button>
  )
}
