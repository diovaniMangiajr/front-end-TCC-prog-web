import { z } from 'zod';
import { UnidadeAcademica, UnidadeAcademicaPayload } from '../types/entities';
import { textoObrigatorio } from './campos';

export const unidadeSchema = z.object({
  nome: textoObrigatorio('o nome', 255),
  sigla: textoObrigatorio('a sigla', 10),
});

export type UnidadeFormValues = z.infer<typeof unidadeSchema>;

export function valoresIniciaisUnidade(unidade?: UnidadeAcademica | null): UnidadeFormValues {
  return { nome: unidade?.nome ?? '', sigla: unidade?.sigla ?? '' };
}

export function montarPayloadUnidade(valores: UnidadeFormValues): UnidadeAcademicaPayload {
  return { nome: valores.nome.trim(), sigla: valores.sigla.trim() };
}
