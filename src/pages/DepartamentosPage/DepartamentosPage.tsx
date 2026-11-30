import { useMemo, useState } from 'react';
import { Button, Group, Select, Stack, Text, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconFilterOff, IconPlus } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../api/client';
import {
  atualizarDepartamento,
  criarDepartamento,
  excluirDepartamento,
  listarDepartamentos,
} from '../../api/departamentos';
import { CodePill } from '../../components/CodePill';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, DataTableColumn } from '../../components/DataTable';
import { ListFiltersBar } from '../../components/ListFiltersBar';
import { RowActions } from '../../components/RowActions';
import { useDadosImpacto } from '../../hooks/useDadosImpacto';
import { useLookups } from '../../hooks/useLookups';
import { useMutacoesEntidade } from '../../hooks/useMutacoesEntidade';
import { useParametrosUrl } from '../../hooks/useParametrosUrl';
import { Departamento } from '../../types/entities';
import { getErrorMessage } from '../../utils/drfErrors';
import { calcularImpactoDepartamento, formatarAvisoCascata } from '../../utils/impactoExclusao';
import { filtrarPorTexto } from '../../utils/texto';
import { DepartamentoFormModal } from './components/DepartamentoFormModal';

const CHAVES_FILTRO = ['search', 'unidade'] as const;

export function DepartamentosPage() {
  const { valores, definir, limpar, possuiFiltro } = useParametrosUrl(CHAVES_FILTRO);
  const [emEdicao, setEmEdicao] = useState<Departamento | null>(null);
  const [formAberto, { open: abrirForm, close: fecharForm }] = useDisclosure(false);
  const [paraExcluir, setParaExcluir] = useState<Departamento | null>(null);
  const [confirmAberto, { open: abrirConfirm, close: fecharConfirm }] = useDisclosure(false);

  const departamentosQuery = useQuery({
    queryKey: queryKeys.departamentos,
    queryFn: listarDepartamentos,
  });
  const { unidades, unidadesById, isLoading: lookupsLoading } = useLookups();
  const dadosImpacto = useDadosImpacto();

  const { salvar, remover } = useMutacoesEntidade({
    criar: criarDepartamento,
    atualizar: atualizarDepartamento,
    excluir: excluirDepartamento,
    mensagens: {
      criado: 'Departamento cadastrado',
      atualizado: 'Departamento atualizado',
      excluido: 'Departamento excluído',
    },
  });

  // Busca e filtro no cliente: o backend não oferece ?search= para departamentos.
  const departamentosFiltrados = useMemo(() => {
    const porUnidade = (departamentosQuery.data ?? []).filter(
      (d) => !valores.unidade || String(d.unidade_academica) === valores.unidade,
    );
    return filtrarPorTexto(porUnidade, valores.search, [
      (d) => d.nome,
      (d) => d.sigla,
      (d) => unidadesById.get(d.unidade_academica)?.sigla,
    ]);
  }, [departamentosQuery.data, unidadesById, valores.search, valores.unidade]);

  const professoresPorDepartamento = useMemo(() => {
    const contagem = new Map<number, number>();
    for (const prof of dadosImpacto.professores) {
      contagem.set(prof.departamento, (contagem.get(prof.departamento) ?? 0) + 1);
    }
    return contagem;
  }, [dadosImpacto.professores]);

  const unidadeOptions = useMemo(
    () => unidades.map((u) => ({ value: String(u.id), label: `${u.sigla} · ${u.nome}` })),
    [unidades],
  );

  const abrirCadastro = () => {
    setEmEdicao(null);
    abrirForm();
  };

  const columns = useMemo<DataTableColumn<Departamento>[]>(
    () => [
      {
        key: 'sigla',
        header: 'Sigla',
        width: 120,
        sortValue: (d) => d.sigla,
        render: (d) => <CodePill>{d.sigla}</CodePill>,
      },
      {
        key: 'nome',
        header: 'Nome',
        sortValue: (d) => d.nome,
        render: (d) => (
          <Text size="sm" fw={500}>
            {d.nome}
          </Text>
        ),
      },
      {
        key: 'unidade',
        header: 'Unidade acadêmica',
        sortValue: (d) => unidadesById.get(d.unidade_academica)?.nome ?? '',
        render: (d) => {
          const unidade = unidadesById.get(d.unidade_academica);
          return unidade ? (
            <div>
              <Text size="sm" lineClamp={1}>
                {unidade.nome}
              </Text>
              <Text size="xs" c="dimmed" className="mono">
                {unidade.sigla}
              </Text>
            </div>
          ) : (
            <Text size="sm" c="dimmed" className="mono">
              #{d.unidade_academica}
            </Text>
          );
        },
      },
      {
        key: 'professores',
        header: 'Professores',
        align: 'center',
        width: 120,
        sortValue: (d) => professoresPorDepartamento.get(d.id) ?? 0,
        render: (d) => (
          <Text size="sm" className="mono">
            {professoresPorDepartamento.get(d.id) ?? 0}
          </Text>
        ),
      },
      {
        key: 'acoes',
        header: 'Ações',
        align: 'right',
        width: 96,
        render: (d) => (
          <RowActions
            itemLabel={d.sigla}
            onEdit={() => {
              setEmEdicao(d);
              abrirForm();
            }}
            onDelete={() => {
              setParaExcluir(d);
              abrirConfirm();
            }}
          />
        ),
      },
    ],
    [abrirConfirm, abrirForm, professoresPorDepartamento, unidadesById],
  );

  const total = departamentosQuery.data?.length ?? 0;

  return (
    <Stack gap="md" component="section" aria-labelledby="titulo-departamentos">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm" component="header">
        <div>
          <Title order={2} id="titulo-departamentos">
            Departamentos
          </Title>
          <Text size="sm" c="dimmed">
            {departamentosQuery.isLoading
              ? 'Carregando departamentos cadastrados...'
              : `${departamentosFiltrados.length} de ${total} ${total === 1 ? 'departamento encontrado' : 'departamentos encontrados'}`}
          </Text>
        </div>

        <Button leftSection={<IconPlus size={16} />} onClick={abrirCadastro}>
          Novo departamento
        </Button>
      </Group>

      <ListFiltersBar
        ariaLabel="Busca e filtros de departamentos"
        searchValue={valores.search}
        onSearchChange={(valor) => definir('search', valor)}
        searchPlaceholder="Buscar por nome ou sigla..."
        searchAriaLabel="Buscar departamentos por nome ou sigla"
        hasAnyFilter={possuiFiltro}
        onClear={limpar}
      >
        <Select
          placeholder="Todas as unidades"
          clearable
          searchable
          value={valores.unidade || null}
          onChange={(valor) => definir('unidade', valor)}
          data={unidadeOptions}
          w={{ base: '100%', sm: 260 }}
          aria-label="Filtrar por unidade acadêmica"
        />
      </ListFiltersBar>

      <DataTable
        data={departamentosFiltrados}
        columns={columns}
        getRowKey={(d) => d.id}
        loading={departamentosQuery.isLoading || lookupsLoading}
        error={departamentosQuery.isError ? getErrorMessage(departamentosQuery.error) : null}
        onRetry={() => {
          void departamentosQuery.refetch();
        }}
        emptyTitle={
          possuiFiltro
            ? 'Nenhum departamento corresponde aos filtros'
            : 'Nenhum departamento cadastrado'
        }
        emptyDescription={
          possuiFiltro
            ? 'Tente remover ou alterar os filtros aplicados para ampliar os resultados.'
            : 'Cadastre o primeiro departamento vinculado a uma unidade acadêmica.'
        }
        emptyAction={
          possuiFiltro ? (
            <Button
              size="xs"
              variant="light"
              leftSection={<IconFilterOff size={14} />}
              onClick={limpar}
            >
              Limpar filtros
            </Button>
          ) : (
            <Button
              size="xs"
              variant="light"
              leftSection={<IconPlus size={14} />}
              onClick={abrirCadastro}
            >
              Novo departamento
            </Button>
          )
        }
        minWidth={720}
      />

      <DepartamentoFormModal
        opened={formAberto}
        onClose={fecharForm}
        departamento={emEdicao}
        unidades={unidades}
        onSalvar={(payload) => salvar.mutateAsync({ id: emEdicao?.id, payload })}
      />

      <ConfirmDialog
        opened={confirmAberto}
        onClose={fecharConfirm}
        onConfirm={() => {
          if (!paraExcluir) return;
          remover.mutate(paraExcluir.id, { onSuccess: fecharConfirm });
        }}
        title="Excluir departamento"
        message={`Deseja realmente excluir o departamento "${paraExcluir?.nome ?? ''}"? Esta ação não pode ser desfeita.`}
        cascadeWarning={
          paraExcluir
            ? formatarAvisoCascata(calcularImpactoDepartamento(paraExcluir.id, dadosImpacto))
            : undefined
        }
        confirmLabel="Excluir departamento"
        loading={remover.isPending}
      />
    </Stack>
  );
}
