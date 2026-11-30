import { useMemo, useState } from 'react';
import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconFilterOff, IconPlus } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../api/client';
import { atualizarCurso, criarCurso, excluirCurso, listarCursos } from '../../api/cursos';
import { CodePill } from '../../components/CodePill';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, DataTableColumn } from '../../components/DataTable';
import { ListFiltersBar } from '../../components/ListFiltersBar';
import { RowActions } from '../../components/RowActions';
import { useDadosImpacto } from '../../hooks/useDadosImpacto';
import { useMutacoesEntidade } from '../../hooks/useMutacoesEntidade';
import { useParametrosUrl } from '../../hooks/useParametrosUrl';
import { Curso } from '../../types/entities';
import { getErrorMessage } from '../../utils/drfErrors';
import { calcularImpactoCurso, formatarAvisoCascata } from '../../utils/impactoExclusao';
import { filtrarPorTexto } from '../../utils/texto';
import { CursoFormModal } from './components/CursoFormModal';

const CHAVES_FILTRO = ['search'] as const;

export function CursosPage() {
  const { valores, definir, limpar, possuiFiltro } = useParametrosUrl(CHAVES_FILTRO);
  const [emEdicao, setEmEdicao] = useState<Curso | null>(null);
  const [formAberto, { open: abrirForm, close: fecharForm }] = useDisclosure(false);
  const [paraExcluir, setParaExcluir] = useState<Curso | null>(null);
  const [confirmAberto, { open: abrirConfirm, close: fecharConfirm }] = useDisclosure(false);

  const cursosQuery = useQuery({ queryKey: queryKeys.cursos, queryFn: listarCursos });
  const dadosImpacto = useDadosImpacto();

  const { salvar, remover } = useMutacoesEntidade({
    criar: criarCurso,
    atualizar: atualizarCurso,
    excluir: excluirCurso,
    mensagens: {
      criado: 'Curso cadastrado',
      atualizado: 'Curso atualizado',
      excluido: 'Curso excluído',
    },
  });

  // Busca no cliente: o backend não oferece ?search= para cursos.
  const cursosFiltrados = useMemo(
    () =>
      filtrarPorTexto(cursosQuery.data ?? [], valores.search, [
        (c) => c.nome,
        (c) => c.sigla,
        (c) => c.codigo,
      ]),
    [cursosQuery.data, valores.search],
  );

  const alunosPorCurso = useMemo(() => {
    const contagem = new Map<number, number>();
    for (const aluno of dadosImpacto.alunos) {
      contagem.set(aluno.curso, (contagem.get(aluno.curso) ?? 0) + 1);
    }
    return contagem;
  }, [dadosImpacto.alunos]);

  const abrirCadastro = () => {
    setEmEdicao(null);
    abrirForm();
  };

  const columns = useMemo<DataTableColumn<Curso>[]>(
    () => [
      {
        key: 'codigo',
        header: 'Código',
        width: 120,
        sortValue: (c) => c.codigo,
        render: (c) => <CodePill>{c.codigo}</CodePill>,
      },
      {
        key: 'nome',
        header: 'Nome',
        sortValue: (c) => c.nome,
        render: (c) => (
          <div>
            <Text size="sm" fw={500}>
              {c.nome}
            </Text>
            <Text size="xs" c="dimmed" className="mono">
              {c.sigla}
            </Text>
          </div>
        ),
      },
      {
        key: 'alunos',
        header: 'Alunos',
        align: 'center',
        width: 110,
        sortValue: (c) => alunosPorCurso.get(c.id) ?? 0,
        render: (c) => (
          <Text size="sm" className="mono">
            {alunosPorCurso.get(c.id) ?? 0}
          </Text>
        ),
      },
      {
        key: 'acoes',
        header: 'Ações',
        align: 'right',
        width: 96,
        render: (c) => (
          <RowActions
            itemLabel={c.nome}
            onEdit={() => {
              setEmEdicao(c);
              abrirForm();
            }}
            onDelete={() => {
              setParaExcluir(c);
              abrirConfirm();
            }}
          />
        ),
      },
    ],
    [abrirConfirm, abrirForm, alunosPorCurso],
  );

  const total = cursosQuery.data?.length ?? 0;

  return (
    <Stack gap="md" component="section" aria-labelledby="titulo-cursos">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm" component="header">
        <div>
          <Title order={2} id="titulo-cursos">
            Cursos
          </Title>
          <Text size="sm" c="dimmed">
            {cursosQuery.isLoading
              ? 'Carregando cursos cadastrados...'
              : `${cursosFiltrados.length} de ${total} ${total === 1 ? 'curso encontrado' : 'cursos encontrados'}`}
          </Text>
        </div>

        <Button leftSection={<IconPlus size={16} />} onClick={abrirCadastro}>
          Novo curso
        </Button>
      </Group>

      <ListFiltersBar
        ariaLabel="Busca de cursos"
        searchValue={valores.search}
        onSearchChange={(valor) => definir('search', valor)}
        searchPlaceholder="Buscar por nome, sigla ou código..."
        searchAriaLabel="Buscar cursos por nome, sigla ou código"
        hasAnyFilter={possuiFiltro}
        onClear={limpar}
      />

      <DataTable
        data={cursosFiltrados}
        columns={columns}
        getRowKey={(c) => c.id}
        loading={cursosQuery.isLoading}
        error={cursosQuery.isError ? getErrorMessage(cursosQuery.error) : null}
        onRetry={() => {
          void cursosQuery.refetch();
        }}
        emptyTitle={possuiFiltro ? 'Nenhum curso corresponde à busca' : 'Nenhum curso cadastrado'}
        emptyDescription={
          possuiFiltro
            ? 'Tente outro termo de busca para ampliar os resultados.'
            : 'Cadastre o primeiro curso para vincular alunos a ele.'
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
              Novo curso
            </Button>
          )
        }
        minWidth={560}
      />

      <CursoFormModal
        opened={formAberto}
        onClose={fecharForm}
        curso={emEdicao}
        onSalvar={(payload) => salvar.mutateAsync({ id: emEdicao?.id, payload })}
      />

      <ConfirmDialog
        opened={confirmAberto}
        onClose={fecharConfirm}
        onConfirm={() => {
          if (!paraExcluir) return;
          remover.mutate(paraExcluir.id, { onSuccess: fecharConfirm });
        }}
        title="Excluir curso"
        message={`Deseja realmente excluir o curso "${paraExcluir?.nome ?? ''}"? Esta ação não pode ser desfeita.`}
        cascadeWarning={
          paraExcluir
            ? formatarAvisoCascata(calcularImpactoCurso(paraExcluir.id, dadosImpacto))
            : undefined
        }
        confirmLabel="Excluir curso"
        loading={remover.isPending}
      />
    </Stack>
  );
}
