import { getVotacoes } from '../services/camaraApi';
import { useApi } from '../hooks/useApi';
import { LoadingState, ErrorState } from '../components/LoadingState';

export function VotacoesPage() {
  const { data, loading, error, refetch } = useApi(() => getVotacoes(20));

  if (loading) return <LoadingState message="Carregando votações..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="page">
      <header className="page-header">
        <h2>Votações</h2>
        <p>Últimas votações registradas na Câmara dos Deputados</p>
      </header>

      <div className="votacoes-list">
        {data?.map((v) => (
          <article key={v.id} className="votacao-card">
            <div className="votacao-header">
              <time>{new Date(v.dataHoraRegistro || v.data).toLocaleString('pt-BR')}</time>
              {v.aprovacao !== null && (
                <span className={`resultado ${v.aprovacao === 1 ? 'aprovado' : 'rejeitado'}`}>
                  {v.aprovacao === 1 ? 'Aprovado' : 'Rejeitado'}
                </span>
              )}
            </div>
            <p className="votacao-desc">{v.descricao || 'Sem descrição'}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
