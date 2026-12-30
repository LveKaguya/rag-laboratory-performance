import { Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartNoAxesColumn, ChartPie } from 'lucide-react'
import type { Experiment, Method } from '../../experiments/state'
import type { Analytics } from '../model/analytics'
import { milliseconds, percent } from './format'

type Metric = keyof Experiment['metrics']

const metrics = {
  recall: 'Mean Recall@K',
  precision: 'Mean Precision@K',
  latencyMs: 'Mean latency',
}
const colors: Record<Method, string> = {
  BM25: '#a489ff', Dense: '#47d5b7', 'Hybrid RRF': '#68aaff',
}
const tooltipStyle = {
  backgroundColor: '#20212e', border: '1px solid #393a4b', borderRadius: 8, fontSize: 13,
}
const runCount = (n: number) => n === 1 ? '1 run' : `${n} runs`

interface Props {
  groups: Analytics['groups']
  total: number
  metric: Metric
  onMetric: (metric: Metric) => void
}

export default function Charts({ groups, total, metric, onMetric }: Props) {
  const latency = metric === 'latencyMs'
  const format = latency ? milliseconds : percent
  const bars = groups.map(({ method, means, count }) => ({
    method, count, fill: colors[method], value: means?.[metric] ?? null,
  }))
  const slices = bars.filter(group => group.count > 0)

  return (
    <div className="dashboard-charts">
      <section className="panel">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2><ChartNoAxesColumn />Method comparison</h2>
          <select aria-label="Comparison metric" value={metric} onChange={e => onMetric(e.target.value as Metric)}>
            {Object.entries(metrics).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
        <div className="mt-5 h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bars} margin={{ left: 0, top: 8, right: 0, bottom: 8 }} title={metrics[metric]}>
              <CartesianGrid vertical={false} stroke="#303140" strokeWidth={1} strokeDasharray="3 4" />
              <XAxis hide dataKey="method" />
              <YAxis width={49} axisLine={false} tickLine={false} tick={{ fill: '#a0a1b2', fontSize: 11 }}
                domain={latency ? [0, 'auto'] : [0, 1]} ticks={latency ? undefined : [0, .25, .5, .75, 1]}
                tickFormatter={n => latency ? `${n} ms` : `${n * 100}%`} />
              <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#edeef7' }} cursor={{ stroke: 'none', fill: '#ffffff06' }}
                formatter={value => [format(Number(value)), metrics[metric]]} isAnimationActive={false} />
              <Bar dataKey="value" maxBarSize={58} radius={[5, 5, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <ul className="bar-labels">
          {bars.map(({ method, count, value }) => (
            <li key={method}>
              <span>{method}</span>
              <strong>{value === null ? 'No data' : format(value)}</strong>
              <span>{runCount(count)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="panel distribution">
        <h2><ChartPie />Run distribution</h2>
        <div className="distribution-body">
          <div className="donut">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart title="Completed runs by retrieval method">
                <Pie data={slices} dataKey="count" nameKey="method" innerRadius="72%" outerRadius="98%"
                  paddingAngle={slices.length > 1 ? 3 : 0} stroke="none" isAnimationActive={false} />
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#edeef7' }}
                  formatter={value => runCount(Number(value))} isAnimationActive={false} />
              </PieChart>
            </ResponsiveContainer>
            <p><strong>{total}</strong>{total === 1 ? 'Run' : 'Runs'}</p>
          </div>
          <ul>
            {bars.map(({ method, count, fill }) => (
              <li key={method}><span style={{ backgroundColor: fill }} />{method}<strong>{count}</strong></li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
