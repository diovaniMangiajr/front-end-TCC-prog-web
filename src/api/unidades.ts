import { UnidadeAcademica, UnidadeAcademicaPayload } from '../types/entities';
import { apiClient } from './client';

const RESOURCE = '/unidades-academicas/';

export async function listarUnidades(): Promise<UnidadeAcademica[]> {
  const { data } = await apiClient.get<UnidadeAcademica[]>(RESOURCE);
  return data;
}

export async function obterUnidade(id: number): Promise<UnidadeAcademica> {
  const { data } = await apiClient.get<UnidadeAcademica>(`${RESOURCE}${id}/`);
  return data;
}

export async function criarUnidade(payload: UnidadeAcademicaPayload): Promise<UnidadeAcademica> {
  const { data } = await apiClient.post<UnidadeAcademica>(RESOURCE, payload);
  return data;
}

export async function atualizarUnidade(
  id: number,
  payload: Partial<UnidadeAcademicaPayload>,
): Promise<UnidadeAcademica> {
  const { data } = await apiClient.patch<UnidadeAcademica>(`${RESOURCE}${id}/`, payload);
  return data;
}

export async function excluirUnidade(id: number): Promise<void> {
  await apiClient.delete(`${RESOURCE}${id}/`);
}
