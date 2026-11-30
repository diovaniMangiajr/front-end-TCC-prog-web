import { Aluno, Curso, Departamento, Professor, UnidadeAcademica } from '../types/entities';

/** Índices por ID das entidades auxiliares, usados para resolver FKs sem novas requisições. */
export interface MapasEntidades {
  unidadesById: Map<number, UnidadeAcademica>;
  departamentosById: Map<number, Departamento>;
  cursosById: Map<number, Curso>;
  alunosById: Map<number, Aluno>;
  professoresById: Map<number, Professor>;
}

/** Indexa uma lista por `id` para consultas O(1). */
export function indexarPorId<T extends { id: number }>(itens: T[]): Map<number, T> {
  return new Map(itens.map((item) => [item.id, item]));
}

export function unidadeDoDepartamento(
  departamentoId: number,
  mapas: Pick<MapasEntidades, 'departamentosById' | 'unidadesById'>,
): UnidadeAcademica | undefined {
  const departamento = mapas.departamentosById.get(departamentoId);
  return departamento ? mapas.unidadesById.get(departamento.unidade_academica) : undefined;
}

export function departamentoDoProfessor(
  professorId: number,
  mapas: Pick<MapasEntidades, 'professoresById' | 'departamentosById'>,
): Departamento | undefined {
  const professor = mapas.professoresById.get(professorId);
  return professor ? mapas.departamentosById.get(professor.departamento) : undefined;
}

export function unidadeDoProfessor(
  professorId: number,
  mapas: Pick<MapasEntidades, 'professoresById' | 'departamentosById' | 'unidadesById'>,
): UnidadeAcademica | undefined {
  const departamento = departamentoDoProfessor(professorId, mapas);
  return departamento ? mapas.unidadesById.get(departamento.unidade_academica) : undefined;
}

export function cursoDoAluno(
  alunoId: number,
  mapas: Pick<MapasEntidades, 'alunosById' | 'cursosById'>,
): Curso | undefined {
  const aluno = mapas.alunosById.get(alunoId);
  return aluno ? mapas.cursosById.get(aluno.curso) : undefined;
}
