import { Aluno, Curso, Departamento, Professor, TCC, UnidadeAcademica } from '../types/entities';

/** Dados mínimos e coerentes entre si para testes de joins e filtros. */
export const unidades: UnidadeAcademica[] = [
  { id: 1, nome: 'Instituto de Ciências Exatas e Tecnológicas', sigla: 'ICET' },
  { id: 2, nome: 'Escola de Engenharia', sigla: 'EENG' },
];

export const departamentos: Departamento[] = [
  { id: 10, nome: 'Ciência da Computação', sigla: 'DCC', unidade_academica: 1 },
  { id: 20, nome: 'Engenharia Civil', sigla: 'DEC', unidade_academica: 2 },
];

export const cursos: Curso[] = [
  { id: 100, nome: 'Sistemas de Informação', sigla: 'SI', codigo: 'G014' },
  { id: 200, nome: 'Engenharia Civil', sigla: 'EC', codigo: 'G020' },
];

export const professores: Professor[] = [
  { id: 1000, nome: 'Ana Lima', departamento: 10 },
  { id: 2000, nome: 'Bruno Reis', departamento: 20 },
];

export const alunos: Aluno[] = [
  { id: 1, nome: 'Maria Souza', matricula: '20231000', curso: 100 },
  { id: 2, nome: 'João Silva', matricula: '20231001', curso: 200 },
];

export function criarTcc(id: number, campos: Partial<TCC> = {}): TCC {
  return {
    id,
    titulo: `TCC ${id}`,
    resumo: 'Resumo',
    palavras_chave: 'a, b',
    tipo: 'MONOGRAFIA',
    idioma: 'PT',
    aluno: 1,
    orientador: 1000,
    coorientador: null,
    presidente: 1000,
    primeiro_membro: 2000,
    segundo_membro: 2000,
    semestre_letivo_defesa: '2025/1',
    status: '0',
    arquivo: null,
    status_display: 'Em Elaboração',
    tipo_display: 'Monografia',
    idioma_display: 'Português',
    ...campos,
  };
}
