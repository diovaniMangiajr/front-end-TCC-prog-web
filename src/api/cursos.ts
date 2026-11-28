import { Curso, CursoPayload } from '../types/entities';
import { apiClient } from './client';

const RESOURCE = '/cursos/';

export async function listarCursos(): Promise<Curso[]> {
  const { data } = await apiClient.get<Curso[]>(RESOURCE);
  return data;
}

export async function obterCurso(id: number): Promise<Curso> {
  const { data } = await apiClient.get<Curso>(`${RESOURCE}${id}/`);
  return data;
}

export async function criarCurso(payload: CursoPayload): Promise<Curso> {
  const { data } = await apiClient.post<Curso>(RESOURCE, payload);
  return data;
}

export async function atualizarCurso(
  id: number,
  payload: Partial<CursoPayload>,
): Promise<Curso> {
  const { data } = await apiClient.patch<Curso>(`${RESOURCE}${id}/`, payload);
  return data;
}

export async function excluirCurso(id: number): Promise<void> {
  await apiClient.delete(`${RESOURCE}${id}/`);
}
