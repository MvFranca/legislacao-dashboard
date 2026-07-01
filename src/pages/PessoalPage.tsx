import { useMemo } from 'react'
import { getDespesasPorPoderAno } from '../services/transparenciaApi'
import { useApi } from '../hooks/useApi'
import { StackedAreaChart } from '../components/Charts'
import { LoadingState, ErrorState } from '../components/LoadingState'

const ANOS = [2020, 2021, 2022, 2023, 2024]

export function PessoalPage() {
  const { data, loading, error, refetch } = useApi(() => getDespesasPorPoderAno(ANOS))

  const chartData = useMemo(() => {
    if (!data) return []
    return ANOS.map((ano) => {
      const anoData = data.filter((d) => d.ano === ano)
      return {
        ano: String(ano),
        Executivo: anoData.find((d) => d.poder === 'Executivo')?.valor || 0,
        Legislativo: anoData.find((d) => d.poder === 'Legislativo')?.valor || 0,
        Judiciário: anoData.find((d) => d.poder === 'Judiciário')?.valor || 0,
      }
    })
  }, [data])

  if (loading) return <LoadingState message="Carregando despesas por poder..." />
  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="page">
      <header className="page-header">
        <h2>Despesas por Poder</h2>
        <p>Evolução dos gastos públicos pagos por poder ao longo dos anos</p>
      </header>

      <StackedAreaChart
        data={chartData}
        title="Despesas pagas por poder (Executivo, Legislativo, Judiciário)"
        xKey="ano"
        areas={[
          { key: 'Executivo', label: 'Executivo', color: '#009c3b' },
          { key: 'Legislativo', label: 'Legislativo', color: '#ffdf00' },
          { key: 'Judiciário', label: 'Judiciário', color: '#3498db' },
        ]}
      />

      <p className="disclaimer">
        Valores agregados a partir de despesas pagas por órgão superior, classificadas por poder.
        Proxy para análise de evolução orçamentária entre poderes.
      </p>
    </div>
  )
}
