import { useMemo, useState } from 'react'
import {
  aggregateRecursosPorEstado,
  getRecursosRecebidos,
  topN,
} from '../services/transparenciaApi'
import { useApi } from '../hooks/useApi'
import { PartyBarChart, toChartData } from '../components/Charts'
import { LoadingState, ErrorState } from '../components/LoadingState'

export function TransferenciasEstadosPage() {
  const [periodo, setPeriodo] = useState({ inicio: '01/2024', fim: '03/2024' })
  const { data, loading, error, refetch } = useApi(
    () => getRecursosRecebidos(periodo.inicio, periodo.fim),
    [periodo.inicio, periodo.fim]
  )

  const chartData = useMemo(() => {
    if (!data) return []
    const porEstado = topN(aggregateRecursosPorEstado(data), 15)
    return toChartData(porEstado)
  }, [data])

  if (loading) return <LoadingState message="Carregando transferências por estado..." />
  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="page">
      <header className="page-header">
        <h2>Recursos por Estado</h2>
        <p>Estados que mais receberam recursos federais (Portal da Transparência)</p>
      </header>

      <div className="filters">
        <label>
          Início (MM/AAAA)
          <input
            className="search-input"
            value={periodo.inicio}
            onChange={(e) => setPeriodo((p) => ({ ...p, inicio: e.target.value }))}
          />
        </label>
        <label>
          Fim (MM/AAAA)
          <input
            className="search-input"
            value={periodo.fim}
            onChange={(e) => setPeriodo((p) => ({ ...p, fim: e.target.value }))}
          />
        </label>
      </div>

      <PartyBarChart
        data={chartData}
        title="Top 15 estados por valor transferido"
      />

      <p className="disclaimer">
        Dados agregados a partir de recursos recebidos por favorecidos. Amostra paginada da API CGU.
      </p>
    </div>
  )
}
