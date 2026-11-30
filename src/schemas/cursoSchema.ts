import { z } from 'zod';
import { Curso, CursoPayload } from '../types/entities';
import { textoObrigatorio } from './campos';

export const cursoSchema = z.object({
  nome: textoObrigatorio('o nome', 255),
  sigla: textoObrigatorio('a sigla', 10),
  codigo: textoObrigatorio('o código', 50),
});

export type CursoFormValues = z.infer<typeof cursoSchema>;

export function valoresIniciaisCurso(curso?: Curso | null): CursoFormValues {
  return { nome: curso?.nome ?? '', sigla: curso?.sigla ?? '', codigo: curso?.codigo ?? '' };
}

export function montarPayloadCurso(valores: CursoFormValues): CursoPayload {
  return { nome: valores.nome.trim(), sigla: valores.sigla.trim(), codigo: valores.codigo.trim() };
}
