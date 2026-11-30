import { z } from 'zod';
import { Professor, ProfessorPayload } from '../types/entities';
import { selecaoObrigatoria, textoObrigatorio } from './campos';

export const professorSchema = z.object({
  nome: textoObrigatorio('o nome', 255),
  departamento: selecaoObrigatoria('Selecione o departamento.'),
});

export type ProfessorFormValues = z.infer<typeof professorSchema>;

export function valoresIniciaisProfessor(professor?: Professor | null): ProfessorFormValues {
  return {
    nome: professor?.nome ?? '',
    departamento: professor ? String(professor.departamento) : '',
  };
}

export function montarPayloadProfessor(valores: ProfessorFormValues): ProfessorPayload {
  return { nome: valores.nome.trim(), departamento: Number(valores.departamento) };
}
