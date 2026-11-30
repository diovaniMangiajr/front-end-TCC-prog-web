import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CHAVE_HISTORICO,
  EVENTO_HISTORICO,
  LIMITE_REGISTROS_POR_TCC,
  lerHistoricoStatus,
  registrarAlteracaoStatus,
  removerHistoricoStatus,
} from './historicoStatus';

describe('historicoStatus', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('registra alterações e lê do mais recente para o mais antigo', () => {
    registrarAlteracaoStatus(1, '0', '1', 'individual', new Date('2026-11-01T10:00:00Z'));
    registrarAlteracaoStatus(1, '1', '2', 'massa', new Date('2026-11-02T10:00:00Z'));

    expect(lerHistoricoStatus(1)).toEqual([
      { de: '1', para: '2', em: '2026-11-02T10:00:00.000Z', origem: 'massa' },
      { de: '0', para: '1', em: '2026-11-01T10:00:00.000Z', origem: 'individual' },
    ]);
    expect(lerHistoricoStatus(2)).toEqual([]);
  });

  it('ignora alterações para o mesmo status', () => {
    registrarAlteracaoStatus(1, '2', '2');
    expect(lerHistoricoStatus(1)).toEqual([]);
  });

  it('mantém apenas os registros mais recentes dentro do limite', () => {
    for (let i = 0; i < LIMITE_REGISTROS_POR_TCC + 5; i += 1) {
      registrarAlteracaoStatus(1, i % 2 === 0 ? '0' : '1', i % 2 === 0 ? '1' : '0');
    }
    expect(lerHistoricoStatus(1)).toHaveLength(LIMITE_REGISTROS_POR_TCC);
  });

  it('remove o histórico de TCCs excluídos', () => {
    registrarAlteracaoStatus(1, '0', '1');
    registrarAlteracaoStatus(2, '0', '3');
    removerHistoricoStatus([1]);
    expect(lerHistoricoStatus(1)).toEqual([]);
    expect(lerHistoricoStatus(2)).toHaveLength(1);
  });

  it('descarta dados corrompidos sem lançar erro', () => {
    window.localStorage.setItem(CHAVE_HISTORICO, '{não é json');
    expect(lerHistoricoStatus(1)).toEqual([]);

    window.localStorage.setItem(
      CHAVE_HISTORICO,
      JSON.stringify({ 1: [{ de: '9', para: '1', em: 'x', origem: 'individual' }, 'lixo'] }),
    );
    expect(lerHistoricoStatus(1)).toEqual([]);
  });

  it('avisa a interface quando o histórico muda', () => {
    const ouvinte = vi.fn();
    window.addEventListener(EVENTO_HISTORICO, ouvinte);
    registrarAlteracaoStatus(1, '0', '1');
    window.removeEventListener(EVENTO_HISTORICO, ouvinte);
    expect(ouvinte).toHaveBeenCalledTimes(1);
  });
});
