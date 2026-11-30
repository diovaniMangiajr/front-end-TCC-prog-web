import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../api/client';
import { listarTccs } from '../api/tccs';
import { DadosImpacto } from '../utils/impactoExclusao';
import { useLookups } from './useLookups';

/**
 * Reúne as entidades e os TCCs necessários para calcular o impacto de uma exclusão em cascata.
 */
export function useDadosImpacto(): DadosImpacto {
  const { departamentos, professores, alunos } = useLookups();
  const tccsQuery = useQuery({ queryKey: queryKeys.tccs(), queryFn: () => listarTccs() });

  return useMemo(
    () => ({ departamentos, professores, alunos, tccs: tccsQuery.data ?? [] }),
    [alunos, departamentos, professores, tccsQuery.data],
  );
}
