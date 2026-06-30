import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { DeputadosPage } from './pages/DeputadosPage';
import { SenadoresPage } from './pages/SenadoresPage';
import { ProposicoesPage } from './pages/ProposicoesPage';
import { MateriasPage } from './pages/MateriasPage';
import { VotacoesPage } from './pages/VotacoesPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/deputados" element={<DeputadosPage />} />
            <Route path="/senadores" element={<SenadoresPage />} />
            <Route path="/proposicoes" element={<ProposicoesPage />} />
            <Route path="/materias" element={<MateriasPage />} />
            <Route path="/votacoes" element={<VotacoesPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
