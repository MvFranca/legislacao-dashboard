import { useMemo } from 'react';
import { getDeputados, getPartidos, getProposicoes, countDeputadosByPartido } from '../services/camaraApi';
import { getSenadores, getMaterias, countSenadoresByPartido } from '../services/senadoApi';
import { useApi } from '../hooks/useApi';
import { StatCard } from '../components/StatCard';
import { PartyBarChart, PartyPieChart, toChartData } from '../components/Charts';
import { LoadingState, ErrorState } from '../components/LoadingState';

export function DashboardPage() {
  const deputadosApi = useApi(getDeputados);
  const senadoresApi = useApi(getSenadores);
  const partidosApi = useApi(getPartidos);
  const proposicoesApi = useApi(() => getProposicoes(5));
  const materiasApi = useApi(() => getMaterias(2025));

  const loading =
    deputadosApi.loading || senadoresApi.loading || partidosApi.loading;

  const error = deputadosApi.error || senadoresApi.error;

  const deputadosPartido = useMemo(
    () => (deputadosApi.data ? toChartData(countDeputadosByPartido(deputadosApi.data)) : []),
    [deputadosApi.data]
  );

  const senadoresPartido = useMemo(
    () => (senadoresApi.data ? toChartData(countSenadoresByPartido(senadoresApi.data)) : []),
    [senadoresApi.data]
  );

  if (loading) return <LoadingState message="Carregando visão geral..." />;
  if (error) return <ErrorState message={error} onRetry={() => { deputadosApi.refetch(); senadoresApi.refetch(); }} />;

  return (
    <div className="page">
      <header className="page-header">
        <h2>Visão Geral</h2>
        <p>Dados legislativos do Congresso Nacional em tempo real</p>
      </header>

      <div className="stats-grid">
        <StatCard
          title="Deputados Federais"
          value={deputadosApi.data?.length ?? 0}
          subtitle="Câmara dos Deputados"
          accent="green"
        />
        <StatCard
          title="Senadores"
          value={senadoresApi.data?.length ?? 0}
          subtitle="Senado Federal"
          accent="blue"
        />
        <StatCard
          title="Partidos (Câmara)"
          value={partidosApi.data?.length ?? 0}
          subtitle="Partidos registrados"
          accent="gold"
        />
        <StatCard
          title="Proposições Recentes"
          value={proposicoesApi.data?.length ?? 0}
          subtitle="Últimas da Câmara"
          accent="red"
        />
      </div>

      <div className="charts-grid">
        <PartyBarChart data={deputadosPartido} title="Deputados por Partido (Top 10)" />
        <PartyPieChart data={senadoresPartido} title="Senadores por Partido" />
      </div>

      <div className="recent-grid">
        <div className="recent-card">
          <h3>Proposições Recentes — Câmara</h3>
          <ul className="recent-list">
            {proposicoesApi.data?.map((p) => (
              <li key={p.id}>
                <span className="badge">{p.siglaTipo} {p.numero}/{p.ano}</span>
                <p>{p.ementa || 'Sem ementa'}</p>
                <time>{new Date(p.dataApresentacao).toLocaleDateString('pt-BR')}</time>
              </li>
            ))}
          </ul>
        </div>

        <div className="recent-card">
          <h3>Matérias Recentes — Senado</h3>
          <ul className="recent-list">
            {materiasApi.data?.slice(0, 5).map((m) => (
              <li key={m.codigo}>
                <span className="badge">{m.identificacao}</span>
                <p>{m.ementa}</p>
                <span className="author">{m.autor}</span>
                <time>{new Date(m.data).toLocaleDateString('pt-BR')}</time>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
