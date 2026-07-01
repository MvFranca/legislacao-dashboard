import { useMemo } from 'react'
import { getTemasPorUf } from '../services/senadoApi'
import { useApi } from '../hooks/useApi'
import { BrazilChoroplethMap, PartyBarChart, toChartData } from '../components/Charts'
import { LoadingState, ErrorState } from '../components/LoadingState'

export function TemasRegionaisPage() {
  const { data, loading, error, refetch } = useApi(() => getTemasPorUf(12))

  const ufData = useMemo(() => {
    if (!data) return {}
    return data.reduce<Record<string, number>>((acc, item) => {
      acc[item.uf] = (acc[item.uf] || 0) + item.total
      return acc
    }, {})
  }, [data])

  const temaData = useMemo(() => {
    if (!data) return []
    const temas = data.reduce<Record<string, number>>((acc, item) => {
      acc[item.tema] = (acc[item.tema] || 0) + item.total
      return acc
    }, {})
    return toChartData(temas).sort((a, b) => b.value - a.value).slice(0, 10)
  }, [data])

  if (loading) return <LoadingState message="Analisando temas regionais..." />
  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="page">
      <header className="page-header">
        <h2>Temas Regionais</h2>
        <p>Relação entre UF do senador e temas das matérias apresentadas</p>
      </header>

      <div className="charts-grid">
        <BrazilChoroplethMap
          data={ufData}
          title="Intensidade de produção legislativa por UF"
        />
        <PartyBarChart
          data={temaData}
          title="Top 10 temas nas matérias analisadas"
        />
      </div>

      {data && data.length > 0 && (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>UF</th>
                <th>Tema</th>
                <th>Ocorrências</th>
              </tr>
            </thead>
            <tbody>
              {data.slice(0, 20).map((item, i) => (
                <tr key={`${item.uf}-${item.tema}-${i}`}>
                  <td>{item.uf}</td>
                  <td className="ementa-cell">{item.tema}</td>
                  <td>{item.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="disclaimer">
        Amostra de 12 senadores com detalhamento de até 5 matérias cada. Temas extraídos de assuntos e indexação.
      </p>
    </div>
  )
}
