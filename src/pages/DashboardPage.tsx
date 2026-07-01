import { Link } from 'react-router-dom'
import { StatCard } from '../components/StatCard'

const analyses = [
  { to: '/transferencias/estados', label: 'Recursos por Estado', icon: '🗺️', author: 'Allan' },
  { to: '/transferencias/municipios', label: 'Recursos por Município', icon: '🏘️', author: 'Allan' },
  { to: '/viagens', label: 'Diárias e Passagens', icon: '✈️', author: 'Marcos' },
  { to: '/emendas', label: 'Emendas Parlamentares', icon: '💰', author: 'Marcos' },
  { to: '/pessoal', label: 'Despesas por Poder', icon: '👥', author: 'Marcos' },
  { to: '/proposicoes', label: 'Proposições Legislativas', icon: '📜', author: 'Ruan' },
  { to: '/temas-regionais', label: 'Temas Regionais', icon: '🌾', author: 'Ruan' },
  { to: '/votacoes', label: 'Votações Nominais', icon: '🗳️', author: 'Ruan' },
]

export function DashboardPage() {
  return (
    <div className="page">
      <header className="page-header">
        <h2>Observatório de Gestão Pública</h2>
        <p>Transparência financeira e atividade legislativa do governo federal brasileiro</p>
      </header>

      <div className="stats-grid">
        <StatCard title="Fontes de Dados" value={2} subtitle="Portal da Transparência + Senado" accent="green" />
        <StatCard title="Análises" value={9} subtitle="Exploratórias do projeto" accent="blue" />
        <StatCard title="Integrantes" value={3} subtitle="Allan, Marcos e Ruan" accent="gold" />
        <StatCard title="ODS Alinhado" value={16} subtitle="Paz, Justiça e Instituições" accent="red" />
      </div>

      <section className="recent-card" style={{ marginBottom: '1.5rem' }}>
        <h3>Análises disponíveis</h3>
        <div className="analysis-grid">
          {analyses.map((a) => (
            <Link key={a.to} to={a.to} className="analysis-link">
              <span className="analysis-icon">{a.icon}</span>
              <div>
                <strong>{a.label}</strong>
                <span className="analysis-author">{a.author}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="recent-card ethical-notice">
        <h3>Nota ética</h3>
        <p>
          Os dados apresentados são públicos e devem ser interpretados com contextualização adequada.
          Indicadores quantitativos não implicam, por si só, irregularidades ou julgamentos sobre
          órgãos ou parlamentares. Evite inferências causais não sustentadas pelos dados.
        </p>
      </section>
    </div>
  )
}
