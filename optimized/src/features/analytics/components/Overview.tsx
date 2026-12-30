import { Crosshair, FlaskConical, ScanSearch, Timer } from 'lucide-react'
import type { Analytics } from '../model/analytics'
import { percent, milliseconds } from './format'

export function Overview({ count, means }: Analytics['overview']) {
  const cards = [
    { title: 'Completed runs', Icon: FlaskConical, tone: 'purple', value: count },
    { title: 'Mean Recall@K', Icon: ScanSearch, tone: 'teal', value: means && percent(means.recall) },
    { title: 'Mean Precision@K', Icon: Crosshair, tone: 'blue', value: means && percent(means.precision) },
    { title: 'Mean latency', Icon: Timer, tone: 'amber', value: means && milliseconds(means.latencyMs) },
  ]

  return (
    <dl className="overview" aria-label="Filtered experiment overview" aria-live="polite">
      {cards.map(({ title, Icon, tone, value }) => (
        <div key={title} className="panel">
          <dt><span className={`doc-icon ${tone}`}><Icon size={17} /></span>{title}</dt>
          <dd>{value ?? <span aria-label="Unavailable">—</span>}</dd>
        </div>
      ))}
    </dl>
  )
}
