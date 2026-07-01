import { useMemo, useState } from 'react'
import { getProposicoesPorSenador, getProposicoesPorPartido } from '../services/senadoApi'
import { useApi } from '../hooks/useApi'
import { PartyBarChart, RankedHorizontalBarChart, toChartData } from '../components/Charts'
import { LoadingState, ErrorState } from '../components/LoadingState'

export function ProposicoesPage() {
  const [view, setView] = useState<'senador' | 'partido'>('senador')
  const senadoresApi = useApi(getProposicoesPorSenador)
  const partidosApi = useApi(getProposicoesPorPartido)

  const senadorChart = useMemo(() => {
    if (!senadoresApi.data) return []
    return senadoresApi.data.slice(0, 15).map((s) => ({
      name: `${s.nome} (${s.partido})`,
      value: s.totalProposicoes,
    }))
  }, [senadoresApi.data])

  const partidoChart = useMemo(() => {
    if (!partidosApi.data) return []
    return toChartData(partidosApi.data)
  }, [partidosApi.data])

  const loading = senadoresApi.loading || partidosApi.loading
  const error = senadoresApi.error || partidosApi.error

  if (loading) return <LoadingState message="Carregando proposições por senador..." />
  if (error) return <ErrorState message={error} onRetry={() => { senadoresApi.refetch(); partidosApi.refetch() }} />

  return (
    <div className="page">
      <header className="page-header">
        <h2>Proposições Legislativas</h2>
        <p>Volume de matérias apresentadas por senador e por partido</p>
      </header>

      <div className="filters">
        <label>
          Visualização
          <select value={view} onChange={(e) => setView(e.target.value as 'senador' | 'partido')}>
            <option value="senador">Por senador</option>
            <option value="partido">Por partido</option>
          </select>
        </label>
      </div>

      {view === 'senador' ? (
        <RankedHorizontalBarChart
          data={senadorChart}
          title="Top 15 senadores por total de proposições"
        />
      ) : (
        <PartyBarChart
          data={partidoChart}
          title="Proposições por partido"
        />
      )}

      {senadoresApi.data && (
        <div className="table-container" style={{ marginTop: '1.5rem' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Senador</th>
                <th>Partido</th>
                <th>UF</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {senadoresApi.data.slice(0, 20).map((s) => (
                <tr key={s.codigo}>
                  <td>{s.nome}</td>
                  <td>{s.partido}</td>
                  <td>{s.uf}</td>
                  <td>{s.totalProposicoes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
