import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AlunosPage } from './pages/AlunosPage';
import { CursosPage } from './pages/CursosPage';
import { DashboardPage } from './pages/DashboardPage';
import { DepartamentosPage } from './pages/DepartamentosPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfessorPerfilPage } from './pages/ProfessorPerfilPage';
import { ProfessoresPage } from './pages/ProfessoresPage';
import { TccDetailPage } from './pages/TccDetailPage';
import { TccFormPage } from './pages/TccFormPage';
import { TccsPage } from './pages/TccsPage';
import { UnidadesPage } from './pages/UnidadesPage';

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/tccs" element={<TccsPage />} />
        <Route path="/tccs/novo" element={<TccFormPage />} />
        <Route path="/tccs/:id" element={<TccDetailPage />} />
        <Route path="/tccs/:id/editar" element={<TccFormPage />} />
        <Route path="/unidades" element={<UnidadesPage />} />
        <Route path="/departamentos" element={<DepartamentosPage />} />
        <Route path="/cursos" element={<CursosPage />} />
        <Route path="/alunos" element={<AlunosPage />} />
        <Route path="/professores" element={<ProfessoresPage />} />
        <Route path="/professores/:id" element={<ProfessorPerfilPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
