import { useState } from 'react';
import { getMaterias } from '../services/senadoApi';
import { useApi } from '../hooks/useApi';
import { LoadingState, ErrorState } from '../components/LoadingState';

export function MateriasPage() {
  const [ano, setAno] = useState(2025);
  const { data, loading, error, refetch } = useApi(() => getMaterias(ano), [ano]);

  if (loading) return <LoadingState message="Carregando matérias..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="page">
      <header className="page-header">
        <h2>Matérias Legislativas</h2>
        <p>Projetos de Lei (PL) do Senado Federal</p>
      </header>

      <div className="filters">
        <label>
          Ano:
          <select value={ano} onChange={(e) => setAno(Number(e.target.value))}>
            {[2026, 2025, 2024, 2023, 2022].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Identificação</th>
              <th>Ementa</th>
              <th>Autor</th>
              <th>Data</th>
            </tr>
          </thead>
          <tbody>
            {data?.length === 0 && (
              <tr>
                <td colSpan={4} className="empty-cell">Nenhuma matéria encontrada para este ano.</td>
              </tr>
            )}
            {data?.map((m) => (
              <tr key={m.codigo}>
                <td><span className="badge">{m.identificacao}</span></td>
                <td className="ementa-cell">{m.ementa}</td>
                <td className="author-cell">{m.autor}</td>
                <td className="nowrap">{new Date(m.data).toLocaleDateString('pt-BR')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
