import { memo, useMemo } from 'react'
import { FileText, Layers, LoaderCircle, Minus, Network, Play, Plus, SlidersHorizontal, TextSearch } from 'lucide-react'
import type { KnowledgeDocument } from '../../knowledge-base/state'
import { maxTopK, methods, type ConfigErrors, type ExperimentConfig } from '../model/experiment'

const descriptions = {
  BM25: { icon: TextSearch, label: 'Keyword search' },
  Dense: { icon: Network, label: 'Semantic search' },
  'Hybrid RRF': { icon: Layers, label: 'Rank fusion' },
}

interface Props {
  documents: readonly KnowledgeDocument[]
  draft: ExperimentConfig
  errors: ConfigErrors
  warning: string
  busy: boolean
  simulate: boolean
  onSimulate: (value: boolean) => void
  onChange: (patch: Partial<ExperimentConfig>) => void
  onRun: () => void
}

interface SelectionProps extends Pick<Props, 'documents' | 'onChange'> {
  documentIds: readonly string[]
  error?: string
}

const DocumentSelection = memo(function DocumentSelection({
  documents, documentIds, error, onChange,
}: SelectionProps) {
  const selected = useMemo(() => new Set(documentIds), [documentIds])
  const allSelected = documentIds.length === documents.length
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h3 id="selection" className="font-medium">Documents</h3>
        <span className="text-xs text-muted">{documentIds.length} of {documents.length} selected</span>
        <button type="button" className="ml-auto text-xs font-medium text-accent hover:underline"
          onClick={() => onChange({ documentIds: allSelected ? [] : documents.map(doc => doc.id) })}>
          {allSelected ? 'Clear all' : 'Select all'}
        </button>
      </div>
      <div className="document-options" role="group" aria-labelledby="selection"
        tabIndex={-1} aria-invalid={!!error}>
        {documents.map(doc => (
          <label key={doc.id}>
            <input type="checkbox" checked={selected.has(doc.id)}
              onChange={e => onChange({ documentIds: e.target.checked
                ? [...documentIds, doc.id] : documentIds.filter(id => id !== doc.id) })} />
            <FileText size={15} className="text-muted" />
            <span className="wrap-anywhere">{doc.title}</span>
          </label>
        ))}
      </div>
      {error && <small role="alert">{error}</small>}
    </div>
  )
})

export function ExperimentForm({
  documents, draft, errors, warning, busy, simulate, onSimulate, onChange, onRun,
}: Props) {
  const { documentIds, topK } = draft
  return (
    <form className="panel experiment-form" noValidate onSubmit={event => { event.preventDefault(); onRun() }}>
      <h2 className="experiment-heading"><SlidersHorizontal />Configuration</h2>
      <fieldset disabled={busy} className="grid min-w-0 gap-5">
        {warning && <p role="status" className="text-amber-300">{warning}</p>}
        <label>Retrieval query
          <input id="query" required type="text" placeholder="How do I resolve connection timeouts?"
            value={draft.query} aria-invalid={!!errors.query} onChange={e => onChange({ query: e.target.value })} />
          {errors.query && <small role="alert">{errors.query}</small>}
        </label>
        <fieldset className="min-w-0">
          <legend className="mb-2 font-medium">Retrieval method</legend>
          <div className="methods">
            {methods.map(method => {
              const { icon: Icon, label } = descriptions[method]
              return (
                <label key={method}>
                  <input name="method" type="radio" className="sr-only" value={method}
                    checked={draft.method === method} onChange={() => onChange({ method })} />
                  <Icon size={18} />
                  {method}
                  <span>{label}</span>
                </label>
              )
            })}
          </div>
          {errors.method && <small role="alert">{errors.method}</small>}
        </fieldset>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="top-k" className="gap-0.5">Top-K
              <span className="text-xs font-normal text-muted">Number of results (1–{maxTopK})</span>
            </label>
            <div className="stepper">
              <button type="button" aria-label="Decrease Top-K" disabled={!Number.isFinite(topK) || topK <= 1}
                onClick={() => onChange({ topK: topK - 1 })}><Minus size={15} /></button>
              <input id="top-k" type="number" min="1" max={maxTopK} value={Number.isNaN(topK) ? '' : topK}
                aria-invalid={!!errors.topK} onChange={e => onChange({ topK: e.target.valueAsNumber })} />
              <button type="button" aria-label="Increase Top-K" disabled={topK >= maxTopK}
                onClick={() => onChange({ topK: Number.isNaN(topK) ? 1 : topK + 1 })}><Plus size={15} /></button>
            </div>
          </div>
          {errors.topK && <small role="alert">{errors.topK}</small>}
        </div>
        <DocumentSelection documents={documents} documentIds={documentIds}
          error={errors.documentIds} onChange={onChange} />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <label className="flex cursor-pointer items-center text-[13px] font-normal text-muted">
            <input type="checkbox" checked={simulate} onChange={e => onSimulate(e.target.checked)} />
            Simulate failure
          </label>
          <button className="button primary" type="submit">
            {busy ? <><LoaderCircle className="animate-spin" size={16} />Running…</>
              : <><Play size={16} />Run experiment</>}
          </button>
        </div>
      </fieldset>
    </form>
  )
}
