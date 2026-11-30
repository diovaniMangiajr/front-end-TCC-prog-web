import { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { AxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { queryKeys } from '../api/client';
import { alterarStatusTcc } from '../api/tccs';
import { TCC } from '../types/entities';
import { lerHistoricoStatus } from '../utils/historicoStatus';
import { useTccMutations } from './useTccMutations';

vi.mock('../api/tccs', () => ({
  alterarStatusTcc: vi.fn(),
  excluirTcc: vi.fn(),
}));

vi.mock('../utils/notify', () => ({
  notifySuccess: vi.fn(),
  notifyError: vi.fn(),
}));

const tcc = {
  id: 1,
  titulo: 'Plataforma de ensino',
  status: '0',
  status_display: 'Em Elaboração',
} as TCC;

function criarAmbiente() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  queryClient.setQueryData(queryKeys.tccs(), [tcc, { ...tcc, id: 2 }]);
  queryClient.setQueryData(queryKeys.tcc(1), tcc);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useTccMutations(), { wrapper });
  return { queryClient, result };
}

function adiado<T>() {
  let resolver!: (valor: T) => void;
  let rejeitar!: (erro: unknown) => void;
  const promessa = new Promise<T>((res, rej) => {
    resolver = res;
    rejeitar = rej;
  });
  return { promessa, resolver, rejeitar };
}

describe('useTccMutations.alterarStatus', () => {
  beforeEach(() => {
    vi.mocked(alterarStatusTcc).mockReset();
    window.localStorage.clear();
  });

  it('atualiza listagem e detalhe antes da resposta do servidor', async () => {
    const resposta = adiado<TCC>();
    vi.mocked(alterarStatusTcc).mockReturnValue(resposta.promessa);
    const { queryClient, result } = criarAmbiente();

    act(() => result.current.alterarStatus.mutate({ id: 1, status: '2' }));

    await waitFor(() => expect(queryClient.getQueryData<TCC>(queryKeys.tcc(1))?.status).toBe('2'));
    const lista = queryClient.getQueryData<TCC[]>(queryKeys.tccs());
    expect(lista?.[0]).toMatchObject({ status: '2', status_display: 'Aprovado' });
    expect(lista?.[1].status).toBe('0');

    await act(async () => resposta.resolver({ ...tcc, status: '2' }));
    await waitFor(() => expect(result.current.alterarStatus.isSuccess).toBe(true));
    expect(lerHistoricoStatus(1)).toMatchObject([{ de: '0', para: '2', origem: 'individual' }]);
  });

  it('restaura o status anterior quando o servidor recusa a alteração', async () => {
    const resposta = adiado<TCC>();
    vi.mocked(alterarStatusTcc).mockReturnValue(resposta.promessa);
    const { queryClient, result } = criarAmbiente();

    act(() => result.current.alterarStatus.mutate({ id: 1, status: '3' }));
    await waitFor(() => expect(queryClient.getQueryData<TCC>(queryKeys.tcc(1))?.status).toBe('3'));

    await act(async () => resposta.rejeitar(new AxiosError('Network Error')));
    await waitFor(() => expect(result.current.alterarStatus.isError).toBe(true));

    expect(queryClient.getQueryData<TCC>(queryKeys.tcc(1))?.status).toBe('0');
    expect(queryClient.getQueryData<TCC[]>(queryKeys.tccs())?.[0].status).toBe('0');
    expect(lerHistoricoStatus(1)).toEqual([]);
  });
});
