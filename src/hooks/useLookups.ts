import { useCallback, useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { listarAlunos } from '../api/alunos';
import { queryKeys } from '../api/client';
import { listarCursos } from '../api/cursos';
import { listarDepartamentos } from '../api/departamentos';
import { listarProfessores } from '../api/professores';
import { listarUnidades } from '../api/unidades';
import { Aluno, Curso, Departamento, Professor, UnidadeAcademica } from '../types/entities';
import {
  cursoDoAluno,
  departamentoDoProfessor,
  indexarPorId,
  unidadeDoDepartamento,
  unidadeDoProfessor,
} from '../utils/relacionamentos';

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

  const unidadesById = useMemo(() => indexarPorId(unidades), [unidades]);
  const departamentosById = useMemo(() => indexarPorId(departamentos), [departamentos]);
  const cursosById = useMemo(() => indexarPorId(cursos), [cursos]);
  const alunosById = useMemo(() => indexarPorId(alunos), [alunos]);
  const professoresById = useMemo(() => indexarPorId(professores), [professores]);

  // useCallback mantém as funções estáveis para as dependências de useMemo das páginas.
  const getUnidadeByDepartamentoId = useCallback(
    (departamentoId: number) =>
      unidadeDoDepartamento(departamentoId, { departamentosById, unidadesById }),
    [departamentosById, unidadesById],
  );

  const getDepartamentoByProfessorId = useCallback(
    (professorId: number) =>
      departamentoDoProfessor(professorId, { professoresById, departamentosById }),
    [departamentosById, professoresById],
  );

  const getUnidadeByProfessorId = useCallback(
    (professorId: number) =>
      unidadeDoProfessor(professorId, { professoresById, departamentosById, unidadesById }),
    [departamentosById, professoresById, unidadesById],
  );

  const getCursoByAlunoId = useCallback(
    (alunoId: number) => cursoDoAluno(alunoId, { alunosById, cursosById }),
    [alunosById, cursosById],
  );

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
