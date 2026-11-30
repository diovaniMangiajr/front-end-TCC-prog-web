import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../api/client';
import { baixarArquivoTcc } from '../api/tccs';
import { nomeArquivoDaUrl, salvarBlob } from '../utils/arquivos';
import { notifyError } from '../utils/notify';

/**
 * Baixa o PDF de um TCC salvando com o nome original. Reaproveita o Blob em cache do visualizador.
 * O atributo `download` sozinho não funciona aqui porque o arquivo vem de outra origem (backend).
 */
export function useBaixarPdf() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (url: string) => {
      const blob = await queryClient.fetchQuery({
        queryKey: queryKeys.arquivoTcc(url),
        queryFn: () => baixarArquivoTcc(url),
        staleTime: Infinity,
      });
      salvarBlob(blob, nomeArquivoDaUrl(url, 'tcc.pdf'));
    },
    onError: (error) => {
      notifyError(error, 'Erro ao baixar PDF');
    },
  });
}
