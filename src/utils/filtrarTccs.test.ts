import { describe, expect, it } from 'vitest';
import { alunos, criarTcc, departamentos, professores } from '../test/fixtures';
import { FiltrosClienteTcc, filtrarTccs } from './filtrarTccs';
import { indexarPorId } from './relacionamentos';

const mapas = {
  alunosById: indexarPorId(alunos),
  professoresById: indexarPorId(professores),
  departamentosById: indexarPorId(departamentos),
};

const semFiltros: FiltrosClienteTcc = {
  status: '',
  tipo: '',
  idioma: '',
  semestre: '',
  curso: '',
  orientador: '',
  coorientador: '',
  departamento: '',
  unidade: '',
};

// TCC 1: aluno de SI, orientador do DCC/ICET. TCC 2: aluno de EC, orientador do DEC/EENG.
const tccs = [
  criarTcc(1, { status: '2', tipo: 'ARTIGO', coorientador: 2000 }),
  criarTcc(2, { aluno: 2, orientador: 2000, idioma: 'EN', semestre_letivo_defesa: '2026/1' }),
  criarTcc(3, { semestre_letivo_defesa: null }),
];

function ids(filtros: Partial<FiltrosClienteTcc>) {
  return filtrarTccs(tccs, { ...semFiltros, ...filtros }, mapas).map((tcc) => tcc.id);
}

describe('filtrarTccs', () => {
  it('retorna todos quando não há filtros', () => {
    expect(ids({})).toEqual([1, 2, 3]);
  });

  it('filtra pelos campos do próprio TCC', () => {
    expect(ids({ status: '2' })).toEqual([1]);
    expect(ids({ tipo: 'ARTIGO' })).toEqual([1]);
    expect(ids({ idioma: 'EN' })).toEqual([2]);
    expect(ids({ semestre: '2026/1' })).toEqual([2]);
  });

  it('compara orientador e coorientador pelo id vindo da URL', () => {
    expect(ids({ orientador: '2000' })).toEqual([2]);
    expect(ids({ coorientador: '2000' })).toEqual([1]);
  });

  it('filtra curso pelo aluno do TCC', () => {
    expect(ids({ curso: '200' })).toEqual([2]);
  });

  it('filtra departamento e unidade pelo orientador', () => {
    expect(ids({ departamento: '10' })).toEqual([1, 3]);
    expect(ids({ unidade: '2' })).toEqual([2]);
  });

  it('combina filtros com E lógico', () => {
    expect(ids({ unidade: '1', status: '0' })).toEqual([3]);
    expect(ids({ unidade: '1', idioma: 'EN' })).toEqual([]);
  });

  it('exclui TCCs cujas relações não puderam ser resolvidas', () => {
    const orfao = criarTcc(9, { aluno: 999, orientador: 999 });
    expect(filtrarTccs([orfao], { ...semFiltros, curso: '100' }, mapas)).toEqual([]);
    expect(filtrarTccs([orfao], { ...semFiltros, unidade: '1' }, mapas)).toEqual([]);
  });
});
