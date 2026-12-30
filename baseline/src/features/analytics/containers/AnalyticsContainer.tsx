import { lazy, Suspense, useState } from 'react'
import { ArrowRight, FileSearch, FlaskConical, Info } from 'lucide-react'
import { Link } from 'react-router'
import { useAppSelector } from '../../../app/hooks'
import { usePagination } from '../../../shared/hooks/usePagination'
import { Wave } from '../../../shared/ui/Wave'
import { selectRunStatus, type Experiment } from '../../experiments/state'
import { FilterBar } from '../components/FilterBar'
import { Overview } from '../components/Overview'
import { RecentRuns } from '../components/RecentRuns'
import { initialFilters, selectAnalytics, selectTopKs, type Filters } from '../model/analytics'
import '../analytics.css'

const Charts = lazy(() => import('../components/Charts'))

export function AnalyticsContainer() {
  const [filters, setFilters] = useState(initialFilters)
  const [metric, setMetric] = useState<keyof Experiment['metrics']>('recall')
  const { hasHistory, runs, overview, groups } = useAppSelector(state => selectAnalytics(state, filters))
  const topKs = useAppSelector(selectTopKs)
  const pending = useAppSelector(selectRunStatus) === 'pending'
  const { page, pages, rows, offset, setPage } = usePagination(runs, 5)

  function changeFilters(next: Filters) {
    setFilters(next)
    setPage(1)
  }

  return (
    <div className="analytics">
      <div className="hero">
        <Wave />
        <div className="flex flex-wrap items-center gap-3">
          <h1>Dashboard</h1>
          <span className="badge purple">Simulated data</span>
        </div>
        <p>Explore results from completed experiments.</p>
      </div>
      {pending && <p className="mb-4 text-accent" role="status">An experiment is running. Results will update when it finishes.</p>}
      {hasHistory && <FilterBar filters={filters} topKs={topKs} onChange={changeFilters}
        onReset={() => changeFilters(initialFilters)} />}
      <Overview {...overview} />
      {!hasHistory ?
        <section className="panel feedback">
          <FlaskConical className="size-16 rounded-full bg-violet-500/10 p-4 text-accent" />
          <h2>No completed experiments yet</h2>
          <p className="max-w-sm">Run a simulated experiment to see method comparisons and the distribution of your runs.</p>
          <Link to="/experiments" className="button primary">Open Experiments<ArrowRight size={16} /></Link>
        </section> :
        !runs.length ?
          <section className="panel feedback" role="status">
            <FileSearch className="text-accent" />
            <h2>No matching experiments</h2>
            <p>Change the query, method or Top-K, or reset the filters above.</p>
          </section> :
          <>
            <Suspense fallback={null}>
              <Charts groups={groups} total={overview.count} metric={metric} onMetric={setMetric} />
            </Suspense>
            <p className="my-4 flex items-start gap-2 text-[13px] leading-5 text-muted">
              <Info size={15} className="mt-0.5" />
              These simulated averages may mix queries, document selections and Top-K values. They describe your runs and cannot establish which method performs best.
            </p>
            <RecentRuns rows={rows} total={overview.count} page={page} pages={pages} offset={offset} onPage={setPage} />
          </>}
    </div>
  )
}
