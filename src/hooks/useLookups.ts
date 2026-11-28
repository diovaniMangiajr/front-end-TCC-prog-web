import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { listarAlunos } from '../api/alunos';
import { queryKeys } from '../api/client';
import { listarCursos } from '../api/cursos';
import { listarDepartamentos } from '../api/departamentos';
import { listarProfessores } from '../api/professores';
import { listarUnidades } from '../api/unidades';
import {
  Aluno,
  Curso,
  Departamento,
  Professor,
  UnidadeAcademica,
} from '../types/entities';

const LOOKUP_STALE_TIME = 5 * 60 * 1000;

/**
 * Carrega em paralelo as 5 entidades auxiliares e as indexa em Map por ID (lookup O(1))
 * para resolver relacionamentos de FKs nas tabelas, filtros e gráficos sem requisições extras.
 */
export function useLookups() {
  const [unidadesQuery, departamentosQuery, cursosQuery, alunosQuery, professoresQuery] =
    useQueries({
      queries: [
        {
          queryKey: queryKeys.unidades,
          queryFn: listarUnidades,
          staleTime: LOOKUP_STALE_TIME,
        },
        {
          queryKey: queryKeys.departamentos,
          queryFn: listarDepartamentos,
          staleTime: LOOKUP_STALE_TIME,
        },
        {
          queryKey: queryKeys.cursos,
          queryFn: listarCursos,
          staleTime: LOOKUP_STALE_TIME,
        },
        {
          queryKey: queryKeys.alunos(),
          queryFn: () => listarAlunos(),
          staleTime: LOOKUP_STALE_TIME,
        },
        {
          queryKey: queryKeys.professores(),
          queryFn: () => listarProfessores(),
          staleTime: LOOKUP_STALE_TIME,
        },
      ],
    });

  const unidades = useMemo<UnidadeAcademica[]>(
    () => unidadesQuery.data ?? [],
    [unidadesQuery.data],
  );
  const departamentos = useMemo<Departamento[]>(
    () => departamentosQuery.data ?? [],
    [departamentosQuery.data],
  );
  const cursos = useMemo<Curso[]>(() => cursosQuery.data ?? [], [cursosQuery.data]);
  const alunos = useMemo<Aluno[]>(() => alunosQuery.data ?? [], [alunosQuery.data]);
  const professores = useMemo<Professor[]>(
    () => professoresQuery.data ?? [],
    [professoresQuery.data],
  );

  const unidadesById = useMemo(
    () => new Map<number, UnidadeAcademica>(unidades.map((item) => [item.id, item])),
    [unidades],
  );

  const departamentosById = useMemo(
    () => new Map<number, Departamento>(departamentos.map((item) => [item.id, item])),
    [departamentos],
  );

  const cursosById = useMemo(
    () => new Map<number, Curso>(cursos.map((item) => [item.id, item])),
    [cursos],
  );

  const alunosById = useMemo(
    () => new Map<number, Aluno>(alunos.map((item) => [item.id, item])),
    [alunos],
  );

  const professoresById = useMemo(
    () => new Map<number, Professor>(professores.map((item) => [item.id, item])),
    [professores],
  );

  const getUnidadeByDepartamentoId = (departamentoId: number): UnidadeAcademica | undefined => {
    const dep = departamentosById.get(departamentoId);
    return dep ? unidadesById.get(dep.unidade_academica) : undefined;
  };

  const getDepartamentoByProfessorId = (professorId: number): Departamento | undefined => {
    const prof = professoresById.get(professorId);
    return prof ? departamentosById.get(prof.departamento) : undefined;
  };

  const getUnidadeByProfessorId = (professorId: number): UnidadeAcademica | undefined => {
    const dep = getDepartamentoByProfessorId(professorId);
    return dep ? unidadesById.get(dep.unidade_academica) : undefined;
  };

  const getCursoByAlunoId = (alunoId: number): Curso | undefined => {
    const aluno = alunosById.get(alunoId);
    return aluno ? cursosById.get(aluno.curso) : undefined;
  };

  const isLoading =
    unidadesQuery.isLoading ||
    departamentosQuery.isLoading ||
    cursosQuery.isLoading ||
    alunosQuery.isLoading ||
    professoresQuery.isLoading;

  const isError =
    unidadesQuery.isError ||
    departamentosQuery.isError ||
    cursosQuery.isError ||
    alunosQuery.isError ||
    professoresQuery.isError;

  const refetchAll = async () => {
    await Promise.all([
      unidadesQuery.refetch(),
      departamentosQuery.refetch(),
      cursosQuery.refetch(),
      alunosQuery.refetch(),
      professoresQuery.refetch(),
    ]);
  };

  return {
    unidades,
    departamentos,
    cursos,
    alunos,
    professores,
    unidadesById,
    departamentosById,
    cursosById,
    alunosById,
    professoresById,
    getUnidadeByDepartamentoId,
    getDepartamentoByProfessorId,
    getUnidadeByProfessorId,
    getCursoByAlunoId,
    isLoading,
    isError,
    refetchAll,
  };
}
