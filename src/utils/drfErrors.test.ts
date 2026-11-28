import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import { getErrorMessage, parseDrfError } from './drfErrors';

function makeAxiosError(status: number, data: unknown): AxiosError {
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
    status,
    statusText: 'Error',
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
    data,
  });
}

describe('parseDrfError', () => {
  it('extrai erros por campo retornados pelo DRF', () => {
    const err = makeAxiosError(400, {
      matricula: ['Já existe um aluno com esta matrícula.'],
      nome: ['Este campo é obrigatório.'],
    });

    const parsed = parseDrfError(err);
    expect(parsed.status).toBe(400);
    expect(parsed.fieldErrors).toEqual({
      matricula: 'Já existe um aluno com esta matrícula.',
      nome: 'Este campo é obrigatório.',
    });
    expect(parsed.message).toContain('matricula');
  });

  it('prioriza detail e non_field_errors na mensagem geral', () => {
    const err = makeAxiosError(400, {
      non_field_errors: ['Orientador e coorientador devem ser distintos.'],
      orientador: ['Inválido.'],
    });

    const parsed = parseDrfError(err);
    expect(parsed.message).toBe('Orientador e coorientador devem ser distintos.');
    expect(parsed.fieldErrors.orientador).toBe('Inválido.');
  });

  it('trata erro de rede sem resposta do servidor', () => {
    const err = new AxiosError('Network Error', 'ERR_NETWORK');
    const parsed = parseDrfError(err);

    expect(parsed.status).toBeUndefined();
    expect(parsed.message).toContain('conectar ao servidor');
  });

  it('trata erro 500 de forma amigável', () => {
    const err = makeAxiosError(500, 'Internal Server Error');
    expect(getErrorMessage(err)).toContain('Erro interno no servidor');
  });
});
