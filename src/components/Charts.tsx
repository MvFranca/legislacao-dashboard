import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Treemap,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCompact, formatCurrency } from '../utils/dataProcessing'

const COLORS = [
  '#009c3b', '#ffdf00', '#002776', '#e74c3c', '#9b59b6',
  '#3498db', '#1abc9c', '#e67e22', '#34495e', '#f39c12',
  '#16a085', '#c0392b', '#8e44ad', '#2980b9', '#27ae60',
]

export interface ChartData {
  name: string
  value: number
}

const tooltipStyle = {
  contentStyle: {
    background: '#1e293b',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 8,
    color: '#f1f5f9',
  },
  labelStyle: { color: '#94a3b8' },
  itemStyle: { color: '#f1f5f9' },
}

interface ChartProps {
  data: ChartData[]
  title: string
  valueFormatter?: (v: number) => string
}

export function PartyBarChart({ data, title, valueFormatter = formatCompact }: ChartProps) {
  const sorted = [...data].sort((a, b) => b.value - a.value).slice(0, 10)

  return (
    <div className="chart-card">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={sorted} layout="vertical" margin={{ left: 10, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
          <XAxis type="number" stroke="#94a3b8" fontSize={12} tickFormatter={valueFormatter} />
          <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} width={100} />
          <Tooltip {...tooltipStyle} formatter={(v) => [valueFormatter(Number(v ?? 0)), 'Valor']} />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {sorted.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function PartyPieChart({ data, title }: ChartProps) {
  const sorted = [...data].sort((a, b) => b.value - a.value).slice(0, 8)

  return (
    <div className="chart-card">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={sorted}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={90}
            label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
            labelLine={false}
            fontSize={10}
          >
            {sorted.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip {...tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

export function RankedHorizontalBarChart({ data, title }: ChartProps) {
  const sorted = [...data].sort((a, b) => a.value - b.value).slice(-15)

  return (
    <div className="chart-card">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={Math.max(280, sorted.length * 28)}>
        <BarChart data={sorted} layout="vertical" margin={{ left: 10, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
          <XAxis type="number" stroke="#94a3b8" fontSize={12} />
          <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={10} width={120} />
          <Tooltip {...tooltipStyle} />
          <Bar dataKey="value" fill="#009c3b" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

interface GroupedBarProps {
  data: Record<string, unknown>[]
  title: string
  xKey: string
  bars: { key: string; label: string; color: string }[]
}

export function GroupedBarChart({ data, title, xKey, bars }: GroupedBarProps) {
  return (
    <div className="chart-card">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ left: 10, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
          <XAxis dataKey={xKey} stroke="#94a3b8" fontSize={11} angle={-20} textAnchor="end" height={60} />
          <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={formatCompact} />
          <Tooltip {...tooltipStyle} formatter={(v) => formatCurrency(Number(v ?? 0))} />
          <Legend />
          {bars.map((bar) => (
            <Bar key={bar.key} dataKey={bar.key} name={bar.label} fill={bar.color} radius={[4, 4, 0, 0]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

interface TreemapItem {
  name: string
  size: number
}

export function TreemapChart({ data, title }: { data: TreemapItem[]; title: string }) {
  const treemapData = data.slice(0, 12).map((d) => ({ name: d.name, size: d.size }))

  return (
    <div className="chart-card">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <Treemap
          data={treemapData}
          dataKey="size"
          nameKey="name"
          stroke="#0f172a"
          fill="#009c3b"
        />
      </ResponsiveContainer>
    </div>
  )
}

interface StackedAreaProps {
  data: Record<string, unknown>[]
  title: string
  xKey: string
  areas: { key: string; label: string; color: string }[]
}

export function StackedAreaChart({ data, title, xKey, areas }: StackedAreaProps) {
  return (
    <div className="chart-card">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
          <XAxis dataKey={xKey} stroke="#94a3b8" fontSize={12} />
          <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={formatCompact} />
          <Tooltip {...tooltipStyle} formatter={(v) => formatCurrency(Number(v ?? 0))} />
          <Legend />
          {areas.map((area) => (
            <Area
              key={area.key}
              type="monotone"
              dataKey={area.key}
              name={area.label}
              stackId="1"
              stroke={area.color}
              fill={area.color}
              fillOpacity={0.6}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

interface TimeSeriesProps {
  data: { ano: number; aprovadas: number; rejeitadas: number; total: number }[]
  title: string
}

export function TimeSeriesAreaChart({ data, title }: TimeSeriesProps) {
  return (
    <div className="chart-card">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
          <XAxis dataKey="ano" stroke="#94a3b8" fontSize={12} />
          <YAxis stroke="#94a3b8" fontSize={12} />
          <Tooltip {...tooltipStyle} />
          <Legend />
          <Area type="monotone" dataKey="aprovadas" name="Aprovadas" stackId="1" stroke="#009c3b" fill="#009c3b" fillOpacity={0.5} />
          <Area type="monotone" dataKey="rejeitadas" name="Rejeitadas" stackId="1" stroke="#e74c3c" fill="#e74c3c" fillOpacity={0.5} />
          <Line type="monotone" dataKey="total" name="Total" stroke="#ffdf00" strokeWidth={2} dot={{ r: 4 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

const UF_COLORS: Record<string, string> = {
  AC: '#1abc9c', AL: '#3498db', AM: '#2ecc71', AP: '#9b59b6', BA: '#e67e22',
  CE: '#e74c3c', DF: '#34495e', ES: '#16a085', GO: '#f39c12', MA: '#2980b9',
  MG: '#8e44ad', MS: '#27ae60', MT: '#d35400', PA: '#c0392b', PB: '#1abc9c',
  PE: '#3498db', PI: '#2ecc71', PR: '#009c3b', RJ: '#002776', RN: '#ffdf00',
  RO: '#9b59b6', RR: '#e67e22', RS: '#e74c3c', SC: '#16a085', SE: '#f39c12',
  SP: '#2980b9', TO: '#27ae60',
}

interface ChoroplethProps {
  data: Record<string, number>
  title: string
}

export function BrazilChoroplethMap({ data, title }: ChoroplethProps) {
  const max = Math.max(...Object.values(data), 1)

  return (
    <div className="chart-card">
      <h3>{title}</h3>
      <div className="uf-grid">
        {Object.entries(UF_COLORS).map(([uf]) => {
          const value = data[uf] || 0
          const intensity = value / max
          return (
            <div
              key={uf}
              className="uf-cell"
              style={{
                background: `rgba(0, 156, 59, ${0.15 + intensity * 0.75})`,
                borderColor: intensity > 0.5 ? '#009c3b' : 'rgba(255,255,255,0.1)',
              }}
              title={`${uf}: ${value}`}
            >
              <span className="uf-sigla">{uf}</span>
              <span className="uf-valor">{value || '—'}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function toChartData(record: Record<string, number>): ChartData[] {
  return Object.entries(record).map(([name, value]) => ({ name, value }))
}
