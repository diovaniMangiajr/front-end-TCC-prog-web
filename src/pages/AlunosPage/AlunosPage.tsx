import { useMemo, useState } from 'react';
import { Button, Group, Select, Stack, Text, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconFilterOff, IconPlus } from '@tabler/icons-react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { atualizarAluno, criarAluno, excluirAluno, listarAlunos } from '../../api/alunos';
import { queryKeys } from '../../api/client';
import { CodePill } from '../../components/CodePill';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, DataTableColumn } from '../../components/DataTable';
import { ListFiltersBar } from '../../components/ListFiltersBar';
import { RowActions } from '../../components/RowActions';
import { useDadosImpacto } from '../../hooks/useDadosImpacto';
import { useLookups } from '../../hooks/useLookups';
import { useMutacoesEntidade } from '../../hooks/useMutacoesEntidade';
import { useParametrosUrl } from '../../hooks/useParametrosUrl';
import { Aluno } from '../../types/entities';
import { getErrorMessage } from '../../utils/drfErrors';
import { calcularImpactoAluno, formatarAvisoCascata } from '../../utils/impactoExclusao';
import { AlunoFormModal } from './components/AlunoFormModal';

const CHAVES_FILTRO = ['search', 'curso'] as const;

export function AlunosPage() {
  const { valores, definir, limpar, possuiFiltro } = useParametrosUrl(CHAVES_FILTRO);
  const [emEdicao, setEmEdicao] = useState<Aluno | null>(null);
  const [formAberto, { open: abrirForm, close: fecharForm }] = useDisclosure(false);
  const [paraExcluir, setParaExcluir] = useState<Aluno | null>(null);
  const [confirmAberto, { open: abrirConfirm, close: fecharConfirm }] = useDisclosure(false);

  // Busca textual roda no servidor (?search= por nome e matrícula); o filtro de curso, no cliente.
  const alunosQuery = useQuery({
    queryKey: queryKeys.alunos(valores.search),
    queryFn: () => listarAlunos(valores.search),
    placeholderData: keepPreviousData,
  });
  const { cursos, cursosById, alunos, isLoading: lookupsLoading } = useLookups();
  const dadosImpacto = useDadosImpacto();

  const { salvar, remover } = useMutacoesEntidade({
    criar: criarAluno,
    atualizar: atualizarAluno,
    excluir: excluirAluno,
    mensagens: {
      criado: 'Aluno cadastrado',
      atualizado: 'Aluno atualizado',
      excluido: 'Aluno excluído',
    },
  });

  const alunosFiltrados = useMemo(
    () =>
      (alunosQuery.data ?? []).filter((a) => !valores.curso || String(a.curso) === valores.curso),
    [alunosQuery.data, valores.curso],
  );

  const tccsPorAluno = useMemo(() => {
    const contagem = new Map<number, number>();
    for (const tcc of dadosImpacto.tccs) {
      contagem.set(tcc.aluno, (contagem.get(tcc.aluno) ?? 0) + 1);
    }
    return contagem;
  }, [dadosImpacto.tccs]);

  const cursoOptions = useMemo(
    () => cursos.map((c) => ({ value: String(c.id), label: `${c.codigo} · ${c.nome}` })),
    [cursos],
  );

  const abrirCadastro = () => {
    setEmEdicao(null);
    abrirForm();
  };

  const columns = useMemo<DataTableColumn<Aluno>[]>(
    () => [
      {
        key: 'nome',
        header: 'Aluno',
        sortValue: (a) => a.nome,
        render: (a) => (
          <div>
            <Text size="sm" fw={500}>
              {a.nome}
            </Text>
            <Text size="xs" c="dimmed" className="mono">
              {a.matricula}
            </Text>
          </div>
        ),
      },
      {
        key: 'curso',
        header: 'Curso',
        sortValue: (a) => cursosById.get(a.curso)?.nome ?? '',
        render: (a) => {
          const curso = cursosById.get(a.curso);
          return curso ? (
            <Group gap={6} wrap="nowrap">
              <CodePill>{curso.codigo}</CodePill>
              <Text size="sm" lineClamp={1}>
                {curso.nome}
              </Text>
            </Group>
          ) : (
            <Text size="sm" c="dimmed" className="mono">
              #{a.curso}
            </Text>
          );
        },
      },
      {
        key: 'tccs',
        header: 'TCCs',
        align: 'center',
        width: 90,
        sortValue: (a) => tccsPorAluno.get(a.id) ?? 0,
        render: (a) => (
          <Text size="sm" className="mono">
            {tccsPorAluno.get(a.id) ?? 0}
          </Text>
        ),
      },
      {
        key: 'acoes',
        header: 'Ações',
        align: 'right',
        width: 96,
        render: (a) => (
          <RowActions
            itemLabel={a.nome}
            onEdit={() => {
              setEmEdicao(a);
              abrirForm();
            }}
            onDelete={() => {
              setParaExcluir(a);
              abrirConfirm();
            }}
          />
        ),
      },
    ],
    [abrirConfirm, abrirForm, cursosById, tccsPorAluno],
  );

  const total = alunos.length;

  return (
    <Stack gap="md" component="section" aria-labelledby="titulo-alunos">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm" component="header">
        <div>
          <Title order={2} id="titulo-alunos">
            Alunos
          </Title>
          <Text size="sm" c="dimmed">
            {alunosQuery.isLoading || lookupsLoading
              ? 'Carregando alunos cadastrados...'
              : `${alunosFiltrados.length} de ${total} ${total === 1 ? 'aluno encontrado' : 'alunos encontrados'}`}
          </Text>
        </div>

        <Button leftSection={<IconPlus size={16} />} onClick={abrirCadastro}>
          Novo aluno
        </Button>
      </Group>

      <ListFiltersBar
        ariaLabel="Busca e filtros de alunos"
        searchValue={valores.search}
        onSearchChange={(valor) => definir('search', valor)}
        searchPlaceholder="Buscar por nome ou matrícula..."
        searchAriaLabel="Buscar alunos por nome ou matrícula"
        hasAnyFilter={possuiFiltro}
        onClear={limpar}
      >
        <Select
          placeholder="Todos os cursos"
          clearable
          searchable
          value={valores.curso || null}
          onChange={(valor) => definir('curso', valor)}
          data={cursoOptions}
          w={{ base: '100%', sm: 280 }}
          aria-label="Filtrar por curso"
        />
      </ListFiltersBar>

      <DataTable
        data={alunosFiltrados}
        columns={columns}
        getRowKey={(a) => a.id}
        loading={alunosQuery.isLoading || lookupsLoading}
        error={alunosQuery.isError ? getErrorMessage(alunosQuery.error) : null}
        onRetry={() => {
          void alunosQuery.refetch();
        }}
        emptyTitle={
          possuiFiltro ? 'Nenhum aluno corresponde aos filtros' : 'Nenhum aluno cadastrado'
        }
        emptyDescription={
          possuiFiltro
            ? 'Tente remover ou alterar os filtros aplicados para ampliar os resultados.'
            : 'Cadastre o primeiro aluno vinculado a um curso.'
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
              Novo aluno
            </Button>
          )
        }
        minWidth={640}
      />

      <AlunoFormModal
        opened={formAberto}
        onClose={fecharForm}
        aluno={emEdicao}
        cursos={cursos}
        onSalvar={(payload) => salvar.mutateAsync({ id: emEdicao?.id, payload })}
      />

      <ConfirmDialog
        opened={confirmAberto}
        onClose={fecharConfirm}
        onConfirm={() => {
          if (!paraExcluir) return;
          remover.mutate(paraExcluir.id, { onSuccess: fecharConfirm });
        }}
        title="Excluir aluno"
        message={`Deseja realmente excluir o aluno "${paraExcluir?.nome ?? ''}"? Esta ação não pode ser desfeita.`}
        cascadeWarning={
          paraExcluir
            ? formatarAvisoCascata(calcularImpactoAluno(paraExcluir.id, dadosImpacto))
            : undefined
        }
        confirmLabel="Excluir aluno"
        loading={remover.isPending}
      />
    </Stack>
  );
}
