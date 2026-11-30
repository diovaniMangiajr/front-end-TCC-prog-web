import { Text } from '@mantine/core';
import { useLookups } from '../../../hooks/useLookups';

interface ProfessorResumoProps {
  professorId: number | null;
  vazio?: string;
}

/** Nome do professor com departamento/unidade na linha secundária. */
export function ProfessorResumo({ professorId, vazio = '—' }: ProfessorResumoProps) {
  const { professoresById, getDepartamentoByProfessorId, getUnidadeByProfessorId } = useLookups();

  if (professorId === null) {
    return (
      <Text size="sm" c="dimmed">
        {vazio}
      </Text>
    );
  }

  const professor = professoresById.get(professorId);
  const departamento = getDepartamentoByProfessorId(professorId);
  const unidade = getUnidadeByProfessorId(professorId);

  return (
    <div>
      <Text size="sm" fw={500}>
        {professor?.nome ?? `#${professorId}`}
      </Text>
      {departamento ? (
        <Text size="xs" c="dimmed">
          <span className="mono">
            {departamento.sigla}
            {unidade ? ` / ${unidade.sigla}` : ''}
          </span>{' '}
          · {departamento.nome}
        </Text>
      ) : null}
    </div>
  );
}
