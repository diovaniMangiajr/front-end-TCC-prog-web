import { useMemo, useState } from 'react';
import { ActionIcon, Anchor, Button, Group, Stack, Text, Title, Tooltip } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconDownload, IconFileTypePdf, IconFilterOff, IconPlus } from '@tabler/icons-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { queryKeys } from '../../api/client';
import { alterarStatusTcc, excluirTcc, listarTccs } from '../../api/tccs';
import { CodePill } from '../../components/CodePill';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, DataTableColumn } from '../../components/DataTable';
import { PdfViewerModal } from '../../components/PdfViewerModal';
import { RowActions } from '../../components/RowActions';
import { StatusMenu } from '../../components/StatusMenu';
import { useBaixarPdf } from '../../hooks/useBaixarPdf';
import { useLookups } from '../../hooks/useLookups';
import { useTccMutations } from '../../hooks/useTccMutations';
import { IDIOMA_LABELS, STATUS_LABELS, StatusTCC, TIPO_LABELS } from '../../types/choices';
import { TCC } from '../../types/entities';
import { getErrorMessage } from '../../utils/drfErrors';
import { baixarCsv } from '../../utils/exportarCsv';
import { notifyError, notifyInfo, notifySuccess } from '../../utils/notify';
import { TccBulkActionsBar } from './components/TccBulkActionsBar';
import { TccFiltersBar } from './components/TccFiltersBar';
import { useTccFilters } from './useTccFilters';

export function TccsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { filters, setFilter, clearFilters, activeFilterCount, hasAnyFilter } = useTccFilters();
  const [selectedKeys, setSelectedKeys] = useState<(string | number)[]>([]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [confirmDeleteOpen, { open: openConfirmDelete, close: closeConfirmDelete }] =
    useDisclosure(false);
  const [tccParaExcluir, setTccParaExcluir] = useState<TCC | null>(null);
  const [confirmExcluirUmAberto, { open: abrirConfirmExcluirUm, close: fecharConfirmExcluirUm }] =
    useDisclosure(false);
  const [tccDoPdf, setTccDoPdf] = useState<TCC | null>(null);
  const [pdfAberto, { open: abrirPdf, close: fecharPdf }] = useDisclosure(false);
  const { excluir, confirmarAlteracaoStatus } = useTccMutations();
  const baixarPdf = useBaixarPdf();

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

  // Busca textual roda no servidor (?search=); demais filtros são aplicados no cliente via lookups.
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

  const validSelectedIds = useMemo(() => {
    const visibleIds = new Set(filteredTccs.map((t) => t.id));
    return selectedKeys
      .map((key) => Number(key))
      .filter((id) => !Number.isNaN(id) && visibleIds.has(id));
  }, [filteredTccs, selectedKeys]);

  const invalidateTccQueries = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['tccs'] }),
      queryClient.invalidateQueries({ queryKey: queryKeys.estatisticas }),
    ]);
  };

  // O backend não expõe endpoint bulk; Promise.allSettled garante feedback mesmo em falhas parciais.
  const handleBulkStatusChange = async (newStatus: StatusTCC) => {
    if (validSelectedIds.length === 0) return;

    setBulkLoading(true);
    try {
      const results = await Promise.allSettled(
        validSelectedIds.map((id) => alterarStatusTcc(id, newStatus)),
      );

      const succeeded = results.filter((r) => r.status === 'fulfilled').length;
      const failed = results.length - succeeded;

      await invalidateTccQueries();
      setSelectedKeys([]);

      if (failed === 0) {
        notifySuccess(
          'Status atualizado em massa',
          `${succeeded} ${succeeded === 1 ? 'TCC atualizado' : 'TCCs atualizados'} para "${STATUS_LABELS[newStatus]}".`,
        );
      } else if (succeeded > 0) {
        notifyInfo(
          'Atualização parcial concluída',
          `${succeeded} atualizado(s) e ${failed} falha(s) ao alterar status.`,
        );
      } else {
        notifyError(
          new Error('Não foi possível atualizar nenhum dos TCCs selecionados.'),
          'Erro na atualização em massa',
        );
      }
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    if (validSelectedIds.length === 0) return;

    setBulkLoading(true);
    try {
      const results = await Promise.allSettled(validSelectedIds.map((id) => excluirTcc(id)));
      const succeeded = results.filter((r) => r.status === 'fulfilled').length;
      const failed = results.length - succeeded;

      await invalidateTccQueries();
      setSelectedKeys([]);
      closeConfirmDelete();

      if (failed === 0) {
        notifySuccess(
          'Exclusão em massa concluída',
          `${succeeded} ${succeeded === 1 ? 'TCC excluído' : 'TCCs excluídos'} com sucesso.`,
        );
      } else if (succeeded > 0) {
        notifyInfo('Exclusão parcial concluída', `${succeeded} excluído(s) e ${failed} falha(s).`);
      } else {
        notifyError(
          new Error('Não foi possível excluir nenhum dos TCCs selecionados.'),
          'Erro na exclusão em massa',
        );
      }
    } finally {
      setBulkLoading(false);
    }
  };

  const columns = useMemo<DataTableColumn<TCC>[]>(
    () => [
      {
        key: 'titulo',
        header: 'Título',
        sortValue: (tcc) => tcc.titulo,
        render: (tcc) => (
          <div>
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
              <CodePill>{curso.codigo}</CodePill>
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
            {tcc.semestre_letivo_defesa || '—'}
          </Text>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        sortValue: (tcc) => tcc.status,
        render: (tcc) => (
          <StatusMenu
            status={tcc.status}
            label={tcc.status_display}
            onChange={(novoStatus) => confirmarAlteracaoStatus(tcc, novoStatus)}
          />
        ),
      },
      {
        key: 'arquivo',
        header: 'PDF',
        align: 'center',
        width: 84,
        render: (tcc) => {
          const arquivo = tcc.arquivo;
          if (!arquivo) {
            return (
              <Text size="xs" c="dimmed">
                —
              </Text>
            );
          }
          return (
            <Group
              gap={2}
              wrap="nowrap"
              justify="center"
              onClick={(event) => event.stopPropagation()}
            >
              <Tooltip label="Visualizar PDF">
                <ActionIcon
                  variant="subtle"
                  color="brand"
                  size="sm"
                  onClick={() => {
                    setTccDoPdf(tcc);
                    abrirPdf();
                  }}
                  aria-label={`Visualizar PDF de ${tcc.titulo}`}
                >
                  <IconFileTypePdf size={17} />
                </ActionIcon>
              </Tooltip>
              <Tooltip label="Baixar PDF">
                <ActionIcon
                  variant="subtle"
                  color="brand"
                  size="sm"
                  loading={baixarPdf.isPending && baixarPdf.variables === arquivo}
                  onClick={() => baixarPdf.mutate(arquivo)}
                  aria-label={`Baixar PDF de ${tcc.titulo}`}
                >
                  <IconDownload size={17} />
                </ActionIcon>
              </Tooltip>
            </Group>
          );
        },
      },
      {
        key: 'acoes',
        header: 'Ações',
        align: 'right',
        width: 88,
        render: (tcc) => (
          <RowActions
            itemLabel={tcc.titulo}
            onEdit={() => navigate(`/tccs/${tcc.id}/editar`)}
            onDelete={() => {
              setTccParaExcluir(tcc);
              abrirConfirmExcluirUm();
            }}
          />
        ),
      },
    ],
    [
      abrirConfirmExcluirUm,
      abrirPdf,
      alunosById,
      baixarPdf,
      confirmarAlteracaoStatus,
      getCursoByAlunoId,
      getDepartamentoByProfessorId,
      getUnidadeByProfessorId,
      navigate,
      professoresById,
    ],
  );

  const handleExportarCsv = () => {
    if (filteredTccs.length === 0) return;

    const cabecalhos = [
      'Título',
      'Aluno',
      'Matrícula',
      'Curso',
      'Código do Curso',
      'Orientador',
      'Coorientador',
      'Departamento',
      'Unidade Acadêmica',
      'Tipo',
      'Idioma',
      'Semestre',
      'Status',
      'Palavras-chave',
    ];

    const linhas = filteredTccs.map((tcc) => {
      const aluno = alunosById.get(tcc.aluno);
      const curso = getCursoByAlunoId(tcc.aluno);
      const orientador = professoresById.get(tcc.orientador);
      const coorientador = tcc.coorientador ? professoresById.get(tcc.coorientador) : undefined;
      const departamento = getDepartamentoByProfessorId(tcc.orientador);
      const unidade = getUnidadeByProfessorId(tcc.orientador);

      return [
        tcc.titulo,
        aluno?.nome ?? '',
        aluno?.matricula ?? '',
        curso?.nome ?? '',
        curso?.codigo ?? '',
        orientador?.nome ?? '',
        coorientador?.nome ?? '',
        departamento?.nome ?? '',
        unidade?.nome ?? '',
        tcc.tipo_display || TIPO_LABELS[tcc.tipo],
        tcc.idioma_display || IDIOMA_LABELS[tcc.idioma],
        tcc.semestre_letivo_defesa ?? '',
        tcc.status_display || STATUS_LABELS[tcc.status],
        tcc.palavras_chave,
      ];
    });

    const dataHoje = new Date().toISOString().slice(0, 10);
    baixarCsv(`tccs-filtrados-${dataHoje}.csv`, cabecalhos, linhas);
    notifySuccess(
      'Exportação concluída',
      `${filteredTccs.length} ${filteredTccs.length === 1 ? 'TCC exportado' : 'TCCs exportados'} em CSV.`,
    );
  };

  const totalCount = tccsQuery.data?.length ?? 0;

  return (
    <Stack gap="md" component="section" aria-labelledby="titulo-listagem-tccs">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm" component="header">
        <div>
          <Title order={2} id="titulo-listagem-tccs">
            Trabalhos de Conclusão de Curso
          </Title>
          <Text size="sm" c="dimmed">
            {tccsQuery.isLoading
              ? 'Carregando trabalhos cadastrados...'
              : `${filteredTccs.length} de ${totalCount} ${totalCount === 1 ? 'TCC encontrado' : 'TCCs encontrados'}`}
          </Text>
        </div>

        <Group gap="xs" wrap="wrap">
          <Button
            variant="outline"
            size="sm"
            leftSection={<IconDownload size={16} />}
            onClick={handleExportarCsv}
            disabled={tccsQuery.isLoading || lookupsLoading || filteredTccs.length === 0}
          >
            Exportar CSV
          </Button>
          <Button
            size="sm"
            leftSection={<IconPlus size={16} />}
            onClick={() => navigate('/tccs/novo')}
          >
            Novo TCC
          </Button>
        </Group>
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

      <TccBulkActionsBar
        selectedCount={validSelectedIds.length}
        loading={bulkLoading}
        onChangeStatus={(status) => {
          void handleBulkStatusChange(status);
        }}
        onRequestDelete={openConfirmDelete}
        onClearSelection={() => setSelectedKeys([])}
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
        selectable
        selectedKeys={validSelectedIds}
        onSelectionChange={setSelectedKeys}
        onRowClick={(tcc) => navigate(`/tccs/${tcc.id}`)}
        minWidth={980}
      />

      <PdfViewerModal
        opened={pdfAberto}
        onClose={fecharPdf}
        url={tccDoPdf?.arquivo ?? null}
        titulo={tccDoPdf?.titulo ?? 'PDF do TCC'}
      />

      <ConfirmDialog
        opened={confirmExcluirUmAberto}
        onClose={fecharConfirmExcluirUm}
        onConfirm={() => {
          if (!tccParaExcluir) return;
          excluir.mutate(tccParaExcluir.id, { onSuccess: fecharConfirmExcluirUm });
        }}
        title="Excluir TCC"
        message={`Deseja realmente excluir o TCC "${tccParaExcluir?.titulo ?? ''}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir TCC"
        loading={excluir.isPending}
      />

      <ConfirmDialog
        opened={confirmDeleteOpen}
        onClose={closeConfirmDelete}
        onConfirm={() => {
          void handleBulkDelete();
        }}
        title="Excluir TCCs selecionados"
        message={`Deseja realmente excluir ${validSelectedIds.length} ${validSelectedIds.length === 1 ? 'TCC selecionado' : 'TCCs selecionados'}? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir selecionados"
        loading={bulkLoading}
      />
    </Stack>
  );
}
