import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Visão Geral', icon: '📊' },
  { to: '/transferencias/estados', label: 'Recursos por UF', icon: '🗺️' },
  { to: '/transferencias/municipios', label: 'Recursos por Município', icon: '🏘️' },
  { to: '/viagens', label: 'Diárias e Passagens', icon: '✈️' },
  { to: '/emendas', label: 'Emendas', icon: '💰' },
  { to: '/pessoal', label: 'Despesas por Poder', icon: '👥' },
  { to: '/senadores', label: 'Senadores', icon: '⚖️' },
  { to: '/proposicoes', label: 'Proposições', icon: '📜' },
  { to: '/temas-regionais', label: 'Temas Regionais', icon: '🌾' },
  { to: '/votacoes', label: 'Votações', icon: '🗳️' },
]

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <span className="logo-icon">🇧🇷</span>
          <div>
            <h1>Observatório</h1>
            <p>Gestão Pública</p>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p>Fontes:</p>
        <a
          href="https://api.portaldatransparencia.gov.br/swagger-ui/index.html"
          target="_blank"
          rel="noreferrer"
        >
          Portal da Transparência
        </a>
        <a
          href="https://legis.senado.leg.br/dadosabertos/api-docs/swagger-ui/index.html"
          target="_blank"
          rel="noreferrer"
        >
          API Senado
        </a>
      </div>
    </aside>
  )
}
