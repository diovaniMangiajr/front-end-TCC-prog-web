import { useMutation, useQueryClient } from '@tanstack/react-query';
import { notifyError, notifySuccess } from '../utils/notify';

interface MensagensEntidade {
  criado: string;
  atualizado: string;
  excluido: string;
}

interface OpcoesMutacoesEntidade<T, P> {
  criar: (payload: P) => Promise<T>;
  atualizar: (id: number, payload: P) => Promise<T>;
  excluir: (id: number) => Promise<void>;
  mensagens: MensagensEntidade;
}

export interface VariaveisSalvar<P> {
  id?: number;
  payload: P;
}

/**
 * Mutações de cadastro, edição e exclusão de uma entidade auxiliar.
 * Erros de `salvar` ficam a cargo do formulário (para mapear erros por campo).
 */
export function useMutacoesEntidade<T, P>({
  criar,
  atualizar,
  excluir,
  mensagens,
}: OpcoesMutacoesEntidade<T, P>) {
  const queryClient = useQueryClient();

  // Todas as FKs do backend usam CASCADE: qualquer escrita pode afetar outras entidades,
  // TCCs e estatísticas, então todas as consultas são revalidadas.
  const invalidarTudo = () => queryClient.invalidateQueries();

  const salvar = useMutation({
    mutationFn: ({ id, payload }: VariaveisSalvar<P>) =>
      id === undefined ? criar(payload) : atualizar(id, payload),
    onSuccess: (_dados, { id }) => {
      notifySuccess(id === undefined ? mensagens.criado : mensagens.atualizado);
    },
    onSettled: invalidarTudo,
  });

  const remover = useMutation({
    mutationFn: (id: number) => excluir(id),
    onSuccess: () => {
      notifySuccess(mensagens.excluido);
    },
    onError: (error) => {
      notifyError(error, 'Erro ao excluir');
    },
    onSettled: invalidarTudo,
  });

  return { salvar, remover };
}
