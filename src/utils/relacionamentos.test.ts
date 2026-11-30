import { describe, expect, it } from 'vitest';
import { alunos, cursos, departamentos, professores, unidades } from '../test/fixtures';
import {
  cursoDoAluno,
  departamentoDoProfessor,
  indexarPorId,
  unidadeDoDepartamento,
  unidadeDoProfessor,
} from './relacionamentos';

const mapas = {
  unidadesById: indexarPorId(unidades),
  departamentosById: indexarPorId(departamentos),
  cursosById: indexarPorId(cursos),
  alunosById: indexarPorId(alunos),
  professoresById: indexarPorId(professores),
};

describe('indexarPorId', () => {
  it('cria um Map indexado pelo id', () => {
    expect(mapas.cursosById.get(200)?.sigla).toBe('EC');
    expect(mapas.cursosById.size).toBe(2);
  });
});

describe('joins entre entidades', () => {
  it('resolve departamento -> unidade', () => {
    expect(unidadeDoDepartamento(20, mapas)?.sigla).toBe('EENG');
  });

  it('resolve professor -> departamento -> unidade', () => {
    expect(departamentoDoProfessor(1000, mapas)?.sigla).toBe('DCC');
    expect(unidadeDoProfessor(1000, mapas)?.sigla).toBe('ICET');
  });

  it('resolve aluno -> curso', () => {
    expect(cursoDoAluno(2, mapas)?.codigo).toBe('G020');
  });

  it('retorna undefined quando algum elo da cadeia não existe', () => {
    expect(unidadeDoDepartamento(999, mapas)).toBeUndefined();
    expect(unidadeDoProfessor(999, mapas)).toBeUndefined();
    expect(cursoDoAluno(999, mapas)).toBeUndefined();
    const semUnidade = { ...mapas, unidadesById: new Map() };
    expect(unidadeDoProfessor(1000, semUnidade)).toBeUndefined();
  });
});
