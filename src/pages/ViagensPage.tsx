import { useMemo, useState } from 'react'
import { getViagensAgregadasPorOrgao } from '../services/transparenciaApi'
import { useApi } from '../hooks/useApi'
import { PartyBarChart, TreemapChart, toChartData } from '../components/Charts'
import { LoadingState, ErrorState } from '../components/LoadingState'

export function ViagensPage() {
  const [mes, setMes] = useState(1)
  const [ano, setAno] = useState(2024)

  const { data, loading, error, refetch } = useApi(
    () => getViagensAgregadasPorOrgao(mes, ano),
    [mes, ano]
  )

  const barData = useMemo(() => {
    if (!data) return []
    return toChartData(
      Object.fromEntries(data.slice(0, 10).map((v) => [v.orgao, v.valorDiarias + v.valorPassagens]))
    )
  }, [data])

  const treemapData = useMemo(() => {
    if (!data) return []
    return data.slice(0, 12).map((v) => ({
      name: v.orgao,
      size: v.valorDiarias + v.valorPassagens,
    }))
  }, [data])

  if (loading) return <LoadingState message="Carregando viagens a serviço..." />
  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="page">
      <header className="page-header">
        <h2>Diárias e Passagens</h2>
        <p>Gastos com deslocamento de servidores federais por órgão</p>
      </header>

      <div className="filters">
        <label>
          Mês
          <select value={mes} onChange={(e) => setMes(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </label>
        <label>
          Ano
          <select value={ano} onChange={(e) => setAno(Number(e.target.value))}>
            {[2022, 2023, 2024, 2025].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="charts-grid">
        <PartyBarChart data={barData} title="Top 10 órgãos — diárias + passagens" />
        <TreemapChart data={treemapData} title="Distribuição por órgão (treemap)" />
      </div>

      {data && data.length > 0 && (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Órgão</th>
                <th>Poder</th>
                <th>Diárias</th>
                <th>Passagens</th>
                <th>Viagens</th>
              </tr>
            </thead>
            <tbody>
              {data.map((v) => (
                <tr key={v.orgao}>
                  <td>{v.orgao}</td>
                  <td>{v.orgaoSuperior}</td>
                  <td className="nowrap">{v.valorDiarias.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                  <td className="nowrap">{v.valorPassagens.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                  <td>{v.quantidadeViagens}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="disclaimer">
        A API limita consultas a 1 mês por requisição. Período selecionado acima.
      </p>
    </div>
  )
}
