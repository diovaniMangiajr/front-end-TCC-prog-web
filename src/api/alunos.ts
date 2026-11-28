import { Aluno, AlunoPayload } from '../types/entities';
import { apiClient } from './client';

const RESOURCE = '/alunos/';

export async function listarAlunos(search?: string): Promise<Aluno[]> {
  const params = search?.trim() ? { search: search.trim() } : undefined;
  const { data } = await apiClient.get<Aluno[]>(RESOURCE, { params });
  return data;
}

export async function obterAluno(id: number): Promise<Aluno> {
  const { data } = await apiClient.get<Aluno>(`${RESOURCE}${id}/`);
  return data;
}

export async function criarAluno(payload: AlunoPayload): Promise<Aluno> {
  const { data } = await apiClient.post<Aluno>(RESOURCE, payload);
  return data;
}

export async function atualizarAluno(
  id: number,
  payload: Partial<AlunoPayload>,
): Promise<Aluno> {
  const { data } = await apiClient.patch<Aluno>(`${RESOURCE}${id}/`, payload);
  return data;
}

export async function excluirAluno(id: number): Promise<void> {
  await apiClient.delete(`${RESOURCE}${id}/`);
}
