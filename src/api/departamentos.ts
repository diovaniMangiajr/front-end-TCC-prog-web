import { Departamento, DepartamentoPayload } from '../types/entities';
import { apiClient } from './client';

const RESOURCE = '/departamentos/';

export async function listarDepartamentos(): Promise<Departamento[]> {
  const { data } = await apiClient.get<Departamento[]>(RESOURCE);
  return data;
}

export async function obterDepartamento(id: number): Promise<Departamento> {
  const { data } = await apiClient.get<Departamento>(`${RESOURCE}${id}/`);
  return data;
}

export async function criarDepartamento(payload: DepartamentoPayload): Promise<Departamento> {
  const { data } = await apiClient.post<Departamento>(RESOURCE, payload);
  return data;
}

export async function atualizarDepartamento(
  id: number,
  payload: Partial<DepartamentoPayload>,
): Promise<Departamento> {
  const { data } = await apiClient.patch<Departamento>(`${RESOURCE}${id}/`, payload);
  return data;
}

export async function excluirDepartamento(id: number): Promise<void> {
  await apiClient.delete(`${RESOURCE}${id}/`);
}
