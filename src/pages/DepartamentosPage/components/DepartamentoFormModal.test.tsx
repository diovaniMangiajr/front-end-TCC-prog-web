import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import { UnidadeAcademica } from '../../../types/entities';
import { DepartamentoFormModal } from './DepartamentoFormModal';

const unidades: UnidadeAcademica[] = [
  { id: 1, nome: 'Instituto de Ciências Exatas e Tecnológicas', sigla: 'ICET' },
  { id: 2, nome: 'Escola de Engenharia', sigla: 'EENG' },
];

function renderizar(onSalvar = vi.fn().mockResolvedValue(undefined), onClose = vi.fn()) {
  render(
    <MantineProvider env="test">
      <Notifications />
      <DepartamentoFormModal
        opened
        onClose={onClose}
        departamento={null}
        unidades={unidades}
        onSalvar={onSalvar}
      />
    </MantineProvider>,
  );
  return { onSalvar, onClose };
}

describe('DepartamentoFormModal', () => {
  it('exibe as mensagens de validação ao enviar vazio', async () => {
    const { onSalvar } = renderizar();
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByText('Informe o nome.')).toBeInTheDocument();
    expect(screen.getByText('Informe a sigla.')).toBeInTheDocument();
    expect(screen.getByText('Selecione a unidade acadêmica.')).toBeInTheDocument();
    expect(onSalvar).not.toHaveBeenCalled();
  });

  it('envia o payload com a unidade convertida para número e fecha o modal', async () => {
    const { onSalvar, onClose } = renderizar();
    await userEvent.type(screen.getByLabelText(/Nome/), 'Ciência da Computação');
    await userEvent.type(screen.getByLabelText(/Sigla/), 'DCC');
    await userEvent.click(screen.getByPlaceholderText('Selecione a unidade'));
    await userEvent.click(await screen.findByRole('option', { name: /EENG/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    await waitFor(() =>
      expect(onSalvar).toHaveBeenCalledWith({
        nome: 'Ciência da Computação',
        sigla: 'DCC',
        unidade_academica: 2,
      }),
    );
    expect(onClose).toHaveBeenCalled();
  });

  it('mostra no campo o erro de unicidade devolvido pelo DRF', async () => {
    const erro = new AxiosError('Bad Request', 'ERR_BAD_REQUEST', undefined, undefined, {
      status: 400,
      statusText: 'Bad Request',
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
      data: { sigla: ['departamento com este sigla já existe.'] },
    });
    const { onClose } = renderizar(vi.fn().mockRejectedValue(erro));
    await userEvent.type(screen.getByLabelText(/Nome/), 'Computação');
    await userEvent.type(screen.getByLabelText(/Sigla/), 'DCC');
    await userEvent.click(screen.getByPlaceholderText('Selecione a unidade'));
    await userEvent.click(await screen.findByRole('option', { name: /ICET/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findAllByText('departamento com este sigla já existe.')).not.toHaveLength(
      0,
    );
    expect(onClose).not.toHaveBeenCalled();
  });
});
