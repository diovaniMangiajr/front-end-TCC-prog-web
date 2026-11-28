import { Professor, ProfessorPayload } from '../types/entities';
import { apiClient } from './client';

const RESOURCE = '/professores/';

export async function listarProfessores(search?: string): Promise<Professor[]> {
  const params = search?.trim() ? { search: search.trim() } : undefined;
  const { data } = await apiClient.get<Professor[]>(RESOURCE, { params });
  return data;
}

export async function obterProfessor(id: number): Promise<Professor> {
  const { data } = await apiClient.get<Professor>(`${RESOURCE}${id}/`);
  return data;
}

export async function criarProfessor(payload: ProfessorPayload): Promise<Professor> {
  const { data } = await apiClient.post<Professor>(RESOURCE, payload);
  return data;
}

export async function atualizarProfessor(
  id: number,
  payload: Partial<ProfessorPayload>,
): Promise<Professor> {
  const { data } = await apiClient.patch<Professor>(`${RESOURCE}${id}/`, payload);
  return data;
}

export async function excluirProfessor(id: number): Promise<void> {
  await apiClient.delete(`${RESOURCE}${id}/`);
}
