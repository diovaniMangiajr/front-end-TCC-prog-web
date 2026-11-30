import { useMemo, useState } from 'react';
import { Anchor, Button, Group, Select, Stack, Text, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconFilterOff, IconPlus } from '@tabler/icons-react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { queryKeys } from '../../api/client';
import {
  atualizarProfessor,
  criarProfessor,
  excluirProfessor,
  listarProfessores,
} from '../../api/professores';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, DataTableColumn } from '../../components/DataTable';
import { ListFiltersBar } from '../../components/ListFiltersBar';
import { RowActions } from '../../components/RowActions';
import { useDadosImpacto } from '../../hooks/useDadosImpacto';
import { useLookups } from '../../hooks/useLookups';
import { useMutacoesEntidade } from '../../hooks/useMutacoesEntidade';
import { useParametrosUrl } from '../../hooks/useParametrosUrl';
import { Professor } from '../../types/entities';
import { getErrorMessage } from '../../utils/drfErrors';
import { calcularImpactoProfessor, formatarAvisoCascata } from '../../utils/impactoExclusao';
import { ProfessorFormModal } from './components/ProfessorFormModal';

const CHAVES_FILTRO = ['search', 'departamento'] as const;

export function ProfessoresPage() {
  const navigate = useNavigate();
  const { valores, definir, limpar, possuiFiltro } = useParametrosUrl(CHAVES_FILTRO);
  const [emEdicao, setEmEdicao] = useState<Professor | null>(null);
  const [formAberto, { open: abrirForm, close: fecharForm }] = useDisclosure(false);
  const [paraExcluir, setParaExcluir] = useState<Professor | null>(null);
  const [confirmAberto, { open: abrirConfirm, close: fecharConfirm }] = useDisclosure(false);

  // Busca textual roda no servidor (?search= por nome); o filtro de departamento, no cliente.
  const professoresQuery = useQuery({
    queryKey: queryKeys.professores(valores.search),
    queryFn: () => listarProfessores(valores.search),
    placeholderData: keepPreviousData,
  });
  const {
    departamentos,
    professores,
    departamentosById,
    getUnidadeByDepartamentoId,
    isLoading: lookupsLoading,
  } = useLookups();
  const dadosImpacto = useDadosImpacto();

  const { salvar, remover } = useMutacoesEntidade({
    criar: criarProfessor,
    atualizar: atualizarProfessor,
    excluir: excluirProfessor,
    mensagens: {
      criado: 'Professor cadastrado',
      atualizado: 'Professor atualizado',
      excluido: 'Professor excluído',
    },
  });

  const professoresFiltrados = useMemo(
    () =>
      (professoresQuery.data ?? []).filter(
        (p) => !valores.departamento || String(p.departamento) === valores.departamento,
      ),
    [professoresQuery.data, valores.departamento],
  );

  const orientacoesPorProfessor = useMemo(() => {
    const contagem = new Map<number, number>();
    for (const tcc of dadosImpacto.tccs) {
      contagem.set(tcc.orientador, (contagem.get(tcc.orientador) ?? 0) + 1);
    }
    return contagem;
  }, [dadosImpacto.tccs]);

  const departamentoOptions = useMemo(
    () => departamentos.map((d) => ({ value: String(d.id), label: `${d.sigla} · ${d.nome}` })),
    [departamentos],
  );

  const abrirCadastro = () => {
    setEmEdicao(null);
    abrirForm();
  };

  const columns = useMemo<DataTableColumn<Professor>[]>(
    () => [
      {
        key: 'nome',
        header: 'Professor',
        sortValue: (p) => p.nome,
        render: (p) => (
          <Anchor
            component={Link}
            to={`/professores/${p.id}`}
            size="sm"
            fw={500}
            c="inherit"
            underline="hover"
            onClick={(event) => event.stopPropagation()}
          >
            {p.nome}
          </Anchor>
        ),
      },
      {
        key: 'departamento',
        header: 'Departamento',
        sortValue: (p) => departamentosById.get(p.departamento)?.nome ?? '',
        render: (p) => {
          const dep = departamentosById.get(p.departamento);
          const unidade = getUnidadeByDepartamentoId(p.departamento);
          return dep ? (
            <div>
              <Text size="sm" lineClamp={1}>
                {dep.nome}
              </Text>
              <Text size="xs" c="dimmed" className="mono">
                {dep.sigla}
                {unidade ? ` / ${unidade.sigla}` : ''}
              </Text>
            </div>
          ) : (
            <Text size="sm" c="dimmed" className="mono">
              #{p.departamento}
            </Text>
          );
        },
      },
      {
        key: 'orientacoes',
        header: 'Orientações',
        align: 'center',
        width: 120,
        sortValue: (p) => orientacoesPorProfessor.get(p.id) ?? 0,
        render: (p) => (
          <Text size="sm" className="mono">
            {orientacoesPorProfessor.get(p.id) ?? 0}
          </Text>
        ),
      },
      {
        key: 'acoes',
        header: 'Ações',
        align: 'right',
        width: 96,
        render: (p) => (
          <RowActions
            itemLabel={p.nome}
            onEdit={() => {
              setEmEdicao(p);
              abrirForm();
            }}
            onDelete={() => {
              setParaExcluir(p);
              abrirConfirm();
            }}
          />
        ),
      },
    ],
    [
      abrirConfirm,
      abrirForm,
      departamentosById,
      getUnidadeByDepartamentoId,
      orientacoesPorProfessor,
    ],
  );

  const total = professores.length;

  return (
    <Stack gap="md" component="section" aria-labelledby="titulo-professores">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm" component="header">
        <div>
          <Title order={2} id="titulo-professores">
            Professores
          </Title>
          <Text size="sm" c="dimmed">
            {professoresQuery.isLoading || lookupsLoading
              ? 'Carregando professores cadastrados...'
              : `${professoresFiltrados.length} de ${total} ${total === 1 ? 'professor encontrado' : 'professores encontrados'}`}
          </Text>
        </div>

        <Button leftSection={<IconPlus size={16} />} onClick={abrirCadastro}>
          Novo professor
        </Button>
      </Group>

      <ListFiltersBar
        ariaLabel="Busca e filtros de professores"
        searchValue={valores.search}
        onSearchChange={(valor) => definir('search', valor)}
        searchPlaceholder="Buscar por nome..."
        searchAriaLabel="Buscar professores por nome"
        hasAnyFilter={possuiFiltro}
        onClear={limpar}
      >
        <Select
          placeholder="Todos os departamentos"
          clearable
          searchable
          value={valores.departamento || null}
          onChange={(valor) => definir('departamento', valor)}
          data={departamentoOptions}
          w={{ base: '100%', sm: 280 }}
          aria-label="Filtrar por departamento"
        />
      </ListFiltersBar>

      <DataTable
        data={professoresFiltrados}
        columns={columns}
        getRowKey={(p) => p.id}
        onRowClick={(p) => navigate(`/professores/${p.id}`)}
        loading={professoresQuery.isLoading || lookupsLoading}
        error={professoresQuery.isError ? getErrorMessage(professoresQuery.error) : null}
        onRetry={() => {
          void professoresQuery.refetch();
        }}
        emptyTitle={
          possuiFiltro ? 'Nenhum professor corresponde aos filtros' : 'Nenhum professor cadastrado'
        }
        emptyDescription={
          possuiFiltro
            ? 'Tente remover ou alterar os filtros aplicados para ampliar os resultados.'
            : 'Cadastre o primeiro professor vinculado a um departamento.'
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
              Novo professor
            </Button>
          )
        }
        minWidth={640}
      />

      <ProfessorFormModal
        opened={formAberto}
        onClose={fecharForm}
        professor={emEdicao}
        departamentos={departamentos}
        onSalvar={(payload) => salvar.mutateAsync({ id: emEdicao?.id, payload })}
      />

      <ConfirmDialog
        opened={confirmAberto}
        onClose={fecharConfirm}
        onConfirm={() => {
          if (!paraExcluir) return;
          remover.mutate(paraExcluir.id, { onSuccess: fecharConfirm });
        }}
        title="Excluir professor"
        message={`Deseja realmente excluir o professor "${paraExcluir?.nome ?? ''}"? Esta ação não pode ser desfeita.`}
        cascadeWarning={
          paraExcluir
            ? formatarAvisoCascata(calcularImpactoProfessor(paraExcluir.id, dadosImpacto))
            : undefined
        }
        confirmLabel="Excluir professor"
        loading={remover.isPending}
      />
    </Stack>
  );
}
