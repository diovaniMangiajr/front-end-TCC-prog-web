import { describe, expect, it } from 'vitest';
import { criarTcc } from '../test/fixtures';
import { participacoesDoProfessor } from './participacoesProfessor';

const tccs = [
  criarTcc(1, { orientador: 10, presidente: 10, primeiro_membro: 11, segundo_membro: 12 }),
  criarTcc(2, {
    orientador: 11,
    coorientador: 10,
    presidente: 11,
    primeiro_membro: 12,
    segundo_membro: 13,
  }),
  criarTcc(3, { orientador: 12, presidente: 12, primeiro_membro: 10, segundo_membro: 10 }),
  criarTcc(4, { orientador: 13, presidente: 13, primeiro_membro: 11, segundo_membro: 12 }),
];

describe('participacoesDoProfessor', () => {
  it('separa orientações, coorientações e participações em banca', () => {
    const resultado = participacoesDoProfessor(10, tccs);

    expect(resultado.orientados.map((t) => t.id)).toEqual([1]);
    expect(resultado.coorientados.map((t) => t.id)).toEqual([2]);
    expect(resultado.bancas.map((b) => [b.tcc.id, b.papeis])).toEqual([
      [1, ['presidente']],
      [3, ['primeiro_membro', 'segundo_membro']],
    ]);
  });

  it('retorna listas vazias para professor sem participações', () => {
    expect(participacoesDoProfessor(99, tccs)).toEqual({
      orientados: [],
      coorientados: [],
      bancas: [],
    });
  });
});
