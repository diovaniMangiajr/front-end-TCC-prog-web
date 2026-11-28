import { AxiosProgressEvent } from 'axios';
import { StatusTCC } from '../types/choices';
import { TCC, TCCPayload } from '../types/entities';
import { EstatisticasTCC } from '../types/estatisticas';
import { apiClient } from './client';

const RESOURCE = '/tccs/';

export interface UploadRequestOptions {
  onUploadProgress?: (event: AxiosProgressEvent) => void;
}

export async function listarTccs(search?: string): Promise<TCC[]> {
  const params = search?.trim() ? { search: search.trim() } : undefined;
  const { data } = await apiClient.get<TCC[]>(RESOURCE, { params });
  return data;
}

export async function obterTcc(id: number): Promise<TCC> {
  const { data } = await apiClient.get<TCC>(`${RESOURCE}${id}/`);
  return data;
}

export async function criarTcc(
  payload: TCCPayload | FormData,
  options?: UploadRequestOptions,
): Promise<TCC> {
  const { data } = await apiClient.post<TCC>(RESOURCE, payload, {
    onUploadProgress: options?.onUploadProgress,
  });
  return data;
}

export async function atualizarTcc(
  id: number,
  payload: Partial<TCCPayload> | FormData,
  options?: UploadRequestOptions,
): Promise<TCC> {
  const { data } = await apiClient.patch<TCC>(`${RESOURCE}${id}/`, payload, {
    onUploadProgress: options?.onUploadProgress,
  });
  return data;
}

export async function alterarStatusTcc(id: number, status: StatusTCC): Promise<TCC> {
  const { data } = await apiClient.patch<TCC>(`${RESOURCE}${id}/`, { status });
  return data;
}

export async function excluirTcc(id: number): Promise<void> {
  await apiClient.delete(`${RESOURCE}${id}/`);
}

export async function obterEstatisticasTccs(): Promise<EstatisticasTCC> {
  const { data } = await apiClient.get<EstatisticasTCC>(`${RESOURCE}estatisticas/`);
  return data;
}
