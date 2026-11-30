import { useState } from 'react';
import { Button, Group, Skeleton, Stack, Text, Title } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosProgressEvent } from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { queryKeys } from '../../api/client';
import { atualizarTcc, criarTcc, obterTcc } from '../../api/tccs';
import { ErrorState } from '../../components/StateFeedback';
import { useLookups } from '../../hooks/useLookups';
import { getErrorMessage } from '../../utils/drfErrors';
import { notifySuccess } from '../../utils/notify';
import { TccForm } from './components/TccForm';

/** Página única para as rotas /tccs/novo e /tccs/:id/editar. */
export function TccFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [progressoUpload, setProgressoUpload] = useState<number | null>(null);

  const tccId = id === undefined ? null : Number(id);
  const idInvalido = tccId !== null && (!Number.isInteger(tccId) || tccId <= 0);
  const emEdicao = tccId !== null && !idInvalido;

  const tccQuery = useQuery({
    queryKey: queryKeys.tcc(tccId ?? 0),
    queryFn: () => obterTcc(tccId as number),
    enabled: emEdicao,
  });
  const { isLoading: lookupsLoading, isError: lookupsError, refetchAll } = useLookups();

  const voltar = () => navigate(emEdicao ? `/tccs/${tccId}` : '/tccs');

  const salvar = useMutation({
    mutationFn: (formData: FormData) => {
      const opcoes = {
        onUploadProgress: (evento: AxiosProgressEvent) => {
          if (evento.total) {
            setProgressoUpload(Math.round((evento.loaded * 100) / evento.total));
          }
        },
      };
      return emEdicao ? atualizarTcc(tccId, formData, opcoes) : criarTcc(formData, opcoes);
    },
    onSettled: () => setProgressoUpload(null),
    onSuccess: async (tcc) => {
      // O prefixo ['tccs'] cobre listagem, detalhe e estatísticas.
      await queryClient.invalidateQueries({ queryKey: ['tccs'] });
      notifySuccess(
        emEdicao ? 'TCC atualizado' : 'TCC cadastrado',
        `"${tcc.titulo}" foi ${emEdicao ? 'atualizado' : 'cadastrado'} com sucesso.`,
      );
      navigate(`/tccs/${tcc.id}`);
    },
  });

  const titulo = emEdicao ? 'Editar TCC' : 'Novo TCC';
  const carregando = lookupsLoading || (emEdicao && tccQuery.isLoading);

  let conteudo;
  if (idInvalido) {
    conteudo = (
      <ErrorState
        title="TCC não encontrado"
        message="O endereço acessado não corresponde a um TCC válido."
      />
    );
  } else if (carregando) {
    conteudo = (
      <Stack gap="md" role="status" aria-busy="true" aria-label="Carregando formulário">
        <Skeleton height={320} radius="md" />
        <Skeleton height={160} radius="md" />
        <Skeleton height={160} radius="md" />
      </Stack>
    );
  } else if (emEdicao && tccQuery.isError) {
    conteudo = (
      <ErrorState
        message={getErrorMessage(tccQuery.error)}
        onRetry={() => {
          void tccQuery.refetch();
        }}
      />
    );
  } else if (lookupsError) {
    conteudo = (
      <ErrorState
        message="Não foi possível carregar alunos e professores para o formulário."
        onRetry={() => {
          void refetchAll();
        }}
      />
    );
  } else {
    conteudo = (
      <TccForm
        key={tccQuery.data?.id ?? 'novo'}
        tcc={emEdicao ? (tccQuery.data ?? null) : null}
        onSalvar={(formData) => salvar.mutateAsync(formData)}
        onCancelar={voltar}
        progressoUpload={progressoUpload}
      />
    );
  }

  return (
    <Stack gap="md" component="section" aria-labelledby="titulo-tcc-formulario">
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm" component="header">
        <div>
          <Button
            variant="subtle"
            size="xs"
            leftSection={<IconArrowLeft size={14} />}
            onClick={voltar}
            mb={4}
          >
            {emEdicao ? 'Voltar para o TCC' : 'Voltar para TCCs'}
          </Button>
          <Title order={2} id="titulo-tcc-formulario">
            {titulo}
          </Title>
          <Text size="sm" c="dimmed">
            {emEdicao && tccQuery.data
              ? tccQuery.data.titulo
              : 'Preencha os dados do trabalho, da orientação e da banca examinadora.'}
          </Text>
        </div>
      </Group>

      {conteudo}
    </Stack>
  );
}
