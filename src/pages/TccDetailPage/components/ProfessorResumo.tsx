import { Anchor, Text } from '@mantine/core';
import { Link } from 'react-router-dom';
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
      {professor ? (
        <Anchor
          component={Link}
          to={`/professores/${professorId}`}
          size="sm"
          fw={500}
          c="inherit"
          underline="hover"
        >
          {professor.nome}
        </Anchor>
      ) : (
        <Text size="sm" fw={500}>
          #{professorId}
        </Text>
      )}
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
