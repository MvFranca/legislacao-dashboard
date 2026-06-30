import { useMemo, useState } from 'react';
import { getSenadores } from '../services/senadoApi';
import { useApi } from '../hooks/useApi';
import { LoadingState, ErrorState } from '../components/LoadingState';

export function SenadoresPage() {
  const { data, loading, error, refetch } = useApi(getSenadores);
  const [search, setSearch] = useState('');
  const [filterPartido, setFilterPartido] = useState('');
  const [filterUf, setFilterUf] = useState('');

  const partidos = useMemo(
    () => [...new Set(data?.map((s) => s.siglaPartido) ?? [])].sort(),
    [data]
  );

  const ufs = useMemo(
    () => [...new Set(data?.map((s) => s.uf) ?? [])].sort(),
    [data]
  );

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter((s) => {
      const matchSearch =
        s.nome.toLowerCase().includes(search.toLowerCase()) ||
        s.nomeCompleto.toLowerCase().includes(search.toLowerCase());
      const matchPartido = !filterPartido || s.siglaPartido === filterPartido;
      const matchUf = !filterUf || s.uf === filterUf;
      return matchSearch && matchPartido && matchUf;
    });
  }, [data, search, filterPartido, filterUf]);

  if (loading) return <LoadingState message="Carregando senadores..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="page">
      <header className="page-header">
        <h2>Senadores</h2>
        <p>{filtered.length} de {data?.length} senadores em exercício — API Senado Federal</p>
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
        {filtered.map((sen) => (
          <article key={sen.codigo} className="parlamentar-card">
            <img src={sen.urlFoto} alt={sen.nome} className="parlamentar-foto" loading="lazy" />
            <div className="parlamentar-info">
              <h3>{sen.nome}</h3>
              <p className="nome-completo">{sen.nomeCompleto}</p>
              <div className="tags">
                <span className="tag tag-partido">{sen.siglaPartido}</span>
                <span className="tag tag-uf">{sen.uf}</span>
              </div>
              {sen.bloco && <span className="bloco">{sen.bloco}</span>}
              {sen.email && (
                <a href={`mailto:${sen.email}`} className="email-link">{sen.email}</a>
              )}
              <a href={sen.urlPagina} target="_blank" rel="noreferrer" className="profile-link">
                Ver perfil no Senado →
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
