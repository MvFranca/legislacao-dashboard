import { useMemo, useState } from 'react'
import { getEmendas, aggregateEmendasPorPartidoTipo } from '../services/transparenciaApi'
import { getSenadores, buildAutorPartidoMap } from '../services/senadoApi'
import { useApi } from '../hooks/useApi'
import { GroupedBarChart } from '../components/Charts'
import { LoadingState, ErrorState } from '../components/LoadingState'

export function EmendasPage() {
  const [ano, setAno] = useState(2024)

  const senadoresApi = useApi(getSenadores)
  const emendasApi = useApi(() => getEmendas(ano), [ano])

  const chartData = useMemo(() => {
    if (!emendasApi.data || !senadoresApi.data) return []

    const partidoMap = buildAutorPartidoMap(senadoresApi.data)
    const agregado = aggregateEmendasPorPartidoTipo(emendasApi.data, partidoMap)

    const partidos = [...new Set(agregado.map((a) => a.partido))].slice(0, 8)
    return partidos.map((partido) => {
      const items = agregado.filter((a) => a.partido === partido)
      const individual = items.find((a) => a.tipoEmenda === 'Individual')
      const outras = items.find((a) => a.tipoEmenda === 'Outras')
      return {
        partido,
        empenhado: individual?.valorEmpenhado || 0,
        pago: individual?.valorPago || 0,
        outrasEmpenhado: outras?.valorEmpenhado || 0,
        outrasPago: outras?.valorPago || 0,
      }
    })
  }, [emendasApi.data, senadoresApi.data])

  const loading = senadoresApi.loading || emendasApi.loading
  const error = senadoresApi.error || emendasApi.error

  if (loading) return <LoadingState message="Carregando emendas parlamentares..." />
  if (error) return <ErrorState message={error} onRetry={() => { senadoresApi.refetch(); emendasApi.refetch() }} />

  return (
    <div className="page">
      <header className="page-header">
        <h2>Emendas Parlamentares</h2>
        <p>Emendas executadas por partido e tipo (cruzamento com base de senadores)</p>
      </header>

      <div className="filters">
        <label>
          Ano
          <select value={ano} onChange={(e) => setAno(Number(e.target.value))}>
            {[2022, 2023, 2024, 2025].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </label>
      </div>

      <GroupedBarChart
        data={chartData}
        title="Emendas por partido — empenhado vs pago (Individual)"
        xKey="partido"
        bars={[
          { key: 'empenhado', label: 'Empenhado', color: '#3498db' },
          { key: 'pago', label: 'Pago', color: '#009c3b' },
        ]}
      />

      <p className="disclaimer">
        Partidos inferidos pelo cruzamento do nome do autor com senadores em exercício.
        Autores da Câmara podem aparecer como &quot;Não identificado&quot;.
      </p>
    </div>
  )
}
