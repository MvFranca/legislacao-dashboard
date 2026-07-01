import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Sidebar } from './components/Sidebar'
import { DashboardPage } from './pages/DashboardPage'
import { TransferenciasEstadosPage } from './pages/TransferenciasEstadosPage'
import { TransferenciasMunicipiosPage } from './pages/TransferenciasMunicipiosPage'
import { ViagensPage } from './pages/ViagensPage'
import { EmendasPage } from './pages/EmendasPage'
import { PessoalPage } from './pages/PessoalPage'
import { SenadoresPage } from './pages/SenadoresPage'
import { ProposicoesPage } from './pages/ProposicoesPage'
import { TemasRegionaisPage } from './pages/TemasRegionaisPage'
import { VotacoesPage } from './pages/VotacoesPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/transferencias/estados" element={<TransferenciasEstadosPage />} />
            <Route path="/transferencias/municipios" element={<TransferenciasMunicipiosPage />} />
            <Route path="/viagens" element={<ViagensPage />} />
            <Route path="/emendas" element={<EmendasPage />} />
            <Route path="/pessoal" element={<PessoalPage />} />
            <Route path="/senadores" element={<SenadoresPage />} />
            <Route path="/proposicoes" element={<ProposicoesPage />} />
            <Route path="/temas-regionais" element={<TemasRegionaisPage />} />
            <Route path="/votacoes" element={<VotacoesPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
