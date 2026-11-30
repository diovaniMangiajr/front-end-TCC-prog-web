import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { queryKeys } from '../../api/client';
import {
  alunos,
  criarTcc,
  cursos,
  departamentos,
  professores,
  unidades,
} from '../../test/fixtures';
import { ProfessorPerfilPage } from './ProfessorPerfilPage';

function renderizar(url: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  queryClient.setQueryData(queryKeys.unidades, unidades);
  queryClient.setQueryData(queryKeys.departamentos, departamentos);
  queryClient.setQueryData(queryKeys.cursos, cursos);
  queryClient.setQueryData(queryKeys.alunos(), alunos);
  queryClient.setQueryData(queryKeys.professores(), professores);
  queryClient.setQueryData(queryKeys.tccs(), [
    criarTcc(1, { titulo: 'Orientado pela Ana', orientador: 1000, presidente: 1000 }),
    criarTcc(2, {
      titulo: 'Coorientado pela Ana',
      orientador: 2000,
      coorientador: 1000,
      presidente: 2000,
      primeiro_membro: 1000,
    }),
  ]);

  render(
    <QueryClientProvider client={queryClient}>
      <MantineProvider env="test">
        <MemoryRouter initialEntries={[url]}>
          <Routes>
            <Route path="/professores/:id" element={<ProfessorPerfilPage />} />
          </Routes>
        </MemoryRouter>
      </MantineProvider>
    </QueryClientProvider>,
  );
}

describe('ProfessorPerfilPage', () => {
  it('mostra os dados do professor e separa orientações, coorientações e bancas', () => {
    renderizar('/professores/1000');

    expect(screen.getByRole('heading', { level: 2, name: 'Ana Lima' })).toBeInTheDocument();
    expect(screen.getByText('DCC / ICET')).toBeInTheDocument();

    const orientados = screen.getByRole('region', { name: 'TCCs orientados' });
    expect(within(orientados).getByText('Orientado pela Ana')).toBeInTheDocument();

    const coorientados = screen.getByRole('region', { name: 'TCCs coorientados' });
    expect(within(coorientados).getByText('Coorientado pela Ana')).toBeInTheDocument();

    const bancas = screen.getByRole('region', { name: 'Participações em bancas' });
    expect(within(bancas).getByText('Presidente')).toBeInTheDocument();
    expect(within(bancas).getByText('1º membro')).toBeInTheDocument();
  });

  it('informa quando o professor não existe', () => {
    renderizar('/professores/999');
    expect(screen.getByText('Professor não encontrado')).toBeInTheDocument();
  });
});
