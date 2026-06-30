import { useMemo, useState } from 'react';
import { getDeputados } from '../services/camaraApi';
import { useApi } from '../hooks/useApi';
import { LoadingState, ErrorState } from '../components/LoadingState';

export function DeputadosPage() {
  const { data, loading, error, refetch } = useApi(getDeputados);
  const [search, setSearch] = useState('');
  const [filterPartido, setFilterPartido] = useState('');
  const [filterUf, setFilterUf] = useState('');

  const partidos = useMemo(
    () => [...new Set(data?.map((d) => d.siglaPartido) ?? [])].sort(),
    [data]
  );

  const ufs = useMemo(
    () => [...new Set(data?.map((d) => d.siglaUf) ?? [])].sort(),
    [data]
  );

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter((d) => {
      const matchSearch = d.nome.toLowerCase().includes(search.toLowerCase());
      const matchPartido = !filterPartido || d.siglaPartido === filterPartido;
      const matchUf = !filterUf || d.siglaUf === filterUf;
      return matchSearch && matchPartido && matchUf;
    });
  }, [data, search, filterPartido, filterUf]);

  if (loading) return <LoadingState message="Carregando deputados..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="page">
      <header className="page-header">
        <h2>Deputados Federais</h2>
        <p>{filtered.length} de {data?.length} deputados — API Câmara dos Deputados</p>
      </header>

      <div className="filters">
        <input
          type="search"
          placeholder="Buscar por nome..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <select value={filterPartido} onChange={(e) => setFilterPartido(e.target.value)}>
          <option value="">Todos os partidos</option>
          {partidos.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <select value={filterUf} onChange={(e) => setFilterUf(e.target.value)}>
          <option value="">Todos os estados</option>
          {ufs.map((uf) => (
            <option key={uf} value={uf}>{uf}</option>
          ))}
        </select>
      </div>

      <div className="cards-grid">
        {filtered.map((dep) => (
          <article key={dep.id} className="parlamentar-card">
            <img src={dep.urlFoto} alt={dep.nome} className="parlamentar-foto" loading="lazy" />
            <div className="parlamentar-info">
              <h3>{dep.nome}</h3>
              <div className="tags">
                <span className="tag tag-partido">{dep.siglaPartido}</span>
                <span className="tag tag-uf">{dep.siglaUf}</span>
              </div>
              {dep.email && (
                <a href={`mailto:${dep.email}`} className="email-link">{dep.email}</a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
