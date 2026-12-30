import { History } from 'lucide-react'
import type { Experiment } from '../../experiments/state'
import { Pagination } from '../../../shared/ui/Pagination'
import { milliseconds, percent } from './format'

const tones = { BM25: 'purple', Dense: 'teal', 'Hybrid RRF': 'blue' }
const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })

interface Props {
  rows: readonly Experiment[]
  page: number
  pages: number
  total: number
  offset: number
  onPage: (page: number) => void
}

export function RecentRuns({ rows, page, pages, total, offset, onPage }: Props) {
  return (
    <section className="panel recent-runs">
      <h2><History />Recent experiments</h2>
      <table aria-label="Recent simulated experiments">
        <thead>
          <tr>
            <th>Query</th><th>Method</th><th>Top-K</th><th>Recall</th><th>Precision</th><th>Latency</th><th>Created</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, config, createdAt, metrics }) => (
            <tr key={id}>
              <td>{config.query}</td>
              <td><span className={`badge ${tones[config.method]}`}>{config.method}</span></td>
              <td data-label="Top-K">{config.topK}</td>
              <td data-label="Recall">{percent(metrics.recall)}</td>
              <td data-label="Precision">{percent(metrics.precision)}</td>
              <td data-label="Latency">{milliseconds(metrics.latencyMs)}</td>
              <td><time dateTime={createdAt}>{date.format(new Date(createdAt))} <span>{time.format(new Date(createdAt))}</span></time></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination page={page} pages={pages} total={total} offset={offset} rowCount={rows.length} item="run" onPage={onPage} />
    </section>
  )
}
