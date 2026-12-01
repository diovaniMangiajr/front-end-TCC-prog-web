import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { LoadingState } from './components/StateFeedback';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const TccsPage = lazy(() => import('./pages/TccsPage').then((m) => ({ default: m.TccsPage })));
const TccFormPage = lazy(() =>
  import('./pages/TccFormPage').then((m) => ({ default: m.TccFormPage })),
);
const TccDetailPage = lazy(() =>
  import('./pages/TccDetailPage').then((m) => ({ default: m.TccDetailPage })),
);
const UnidadesPage = lazy(() =>
  import('./pages/UnidadesPage').then((m) => ({ default: m.UnidadesPage })),
);
const DepartamentosPage = lazy(() =>
  import('./pages/DepartamentosPage').then((m) => ({ default: m.DepartamentosPage })),
);
const CursosPage = lazy(() =>
  import('./pages/CursosPage').then((m) => ({ default: m.CursosPage })),
);
const AlunosPage = lazy(() =>
  import('./pages/AlunosPage').then((m) => ({ default: m.AlunosPage })),
);
const ProfessoresPage = lazy(() =>
  import('./pages/ProfessoresPage').then((m) => ({ default: m.ProfessoresPage })),
);
const ProfessorPerfilPage = lazy(() =>
  import('./pages/ProfessorPerfilPage').then((m) => ({ default: m.ProfessorPerfilPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

export function App() {
  return (
    <Suspense fallback={<LoadingState rows={6} />}>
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
    </Suspense>
  );
}
