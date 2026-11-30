import { z } from 'zod';
import { Aluno, AlunoPayload } from '../types/entities';
import { selecaoObrigatoria, textoObrigatorio } from './campos';

export const alunoSchema = z.object({
  nome: textoObrigatorio('o nome', 255),
  matricula: textoObrigatorio('a matrícula', 50),
  curso: selecaoObrigatoria('Selecione o curso.'),
});

export type AlunoFormValues = z.infer<typeof alunoSchema>;

export function valoresIniciaisAluno(aluno?: Aluno | null): AlunoFormValues {
  return {
    nome: aluno?.nome ?? '',
    matricula: aluno?.matricula ?? '',
    curso: aluno ? String(aluno.curso) : '',
  };
}

export function montarPayloadAluno(valores: AlunoFormValues): AlunoPayload {
  return {
    nome: valores.nome.trim(),
    matricula: valores.matricula.trim(),
    curso: Number(valores.curso),
  };
}
