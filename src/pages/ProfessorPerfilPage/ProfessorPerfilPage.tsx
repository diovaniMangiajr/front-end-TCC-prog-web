import { useMemo } from 'react';
import {
  Anchor,
  Button,
  Card,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { queryKeys } from '../../api/client';
import { listarTccs } from '../../api/tccs';
import { DataTable, DataTableColumn } from '../../components/DataTable';
import { ErrorState } from '../../components/StateFeedback';
import { StatusBadge } from '../../components/StatusBadge';
import { useLookups } from '../../hooks/useLookups';
import { TCC } from '../../types/entities';
import { getErrorMessage } from '../../utils/drfErrors';
import {
  PAPEL_BANCA_LABELS,
  ParticipacaoBanca,
  participacoesDoProfessor,
} from '../../utils/participacoesProfessor';

interface ResumoProps {
  rotulo: string;
  valor: number;
}

function Resumo({ rotulo, valor }: ResumoProps) {
  return (
    <Card component="article" p="md">
      <Text size="xs" fw={600} c="dimmed" tt="uppercase">
        {rotulo}
      </Text>
      <Text fz={28} fw={700} mt={4} className="mono">
        {valor}
      </Text>
    </Card>
  );
}

export function ProfessorPerfilPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const professorId = Number(id);

  const {
    professoresById,
    alunosById,
    getDepartamentoByProfessorId,
    getUnidadeByProfessorId,
    isLoading: lookupsLoading,
    isError: lookupsError,
    refetchAll,
  } = useLookups();
  const tccsQuery = useQuery({ queryKey: queryKeys.tccs(), queryFn: () => listarTccs() });

  const professor = professoresById.get(professorId);
  const departamento = getDepartamentoByProfessorId(professorId);
  const unidade = getUnidadeByProfessorId(professorId);

  const participacoes = useMemo(
    () => participacoesDoProfessor(professorId, tccsQuery.data ?? []),
    [professorId, tccsQuery.data],
  );

  const abrirTcc = (tcc: TCC) => navigate(`/tccs/${tcc.id}`);

  const colunasTcc = useMemo<DataTableColumn<TCC>[]>(
    () => [
      {
        key: 'titulo',
        header: 'Título',
        sortValue: (tcc) => tcc.titulo,
        render: (tcc) => (
          <Anchor
            component={Link}
            to={`/tccs/${tcc.id}`}
            size="sm"
            fw={500}
            c="inherit"
            underline="hover"
            lineClamp={2}
            onClick={(event) => event.stopPropagation()}
          >
            {tcc.titulo}
          </Anchor>
        ),
      },
      {
        key: 'aluno',
        header: 'Aluno',
        sortValue: (tcc) => alunosById.get(tcc.aluno)?.nome ?? '',
        render: (tcc) => {
          const aluno = alunosById.get(tcc.aluno);
          return aluno ? (
            <div>
              <Text size="sm">{aluno.nome}</Text>
              <Text size="xs" c="dimmed" className="mono">
                {aluno.matricula}
              </Text>
            </div>
          ) : (
            <Text size="sm" c="dimmed" className="mono">
              #{tcc.aluno}
            </Text>
          );
        },
      },
      {
        key: 'semestre',
        header: 'Semestre',
        width: 110,
        sortValue: (tcc) => tcc.semestre_letivo_defesa ?? '',
        render: (tcc) => (
          <Text size="sm" className="mono">
            {tcc.semestre_letivo_defesa || '—'}
          </Text>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        width: 150,
        sortValue: (tcc) => tcc.status,
        render: (tcc) => <StatusBadge status={tcc.status} label={tcc.status_display} />,
      },
    ],
    [alunosById],
  );

  const colunasBanca = useMemo<DataTableColumn<ParticipacaoBanca>[]>(
    () => [
      {
        key: 'papel',
        header: 'Papel',
        width: 140,
        sortValue: (p) => p.papeis.map((papel) => PAPEL_BANCA_LABELS[papel]).join(', '),
        render: (p) => (
          <Text size="sm">{p.papeis.map((papel) => PAPEL_BANCA_LABELS[papel]).join(', ')}</Text>
        ),
      },
      ...colunasTcc.map((coluna): DataTableColumn<ParticipacaoBanca> => ({
        ...coluna,
        render: (p) => coluna.render(p.tcc),
        sortValue: coluna.sortValue ? (p) => coluna.sortValue!(p.tcc) : undefined,
      })),
    ],
    [colunasTcc],
  );

  const voltar = () => navigate('/professores');
  const carregando = lookupsLoading || tccsQuery.isLoading;

  let conteudo;
  if (carregando) {
    conteudo = (
      <Stack gap="md" role="status" aria-busy="true" aria-label="Carregando perfil">
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          <Skeleton height={92} radius="md" />
          <Skeleton height={92} radius="md" />
          <Skeleton height={92} radius="md" />
        </SimpleGrid>
        <Skeleton height={220} radius="md" />
      </Stack>
    );
  } else if (lookupsError || tccsQuery.isError) {
    conteudo = (
      <ErrorState
        message={
          tccsQuery.isError
            ? getErrorMessage(tccsQuery.error)
            : 'Não foi possível carregar os dados do professor.'
        }
        onRetry={() => {
          void refetchAll();
          void tccsQuery.refetch();
        }}
      />
    );
  } else if (!professor) {
    conteudo = (
      <ErrorState
        title="Professor não encontrado"
        message="O professor solicitado não existe ou foi excluído."
      />
    );
  } else {
    conteudo = (
      <Stack gap="lg">
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          <Resumo rotulo="Orientações" valor={participacoes.orientados.length} />
          <Resumo rotulo="Coorientações" valor={participacoes.coorientados.length} />
          <Resumo rotulo="Bancas" valor={participacoes.bancas.length} />
        </SimpleGrid>

        <Stack gap="xs" component="section" aria-labelledby="perfil-orientados">
          <Title order={3} id="perfil-orientados">
            TCCs orientados
          </Title>
          <DataTable
            data={participacoes.orientados}
            columns={colunasTcc}
            getRowKey={(tcc) => tcc.id}
            onRowClick={abrirTcc}
            emptyTitle="Nenhuma orientação"
            emptyDescription="Este professor ainda não orienta nenhum TCC."
            minWidth={640}
          />
        </Stack>

        <Stack gap="xs" component="section" aria-labelledby="perfil-coorientados">
          <Title order={3} id="perfil-coorientados">
            TCCs coorientados
          </Title>
          <DataTable
            data={participacoes.coorientados}
            columns={colunasTcc}
            getRowKey={(tcc) => tcc.id}
            onRowClick={abrirTcc}
            emptyTitle="Nenhuma coorientação"
            emptyDescription="Este professor ainda não coorienta nenhum TCC."
            minWidth={640}
          />
        </Stack>

        <Stack gap="xs" component="section" aria-labelledby="perfil-bancas">
          <Title order={3} id="perfil-bancas">
            Participações em bancas
          </Title>
          <DataTable
            data={participacoes.bancas}
            columns={colunasBanca}
            getRowKey={(p) => p.tcc.id}
            onRowClick={(p) => abrirTcc(p.tcc)}
            emptyTitle="Nenhuma participação em banca"
            emptyDescription="Este professor ainda não compõe nenhuma banca examinadora."
            minWidth={760}
          />
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack gap="md" component="section" aria-labelledby="titulo-perfil-professor">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm" component="header">
        <div>
          <Button
            variant="subtle"
            size="xs"
            leftSection={<IconArrowLeft size={14} />}
            onClick={voltar}
            mb={4}
          >
            Voltar para professores
          </Button>
          <Title order={2} id="titulo-perfil-professor">
            {professor?.nome ?? 'Perfil do professor'}
          </Title>
          {departamento ? (
            <Text size="sm" c="dimmed">
              {departamento.nome} ·{' '}
              <span className="mono">
                {departamento.sigla}
                {unidade ? ` / ${unidade.sigla}` : ''}
              </span>
            </Text>
          ) : null}
        </div>
      </Group>

      {conteudo}
    </Stack>
  );
}
