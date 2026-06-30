import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Visão Geral', icon: '📊' },
  { to: '/deputados', label: 'Deputados', icon: '🏛️' },
  { to: '/senadores', label: 'Senadores', icon: '⚖️' },
  { to: '/proposicoes', label: 'Proposições', icon: '📜' },
  { to: '/materias', label: 'Matérias', icon: '📋' },
  { to: '/votacoes', label: 'Votações', icon: '🗳️' },
];

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <span className="logo-icon">🇧🇷</span>
          <div>
            <h1>Legislação</h1>
            <p>Dashboard Nacional</p>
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
        <a href="https://dadosabertos.camara.leg.br/swagger/api.html" target="_blank" rel="noreferrer">
          API Câmara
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
  );
}
