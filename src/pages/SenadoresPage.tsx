import { useMemo, useState } from 'react'
import { getSenadores, countSenadoresByPartido } from '../services/senadoApi'
import { useApi } from '../hooks/useApi'
import { LoadingState, ErrorState } from '../components/LoadingState'

export function SenadoresPage() {
  const { data, loading, error, refetch } = useApi(getSenadores)
  const [search, setSearch] = useState('')
  const [partidoFilter, setPartidoFilter] = useState('')
  const [ufFilter, setUfFilter] = useState('')

  const partidos = useMemo(() => {
    if (!data) return []
    return [...new Set(data.map((s) => s.siglaPartido))].sort()
  }, [data])

  const ufs = useMemo(() => {
    if (!data) return []
    return [...new Set(data.map((s) => s.uf))].sort()
  }, [data])

  const filtered = useMemo(() => {
    if (!data) return []
    return data.filter((s) => {
      const matchSearch =
        !search ||
        s.nome.toLowerCase().includes(search.toLowerCase()) ||
        s.nomeCompleto.toLowerCase().includes(search.toLowerCase())
      const matchPartido = !partidoFilter || s.siglaPartido === partidoFilter
      const matchUf = !ufFilter || s.uf === ufFilter
      return matchSearch && matchPartido && matchUf
    })
  }, [data, search, partidoFilter, ufFilter])

  const partidoCounts = useMemo(
    () => (data ? countSenadoresByPartido(data) : {}),
    [data]
  )

  if (loading) return <LoadingState message="Carregando senadores..." />
  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="page">
      <header className="page-header">
        <h2>Senadores</h2>
        <p>{data?.length ?? 0} senadores em exercício — {Object.keys(partidoCounts).length} partidos</p>
      </header>

      <div className="filters">
        <input
          className="search-input"
          placeholder="Buscar por nome..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={partidoFilter} onChange={(e) => setPartidoFilter(e.target.value)}>
          <option value="">Todos os partidos</option>
          {partidos.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <select value={ufFilter} onChange={(e) => setUfFilter(e.target.value)}>
          <option value="">Todas as UFs</option>
          {ufs.map((uf) => (
            <option key={uf} value={uf}>{uf}</option>
          ))}
        </select>
      </div>

      <div className="cards-grid">
        {filtered.map((s) => (
          <article key={s.codigo} className="parlamentar-card">
            <img className="parlamentar-foto" src={s.urlFoto} alt={s.nome} loading="lazy" />
            <div className="parlamentar-info">
              <h3>{s.nome}</h3>
              <p className="nome-completo">{s.nomeCompleto}</p>
              <div className="tags">
                <span className="tag tag-partido">{s.siglaPartido}</span>
                <span className="tag tag-uf">{s.uf}</span>
              </div>
              {s.bloco && <span className="bloco">{s.bloco}</span>}
              <a className="profile-link" href={s.urlPagina} target="_blank" rel="noreferrer">
                Ver perfil no Senado
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
