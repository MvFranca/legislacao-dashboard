import { useMemo } from 'react'
import { getResumoVotacoesAnuais } from '../services/senadoApi'
import { useApi } from '../hooks/useApi'
import { TimeSeriesAreaChart } from '../components/Charts'
import { LoadingState, ErrorState } from '../components/LoadingState'

const ANOS = [2019, 2020, 2021, 2022, 2023, 2024]

export function VotacoesPage() {
  const { data, loading, error, refetch } = useApi(() => getResumoVotacoesAnuais(ANOS))

  const chartData = useMemo(() => {
    if (!data) return []
    return data.map((d) => ({
      ano: d.ano,
      total: d.total,
      aprovadas: d.aprovadas,
      rejeitadas: d.rejeitadas,
    }))
  }, [data])

  if (loading) return <LoadingState message="Carregando votações nominais..." />
  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="page">
      <header className="page-header">
        <h2>Votações Nominais</h2>
        <p>Volume de votações no Senado por ano e taxa de aprovação</p>
      </header>

      <TimeSeriesAreaChart
        data={chartData}
        title="Votações aprovadas vs rejeitadas por ano"
      />

      {data && (
        <div className="stats-grid" style={{ marginTop: '1.5rem' }}>
          {data.map((d) => {
            const taxa = d.total > 0 ? ((d.aprovadas / d.total) * 100).toFixed(1) : '0'
            return (
              <div key={d.ano} className="stat-card accent-blue">
                <span className="stat-title">{d.ano}</span>
                <span className="stat-value">{d.total}</span>
                <span className="stat-subtitle">{taxa}% aprovação</span>
              </div>
            )
          })}
        </div>
      )}

      <p className="disclaimer">
        Dados de votações nominais em plenário do Senado Federal via API de Dados Abertos.
      </p>
    </div>
  )
}
