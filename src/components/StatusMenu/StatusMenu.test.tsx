import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { StatusMenu } from './StatusMenu';

function renderizar(onChange = vi.fn(), onClickLinha = vi.fn()) {
  render(
    <MantineProvider env="test">
      <div onClick={onClickLinha}>
        <StatusMenu status="1" label="Enviado" onChange={onChange} />
      </div>
    </MantineProvider>,
  );
  return { onChange, onClickLinha };
}

describe('StatusMenu', () => {
  it('lista os status e desabilita o atual', async () => {
    renderizar();
    await userEvent.click(screen.getByRole('button', { name: 'Alterar status (atual: Enviado)' }));

    expect(await screen.findByRole('menuitem', { name: 'Aprovado' })).toBeEnabled();
    expect(screen.getByRole('menuitem', { name: 'Enviado' })).toBeDisabled();
  });

  it('informa o novo status sem propagar o clique para a linha da tabela', async () => {
    const { onChange, onClickLinha } = renderizar();
    await userEvent.click(screen.getByRole('button', { name: 'Alterar status (atual: Enviado)' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Reprovado' }));

    expect(onChange).toHaveBeenCalledWith('3');
    expect(onClickLinha).not.toHaveBeenCalled();
  });
});
