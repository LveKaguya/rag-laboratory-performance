import { Activity, ChevronRight, FlaskConical, History, RotateCcw } from 'lucide-react'
import type { Experiment } from '../model/experiment'

const dateTime = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit',
})

function ResultHeading({ history = false }: { history?: boolean }) {
  return (
    <h2 className="experiment-heading">
      {history ? <><History />Run history</> : <><Activity />Latest result</>}
      <span className="badge purple ml-auto">Simulated</span>
    </h2>
  )
}

export function ResultDetails({ run, historical = false }: { run: Experiment; historical?: boolean }) {
  const { config, metrics, hits, titles } = run
  return (
    <div className="result-details">
      <h3 className="font-medium wrap-anywhere">{config.query}</h3>
      <p className="mt-1 text-xs leading-5 text-muted">
        {config.method} · Top-{config.topK} · <time dateTime={run.createdAt}>{dateTime.format(new Date(run.createdAt))}</time>
      </p>
      {historical &&
        <details className="mt-2 text-[13px]">
          <summary className="cursor-pointer text-accent">Selected documents ({config.documentIds.length})</summary>
          <ul className="mt-2 list-inside list-disc wrap-anywhere text-muted">
            {config.documentIds.map(id => <li key={id}>{titles[id]}</li>)}
          </ul>
        </details>}
      <dl className="metrics">
        <div><dt>Recall@{config.topK}</dt><dd>{(metrics.recall * 100).toFixed(1)}%</dd></div>
        <div><dt>Precision@{config.topK}</dt><dd>{(metrics.precision * 100).toFixed(1)}%</dd></div>
        <div><dt>Latency</dt><dd>{metrics.latencyMs} ms</dd></div>
      </dl>
      <p className="text-xs text-muted">Simulated scores, relevance labels and latency.</p>
      <div className="mt-5 mb-2 flex justify-between text-xs text-muted">
        <span>Ranked documents</span><span>Score</span>
      </div>
      <ol className={historical ? '' : 'max-h-72 overflow-auto'} tabIndex={historical ? undefined : 0} aria-label="Ranked documents">
        {hits.map(({ documentId, excerpt, score }, index) => (
          <li key={documentId} className="flex items-start gap-2.5 border-t border-line py-3 text-[13px]">
            <span className="badge purple">{index + 1}</span>
            <div className="flex-1 wrap-anywhere">
              <p className="font-medium">{titles[documentId]}</p>
              <p className="mt-1 text-xs leading-5 text-muted">{excerpt}</p>
            </div>
            <span className="text-accent tabular-nums">{score.toFixed(3)}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function LatestResult({ latest, pending }: { latest?: Experiment; pending: boolean }) {
  return (
    <section className="panel experiment-panel">
      <ResultHeading />
      {latest ? <ResultDetails key={latest.id} run={latest} /> :
        <div className="result-empty">
          <FlaskConical size={32} />
          <h3>{pending ? 'Running simulation…' : 'No results yet'}</h3>
          <p>{pending ? 'Preparing simulated hits and metrics.' : 'Run an experiment to see ranked documents, recall, precision and latency.'}</p>
        </div>}
    </section>
  )
}

interface HistoryProps {
  history: readonly Experiment[]
  onOpen: (run: Experiment) => void
}

export function RunHistory({ history, onOpen }: HistoryProps) {
  return (
    <section className="panel experiment-panel">
      <ResultHeading history />
      {!history.length ? <p className="py-6 text-center text-[13px] text-muted">Completed runs will appear here.</p> :
        <ol key={history[0]?.id} className="max-h-80 divide-y divide-line overflow-auto">
          {history.map(run => (
            <li key={run.id}>
              <button className="flex w-full items-center gap-3 rounded-md py-3 text-left hover:text-accent"
                onClick={() => onOpen(run)}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{run.config.query}</span>
                  <span className="text-xs text-muted">{run.config.method} · Top-{run.config.topK} · {dateTime.format(new Date(run.createdAt))}</span>
                </span>
                <ChevronRight size={17} />
              </button>
            </li>
          ))}
        </ol>}
    </section>
  )
}

interface FailureProps {
  error: string
  query: string
  stale: boolean
  onRetry: () => void
  onEdit: () => void
}

export function RunFailure({ error, query, stale, onRetry, onEdit }: FailureProps) {
  return (
    <div className="panel border-rose-400/30 p-4" role="alert">
      <p className="font-medium wrap-anywhere text-rose-300">Run failed for “{query}”</p>
      <p className="mt-1 text-muted">{stale ? 'The selection has changed. Review the remaining documents before running again.' : error}</p>
      <button className="button mt-3" onClick={stale ? onEdit : onRetry}>
        <RotateCcw size={15} />{stale ? 'Review configuration' : 'Retry'}
      </button>
    </div>
  )
}
