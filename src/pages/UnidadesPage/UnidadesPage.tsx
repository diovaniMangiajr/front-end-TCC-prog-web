import { useMemo, useState } from 'react';
import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconFilterOff, IconPlus } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../api/client';
import { atualizarUnidade, criarUnidade, excluirUnidade, listarUnidades } from '../../api/unidades';
import { CodePill } from '../../components/CodePill';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, DataTableColumn } from '../../components/DataTable';
import { ListFiltersBar } from '../../components/ListFiltersBar';
import { RowActions } from '../../components/RowActions';
import { useDadosImpacto } from '../../hooks/useDadosImpacto';
import { useMutacoesEntidade } from '../../hooks/useMutacoesEntidade';
import { useParametrosUrl } from '../../hooks/useParametrosUrl';
import { UnidadeAcademica } from '../../types/entities';
import { getErrorMessage } from '../../utils/drfErrors';
import { calcularImpactoUnidade, formatarAvisoCascata } from '../../utils/impactoExclusao';
import { filtrarPorTexto } from '../../utils/texto';
import { UnidadeFormModal } from './components/UnidadeFormModal';

const CHAVES_FILTRO = ['search'] as const;

export function UnidadesPage() {
  const { valores, definir, limpar, possuiFiltro } = useParametrosUrl(CHAVES_FILTRO);
  const [emEdicao, setEmEdicao] = useState<UnidadeAcademica | null>(null);
  const [formAberto, { open: abrirForm, close: fecharForm }] = useDisclosure(false);
  const [paraExcluir, setParaExcluir] = useState<UnidadeAcademica | null>(null);
  const [confirmAberto, { open: abrirConfirm, close: fecharConfirm }] = useDisclosure(false);

  const unidadesQuery = useQuery({ queryKey: queryKeys.unidades, queryFn: listarUnidades });
  const dadosImpacto = useDadosImpacto();

  const { salvar, remover } = useMutacoesEntidade({
    criar: criarUnidade,
    atualizar: atualizarUnidade,
    excluir: excluirUnidade,
    mensagens: {
      criado: 'Unidade acadêmica cadastrada',
      atualizado: 'Unidade acadêmica atualizada',
      excluido: 'Unidade acadêmica excluída',
    },
  });

  // Busca no cliente: o backend não oferece ?search= para unidades acadêmicas.
  const unidadesFiltradas = useMemo(
    () =>
      filtrarPorTexto(unidadesQuery.data ?? [], valores.search, [(u) => u.nome, (u) => u.sigla]),
    [unidadesQuery.data, valores.search],
  );

  const departamentosPorUnidade = useMemo(() => {
    const contagem = new Map<number, number>();
    for (const dep of dadosImpacto.departamentos) {
      contagem.set(dep.unidade_academica, (contagem.get(dep.unidade_academica) ?? 0) + 1);
    }
    return contagem;
  }, [dadosImpacto.departamentos]);

  const abrirCadastro = () => {
    setEmEdicao(null);
    abrirForm();
  };

  const columns = useMemo<DataTableColumn<UnidadeAcademica>[]>(
    () => [
      {
        key: 'sigla',
        header: 'Sigla',
        width: 120,
        sortValue: (u) => u.sigla,
        render: (u) => <CodePill>{u.sigla}</CodePill>,
      },
      {
        key: 'nome',
        header: 'Nome',
        sortValue: (u) => u.nome,
        render: (u) => (
          <Text size="sm" fw={500}>
            {u.nome}
          </Text>
        ),
      },
      {
        key: 'departamentos',
        header: 'Departamentos',
        align: 'center',
        width: 140,
        sortValue: (u) => departamentosPorUnidade.get(u.id) ?? 0,
        render: (u) => (
          <Text size="sm" className="mono">
            {departamentosPorUnidade.get(u.id) ?? 0}
          </Text>
        ),
      },
      {
        key: 'acoes',
        header: 'Ações',
        align: 'right',
        width: 96,
        render: (u) => (
          <RowActions
            itemLabel={u.sigla}
            onEdit={() => {
              setEmEdicao(u);
              abrirForm();
            }}
            onDelete={() => {
              setParaExcluir(u);
              abrirConfirm();
            }}
          />
        ),
      },
    ],
    [abrirConfirm, abrirForm, departamentosPorUnidade],
  );

  const total = unidadesQuery.data?.length ?? 0;

  return (
    <Stack gap="md" component="section" aria-labelledby="titulo-unidades">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm" component="header">
        <div>
          <Title order={2} id="titulo-unidades">
            Unidades Acadêmicas
          </Title>
          <Text size="sm" c="dimmed">
            {unidadesQuery.isLoading
              ? 'Carregando unidades cadastradas...'
              : `${unidadesFiltradas.length} de ${total} ${total === 1 ? 'unidade encontrada' : 'unidades encontradas'}`}
          </Text>
        </div>

        <Button leftSection={<IconPlus size={16} />} onClick={abrirCadastro}>
          Nova unidade
        </Button>
      </Group>

      <ListFiltersBar
        ariaLabel="Busca de unidades acadêmicas"
        searchValue={valores.search}
        onSearchChange={(valor) => definir('search', valor)}
        searchPlaceholder="Buscar por nome ou sigla..."
        searchAriaLabel="Buscar unidades acadêmicas por nome ou sigla"
        hasAnyFilter={possuiFiltro}
        onClear={limpar}
      />

      <DataTable
        data={unidadesFiltradas}
        columns={columns}
        getRowKey={(u) => u.id}
        loading={unidadesQuery.isLoading}
        error={unidadesQuery.isError ? getErrorMessage(unidadesQuery.error) : null}
        onRetry={() => {
          void unidadesQuery.refetch();
        }}
        emptyTitle={
          possuiFiltro ? 'Nenhuma unidade corresponde à busca' : 'Nenhuma unidade cadastrada'
        }
        emptyDescription={
          possuiFiltro
            ? 'Tente outro termo de busca para ampliar os resultados.'
            : 'Cadastre a primeira unidade acadêmica para organizar departamentos e professores.'
        }
        emptyAction={
          possuiFiltro ? (
            <Button
              size="xs"
              variant="light"
              leftSection={<IconFilterOff size={14} />}
              onClick={limpar}
            >
              Limpar busca
            </Button>
          ) : (
            <Button
              size="xs"
              variant="light"
              leftSection={<IconPlus size={14} />}
              onClick={abrirCadastro}
            >
              Nova unidade
            </Button>
          )
        }
        minWidth={560}
      />

      <UnidadeFormModal
        opened={formAberto}
        onClose={fecharForm}
        unidade={emEdicao}
        onSalvar={(payload) => salvar.mutateAsync({ id: emEdicao?.id, payload })}
      />

      <ConfirmDialog
        opened={confirmAberto}
        onClose={fecharConfirm}
        onConfirm={() => {
          if (!paraExcluir) return;
          remover.mutate(paraExcluir.id, { onSuccess: fecharConfirm });
        }}
        title="Excluir unidade acadêmica"
        message={`Deseja realmente excluir a unidade "${paraExcluir?.nome ?? ''}"? Esta ação não pode ser desfeita.`}
        cascadeWarning={
          paraExcluir
            ? formatarAvisoCascata(calcularImpactoUnidade(paraExcluir.id, dadosImpacto))
            : undefined
        }
        confirmLabel="Excluir unidade"
        loading={remover.isPending}
      />
    </Stack>
  );
}
