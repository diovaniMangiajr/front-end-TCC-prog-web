import { z } from 'zod';
import { Departamento, DepartamentoPayload } from '../types/entities';
import { selecaoObrigatoria, textoObrigatorio } from './campos';

export const departamentoSchema = z.object({
  nome: textoObrigatorio('o nome', 255),
  sigla: textoObrigatorio('a sigla', 10),
  unidade_academica: selecaoObrigatoria('Selecione a unidade acadêmica.'),
});

export type DepartamentoFormValues = z.infer<typeof departamentoSchema>;

export function valoresIniciaisDepartamento(
  departamento?: Departamento | null,
): DepartamentoFormValues {
  return {
    nome: departamento?.nome ?? '',
    sigla: departamento?.sigla ?? '',
    unidade_academica: departamento ? String(departamento.unidade_academica) : '',
  };
}

export function montarPayloadDepartamento(valores: DepartamentoFormValues): DepartamentoPayload {
  return {
    nome: valores.nome.trim(),
    sigla: valores.sigla.trim(),
    unidade_academica: Number(valores.unidade_academica),
  };
}
