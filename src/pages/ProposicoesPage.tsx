import { useState } from 'react';
import { getProposicoes } from '../services/camaraApi';
import { useApi } from '../hooks/useApi';
import { LoadingState, ErrorState } from '../components/LoadingState';

export function ProposicoesPage() {
  const [itens, setItens] = useState(30);
  const { data, loading, error, refetch } = useApi(() => getProposicoes(itens), [itens]);

  if (loading) return <LoadingState message="Carregando proposições..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="page">
      <header className="page-header">
        <h2>Proposições Legislativas</h2>
        <p>Proposições mais recentes da Câmara dos Deputados</p>
      </header>

      <div className="filters">
        <label>
          Quantidade:
          <select value={itens} onChange={(e) => setItens(Number(e.target.value))}>
            <option value={20}>20</option>
            <option value={30}>30</option>
            <option value={50}>50</option>
          </select>
        </label>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Tipo</th>
              <th>Número/Ano</th>
              <th>Ementa</th>
              <th>Apresentação</th>
            </tr>
          </thead>
          <tbody>
            {data?.map((p) => (
              <tr key={p.id}>
                <td><span className="badge">{p.siglaTipo}</span></td>
                <td className="nowrap">{p.numero}/{p.ano || '—'}</td>
                <td className="ementa-cell">{p.ementa || 'Sem ementa registrada'}</td>
                <td className="nowrap">
                  {p.dataApresentacao
                    ? new Date(p.dataApresentacao).toLocaleDateString('pt-BR')
                    : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
