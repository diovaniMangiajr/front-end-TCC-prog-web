import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { queryKeys } from '../../../api/client';
import { Aluno, Professor } from '../../../types/entities';
import { TccForm } from './TccForm';

const alunos: Aluno[] = [{ id: 1, nome: 'Maria Souza', matricula: '20231000', curso: 1 }];
const professores: Professor[] = [
  { id: 10, nome: 'Ana Lima', departamento: 1 },
  { id: 11, nome: 'Bruno Reis', departamento: 1 },
  { id: 12, nome: 'Carla Dias', departamento: 1 },
];

function renderizar(onSalvar = vi.fn().mockResolvedValue(undefined)) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  queryClient.setQueryData(queryKeys.unidades, []);
  queryClient.setQueryData(queryKeys.departamentos, []);
  queryClient.setQueryData(queryKeys.cursos, []);
  queryClient.setQueryData(queryKeys.alunos(), alunos);
  queryClient.setQueryData(queryKeys.professores(), professores);

  const { container } = render(
    <QueryClientProvider client={queryClient}>
      <MantineProvider env="test">
        <Notifications />
        <TccForm tcc={null} onSalvar={onSalvar} onCancelar={vi.fn()} progressoUpload={null} />
      </MantineProvider>
    </QueryClientProvider>,
  );
  return { onSalvar, container };
}

async function escolher(campo: HTMLElement, opcao: RegExp) {
  await userEvent.click(campo);
  await userEvent.click(await screen.findByRole('option', { name: opcao }));
}

function selectsDeProfessor() {
  const [orientador, presidente, primeiro, segundo] =
    screen.getAllByPlaceholderText('Selecione o professor');
  return { orientador, presidente, primeiro, segundo };
}

async function preencherDadosBasicos() {
  await userEvent.type(screen.getByLabelText(/Título/), 'Plataforma de ensino');
  await userEvent.type(screen.getByLabelText(/Resumo/), 'Resumo do trabalho.');
  await userEvent.type(screen.getByPlaceholderText('Ex.: educação, software'), 'educação{enter}');
  await escolher(screen.getByPlaceholderText('Selecione o tipo'), /Monografia/);
  await escolher(screen.getByPlaceholderText('Selecione o idioma'), /Português/);
  await escolher(screen.getByPlaceholderText('Busque pelo nome ou matrícula'), /Maria Souza/);
}

describe('TccForm', () => {
  it('impede o envio e mostra os erros dos campos obrigatórios', async () => {
    const { onSalvar } = renderizar();
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar TCC' }));

    expect(await screen.findByText('Informe o título.')).toBeInTheDocument();
    expect(screen.getByText('Informe ao menos uma palavra-chave.')).toBeInTheDocument();
    expect(screen.getByText('Selecione o presidente da banca.')).toBeInTheDocument();
    expect(onSalvar).not.toHaveBeenCalled();
  });

  it('preenche o presidente com o orientador e valida a banca distinta', async () => {
    const { onSalvar } = renderizar();
    await preencherDadosBasicos();

    const campos = selectsDeProfessor();
    await escolher(campos.orientador, /Ana Lima/);
    expect(campos.presidente).toHaveValue('Ana Lima');

    await escolher(campos.primeiro, /Ana Lima/);
    await escolher(campos.segundo, /Bruno Reis/);
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar TCC' }));

    expect(
      await screen.findByText('Os membros da banca devem ser distintos entre si.'),
    ).toBeInTheDocument();
    expect(onSalvar).not.toHaveBeenCalled();
  });

  it('envia o FormData com o PDF selecionado', async () => {
    const { onSalvar, container } = renderizar();
    await preencherDadosBasicos();

    const campos = selectsDeProfessor();
    await escolher(campos.orientador, /Ana Lima/);
    await escolher(campos.primeiro, /Bruno Reis/);
    await escolher(campos.segundo, /Carla Dias/);

    const pdf = new File(['%PDF-1.4'], 'tcc.pdf', { type: 'application/pdf' });
    const inputArquivo = container.querySelector('input[type="file"]') as HTMLInputElement;
    await userEvent.upload(inputArquivo, pdf);

    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar TCC' }));

    await waitFor(() => expect(onSalvar).toHaveBeenCalledTimes(1));
    const formData = onSalvar.mock.calls[0][0] as FormData;
    expect(formData.get('titulo')).toBe('Plataforma de ensino');
    expect(formData.get('palavras_chave')).toBe('educação');
    expect(formData.get('tipo')).toBe('MONOGRAFIA');
    expect(formData.get('aluno')).toBe('1');
    expect(formData.get('presidente')).toBe('10');
    expect(formData.get('primeiro_membro')).toBe('11');
    expect(formData.get('segundo_membro')).toBe('12');
    expect(formData.get('coorientador')).toBe('');
    expect((formData.get('arquivo') as File).name).toBe('tcc.pdf');
  });
});
