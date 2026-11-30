import { Text } from '@mantine/core';
import { modals } from '@mantine/modals';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../api/client';
import { alterarStatusTcc, excluirTcc } from '../api/tccs';
import { STATUS_LABELS, StatusTCC } from '../types/choices';
import { TCC } from '../types/entities';
import { registrarAlteracaoStatus, removerHistoricoStatus } from '../utils/historicoStatus';
import { notifyError, notifySuccess } from '../utils/notify';

interface VariaveisStatus {
  id: number;
  status: StatusTCC;
}

function comStatus(tcc: TCC, id: number, status: StatusTCC): TCC {
  return tcc.id === id ? { ...tcc, status, status_display: STATUS_LABELS[status] } : tcc;
}

function ehDetalheDoTcc(queryKey: readonly unknown[], id: number): boolean {
  return queryKey[1] === 'detail' && queryKey[2] === id;
}

/**
 * Mutações individuais de TCC: alteração de status (otimista, com rollback em erro) e exclusão.
 */
export function useTccMutations() {
  const queryClient = useQueryClient();

  const alterarStatus = useMutation({
    mutationFn: ({ id, status }: VariaveisStatus) => alterarStatusTcc(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tccs'] });
      // Guarda listagens, detalhe e estatísticas para restaurar se o PATCH falhar.
      const snapshot = queryClient.getQueriesData({ queryKey: ['tccs'] });
      let statusAnterior: StatusTCC | undefined;

      for (const [chave, dados] of snapshot) {
        if (Array.isArray(dados)) {
          const lista = dados as TCC[];
          statusAnterior ??= lista.find((t) => t.id === id)?.status;
          queryClient.setQueryData<TCC[]>(
            chave,
            lista.map((t) => comStatus(t, id, status)),
          );
        } else if (dados && ehDetalheDoTcc(chave, id)) {
          statusAnterior ??= (dados as TCC).status;
          queryClient.setQueryData<TCC>(chave, comStatus(dados as TCC, id, status));
        }
      }

      return { snapshot, statusAnterior };
    },
    onError: (error, _variaveis, contexto) => {
      for (const [chave, dados] of contexto?.snapshot ?? []) {
        queryClient.setQueryData(chave, dados);
      }
      notifyError(error, 'Erro ao alterar status');
    },
    onSuccess: (tcc, _variaveis, contexto) => {
      if (contexto?.statusAnterior) {
        registrarAlteracaoStatus(tcc.id, contexto.statusAnterior, tcc.status, 'individual');
      }
      notifySuccess(
        'Status atualizado',
        `"${tcc.titulo}" agora está como "${STATUS_LABELS[tcc.status]}".`,
      );
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['tccs'] }),
  });

  const excluir = useMutation({
    mutationFn: (id: number) => excluirTcc(id),
    onSuccess: (_dados, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.tcc(id), exact: true });
      removerHistoricoStatus([id]);
      notifySuccess('TCC excluído', 'O trabalho foi removido com sucesso.');
    },
    onError: (error) => {
      notifyError(error, 'Erro ao excluir TCC');
    },
    // O detalhe do TCC excluído não é revalidado, evitando um 404 desnecessário.
    onSettled: (_dados, _erro, id) =>
      queryClient.invalidateQueries({
        queryKey: ['tccs'],
        predicate: (query) => !ehDetalheDoTcc(query.queryKey, id),
      }),
  });

  /** Abre a confirmação e, se aceita, altera o status de forma otimista. */
  const confirmarAlteracaoStatus = (tcc: TCC, novoStatus: StatusTCC) => {
    if (tcc.status === novoStatus) return;

    modals.openConfirmModal({
      title: 'Alterar status do TCC',
      centered: true,
      radius: 'md',
      children: (
        <Text size="sm" c="dimmed">
          Alterar o status de &ldquo;{tcc.titulo}&rdquo; de{' '}
          <Text component="span" fw={600} c="var(--app-text-primary)">
            {STATUS_LABELS[tcc.status]}
          </Text>{' '}
          para{' '}
          <Text component="span" fw={600} c="var(--app-text-primary)">
            {STATUS_LABELS[novoStatus]}
          </Text>
          ?
        </Text>
      ),
      labels: { confirm: 'Alterar status', cancel: 'Cancelar' },
      cancelProps: { variant: 'default' },
      onConfirm: () => alterarStatus.mutate({ id: tcc.id, status: novoStatus }),
    });
  };

  return { alterarStatus, excluir, confirmarAlteracaoStatus };
}
