import { describe, expect, it } from 'vitest';
import { filtrarPorTexto, normalizarTexto, pluralizar } from './texto';

describe('normalizarTexto', () => {
  it('remove acentos, espaços nas pontas e converte para minúsculas', () => {
    expect(normalizarTexto('  Computação APLICADA ')).toBe('computacao aplicada');
  });
});

describe('filtrarPorTexto', () => {
  const itens = [
    { nome: 'Ciência da Computação', sigla: 'DCC' },
    { nome: 'Estatística', sigla: 'DES' },
  ];
  const campos = [(i: (typeof itens)[number]) => i.nome, (i: (typeof itens)[number]) => i.sigla];

  it('retorna todos os itens quando o termo está vazio', () => {
    expect(filtrarPorTexto(itens, '   ', campos)).toHaveLength(2);
  });

  it('encontra itens ignorando acentos e caixa', () => {
    expect(filtrarPorTexto(itens, 'computacao', campos)).toEqual([itens[0]]);
  });

  it('busca em qualquer um dos campos informados', () => {
    expect(filtrarPorTexto(itens, 'des', campos)).toEqual([itens[1]]);
  });

  it('ignora campos nulos ou indefinidos', () => {
    expect(filtrarPorTexto(itens, 'x', [() => null, () => undefined])).toEqual([]);
  });
});

describe('pluralizar', () => {
  it('usa o singular apenas para 1', () => {
    expect(pluralizar(1, 'curso', 'cursos')).toBe('1 curso');
    expect(pluralizar(0, 'curso', 'cursos')).toBe('0 cursos');
    expect(pluralizar(3, 'curso', 'cursos')).toBe('3 cursos');
  });
});
