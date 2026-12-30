import { useCallback, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Copy, Library } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { Dialog } from '../../../shared/ui/Dialog'
import { Wave } from '../../../shared/ui/Wave'
import { LoadFeedback, useKnowledgeBase } from '../../knowledge-base'
import { ExperimentForm } from '../components/ExperimentForm'
import { LatestResult, ResultDetails, RunFailure, RunHistory } from '../components/Results'
import { reuseConfig, validateConfig, type ExperimentConfig } from '../model/experiment'
import {
  runExperiment, selectFailedConfig, selectHistory, selectLatest, selectRunError, selectRunStatus,
} from '../model/experimentsSlice'
import '../experiments.css'

export function ExperimentsContainer() {
  const dispatch = useAppDispatch()
  const knowledge = useKnowledgeBase()
  const { documents } = knowledge
  const history = useAppSelector(selectHistory)
  const latest = useAppSelector(selectLatest)
  const status = useAppSelector(selectRunStatus)
  const failed = useAppSelector(selectFailedConfig)
  const error = useAppSelector(selectRunError)
  const [draft, setDraft] = useState<ExperimentConfig | null>(null)
  const [simulate, setSimulate] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [warning, setWarning] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const results = useRef<HTMLDivElement>(null)
  const formArea = useRef<HTMLDivElement>(null)

  const busy = status === 'pending'
  const openRun = history.find(run => run.id === openId)
  const defaults = useMemo<ExperimentConfig>(() => ({
    query: '', method: 'BM25', topK: Math.min(3, documents.length), documentIds: documents.map(doc => doc.id),
  }), [documents])
  const config = draft ?? defaults
  const change = useCallback((patch: Partial<ExperimentConfig>) => {
    setDraft(previous => ({ ...(previous ?? defaults), ...patch }))
  }, [defaults])
  const errors = validateConfig(config, documents)

  function reuse(previous: ExperimentConfig) {
    const restored = reuseConfig(previous, documents)
    setDraft(restored.draft)
    setSubmitted(true)
    setSimulate(false)
    setWarning(restored.missing
      ? `Removed unavailable documents (${restored.missing}). Check the selection and Top-K before running.` : '')
    setOpenId(null)
    requestAnimationFrame(() => formArea.current?.querySelector('input')?.focus())
  }

  async function execute(input: ExperimentConfig, simulateFailure: boolean) {
    setDraft(input)
    setSubmitted(true)
    setSimulate(false)
    setWarning('')
    const response = await dispatch(runExperiment({ config: input, simulateFailure }))
    requestAnimationFrame(() => {
      if (runExperiment.fulfilled.match(response)) {
        results.current?.querySelector('section')?.scrollIntoView({ block: 'nearest' })
      } else {
        formArea.current?.querySelector('div[role="alert"]')?.scrollIntoView({ block: 'nearest' })
      }
    })
  }

  function submit() {
    setSubmitted(true)
    if (Object.keys(errors).length) {
      requestAnimationFrame(() => formArea.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
      return
    }
    void execute(config, simulate)
  }

  const ready = knowledge.status === 'succeeded' && documents.length > 0
  return (
    <>
      <div className="hero">
        <Wave />
        <h1>Experiments</h1>
        <p>Configure and run a simulated retrieval experiment.</p>
      </div>
      <div className="experiments-grid">
        <div ref={formArea} className="grid min-w-0 gap-4">
          {knowledge.status !== 'succeeded' ?
            <LoadFeedback error={knowledge.error} onRetry={knowledge.reload} /> :
            !documents.length ?
              <section className="panel feedback">
                <Library className="text-accent" />
                <h2>No documents available</h2>
                <p>Add a document to configure a new experiment.</p>
                <Link className="button" to="/knowledge-base">Open Knowledge Base</Link>
              </section> :
              <ExperimentForm documents={documents} draft={config} busy={busy} errors={submitted ? errors : {}}
                warning={warning} simulate={simulate} onSimulate={setSimulate}
                onChange={change} onRun={submit} />}
          {ready && failed && error && <RunFailure query={failed.query} error={error}
            stale={!!validateConfig(failed, documents).documentIds}
            onRetry={() => execute(failed, false)} onEdit={() => reuse(failed)} />}
        </div>
        <div ref={results} className="grid min-w-0 gap-5">
          <span className="sr-only" role="status">
            {busy ? 'Running experiment' : status === 'succeeded' ? 'Simulation complete. Latest result updated.' : ''}
          </span>
          <LatestResult latest={latest} pending={busy} />
          <RunHistory history={history} onOpen={run => setOpenId(run.id)} />
        </div>
      </div>
      {openRun && <Dialog title="Simulated experiment" onClose={() => setOpenId(null)}>
        <ResultDetails run={openRun} historical />
        <button className="button primary mt-4 w-full" disabled={!ready || busy} onClick={() => reuse(openRun.config)}>
          <Copy size={16} />Reuse configuration
        </button>
      </Dialog>}
    </>
  )
}
