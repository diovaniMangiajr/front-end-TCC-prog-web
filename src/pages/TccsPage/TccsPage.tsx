import { useMemo } from 'react';
import { ActionIcon, Button, Group, Stack, Text, Title, Tooltip } from '@mantine/core';
import { IconFileTypePdf, IconFilterOff } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../api/client';
import { listarTccs } from '../../api/tccs';
import { DataTable, DataTableColumn } from '../../components/DataTable';
import { StatusBadge } from '../../components/StatusBadge';
import { useLookups } from '../../hooks/useLookups';
import { IDIOMA_LABELS, TIPO_LABELS } from '../../types/choices';
import { TCC } from '../../types/entities';
import { getErrorMessage } from '../../utils/drfErrors';
import { TccFiltersBar } from './components/TccFiltersBar';
import classes from './TccsPage.module.css';
import { useTccFilters } from './useTccFilters';

export function TccsPage() {
  const { filters, setFilter, clearFilters, activeFilterCount, hasAnyFilter } = useTccFilters();

  const {
    cursos,
    professores,
    departamentos,
    unidades,
    alunosById,
    professoresById,
    departamentosById,
    getCursoByAlunoId,
    getDepartamentoByProfessorId,
    getUnidadeByProfessorId,
    isLoading: lookupsLoading,
  } = useLookups();

  const tccsQuery = useQuery({
    queryKey: queryKeys.tccs(filters.search || undefined),
    queryFn: () => listarTccs(filters.search || undefined),
  });

  const filteredTccs = useMemo(() => {
    const items = tccsQuery.data ?? [];

    return items.filter((tcc) => {
      if (filters.status && tcc.status !== filters.status) return false;
      if (filters.tipo && tcc.tipo !== filters.tipo) return false;
      if (filters.idioma && tcc.idioma !== filters.idioma) return false;
      if (filters.semestre && tcc.semestre_letivo_defesa !== filters.semestre) return false;
      if (filters.orientador && String(tcc.orientador) !== filters.orientador) return false;
      if (filters.coorientador && String(tcc.coorientador ?? '') !== filters.coorientador) {
        return false;
      }

      if (filters.curso) {
        const aluno = alunosById.get(tcc.aluno);
        if (!aluno || String(aluno.curso) !== filters.curso) return false;
      }

      if (filters.departamento) {
        const prof = professoresById.get(tcc.orientador);
        if (!prof || String(prof.departamento) !== filters.departamento) return false;
      }

      if (filters.unidade) {
        const prof = professoresById.get(tcc.orientador);
        const dep = prof ? departamentosById.get(prof.departamento) : undefined;
        if (!dep || String(dep.unidade_academica) !== filters.unidade) return false;
      }

      return true;
    });
  }, [
    alunosById,
    departamentosById,
    filters.coorientador,
    filters.curso,
    filters.departamento,
    filters.idioma,
    filters.orientador,
    filters.semestre,
    filters.status,
    filters.tipo,
    filters.unidade,
    professoresById,
    tccsQuery.data,
  ]);

  const columns = useMemo<DataTableColumn<TCC>[]>(
    () => [
      {
        key: 'titulo',
        header: 'Título',
        sortValue: (tcc) => tcc.titulo,
        render: (tcc) => (
          <div>
            <Text size="sm" fw={500} lineClamp={2}>
              {tcc.titulo}
            </Text>
            <Text size="xs" c="dimmed">
              {tcc.tipo_display || TIPO_LABELS[tcc.tipo]} ·{' '}
              {tcc.idioma_display || IDIOMA_LABELS[tcc.idioma]}
            </Text>
          </div>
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
        key: 'orientador',
        header: 'Orientador',
        sortValue: (tcc) => professoresById.get(tcc.orientador)?.nome ?? '',
        render: (tcc) => {
          const orientador = professoresById.get(tcc.orientador);
          const coorientador = tcc.coorientador ? professoresById.get(tcc.coorientador) : undefined;
          const dep = getDepartamentoByProfessorId(tcc.orientador);
          const unidade = getUnidadeByProfessorId(tcc.orientador);

          return (
            <div>
              <Text size="sm">{orientador?.nome ?? `#${tcc.orientador}`}</Text>
              <Text size="xs" c="dimmed">
                {dep ? (
                  <span className="mono">
                    {dep.sigla}
                    {unidade ? ` / ${unidade.sigla}` : ''}
                  </span>
                ) : null}
                {coorientador ? ` · Coorient.: ${coorientador.nome}` : ''}
              </Text>
            </div>
          );
        },
      },
      {
        key: 'curso',
        header: 'Curso',
        sortValue: (tcc) => getCursoByAlunoId(tcc.aluno)?.nome ?? '',
        render: (tcc) => {
          const curso = getCursoByAlunoId(tcc.aluno);
          return curso ? (
            <Group gap={6} wrap="nowrap">
              <span className={classes.codePill}>{curso.codigo}</span>
              <Text size="xs" c="dimmed" lineClamp={1} maw={150}>
                {curso.sigla}
              </Text>
            </Group>
          ) : (
            <Text size="xs" c="dimmed">
              —
            </Text>
          );
        },
      },
      {
        key: 'semestre',
        header: 'Semestre',
        sortValue: (tcc) => tcc.semestre_letivo_defesa ?? '',
        render: (tcc) => (
          <Text size="sm" className="mono">
            {tcc.semestre_letivo_defesa ?? '—'}
          </Text>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        sortValue: (tcc) => tcc.status,
        render: (tcc) => <StatusBadge status={tcc.status} label={tcc.status_display} />,
      },
      {
        key: 'arquivo',
        header: 'PDF',
        align: 'center',
        width: 68,
        render: (tcc) =>
          tcc.arquivo ? (
            <Tooltip label="Abrir PDF do TCC">
              <ActionIcon
                component="a"
                href={tcc.arquivo}
                target="_blank"
                rel="noopener noreferrer"
                variant="subtle"
                color="brand"
                size="sm"
                aria-label={`Abrir PDF de ${tcc.titulo}`}
              >
                <IconFileTypePdf size={17} />
              </ActionIcon>
            </Tooltip>
          ) : (
            <Text size="xs" c="dimmed">
              —
            </Text>
          ),
      },
    ],
    [
      alunosById,
      getCursoByAlunoId,
      getDepartamentoByProfessorId,
      getUnidadeByProfessorId,
      professoresById,
    ],
  );

  const totalCount = tccsQuery.data?.length ?? 0;

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
        <div>
          <Title order={2}>Trabalhos de Conclusão de Curso</Title>
          <Text size="sm" c="dimmed">
            {tccsQuery.isLoading
              ? 'Carregando trabalhos cadastrados...'
              : `${filteredTccs.length} de ${totalCount} ${totalCount === 1 ? 'TCC encontrado' : 'TCCs encontrados'}`}
          </Text>
        </div>
      </Group>

      <TccFiltersBar
        filters={filters}
        activeFilterCount={activeFilterCount}
        hasAnyFilter={hasAnyFilter}
        onChangeFilter={setFilter}
        onClearFilters={clearFilters}
        cursos={cursos}
        professores={professores}
        departamentos={departamentos}
        unidades={unidades}
      />

      <DataTable
        data={filteredTccs}
        columns={columns}
        getRowKey={(tcc) => tcc.id}
        loading={tccsQuery.isLoading || lookupsLoading}
        error={tccsQuery.isError ? getErrorMessage(tccsQuery.error) : null}
        onRetry={() => {
          void tccsQuery.refetch();
        }}
        emptyTitle={hasAnyFilter ? 'Nenhum TCC corresponde aos filtros' : 'Nenhum TCC cadastrado'}
        emptyDescription={
          hasAnyFilter
            ? 'Tente remover ou alterar os filtros aplicados para ampliar os resultados.'
            : 'Ainda não há trabalhos de conclusão cadastrados no sistema.'
        }
        emptyAction={
          hasAnyFilter ? (
            <Button
              size="xs"
              variant="light"
              leftSection={<IconFilterOff size={14} />}
              onClick={clearFilters}
            >
              Limpar filtros
            </Button>
          ) : undefined
        }
        minWidth={860}
      />
    </Stack>
  );
}
