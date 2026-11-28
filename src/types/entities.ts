import { IdiomaTCC, SemestreTCC, StatusTCC, TipoTCC } from './choices';

export interface UnidadeAcademica {
  id: number;
  nome: string;
  sigla: string;
}

export type UnidadeAcademicaPayload = Omit<UnidadeAcademica, 'id'>;

export interface Departamento {
  id: number;
  nome: string;
  sigla: string;
  unidade_academica: number;
}

export type DepartamentoPayload = Omit<Departamento, 'id'>;

export interface Curso {
  id: number;
  nome: string;
  sigla: string;
  codigo: string;
}

export type CursoPayload = Omit<Curso, 'id'>;

export interface Aluno {
  id: number;
  nome: string;
  matricula: string;
  curso: number;
}

export type AlunoPayload = Omit<Aluno, 'id'>;

export interface Professor {
  id: number;
  nome: string;
  departamento: number;
}

export type ProfessorPayload = Omit<Professor, 'id'>;

export interface TCC {
  id: number;
  titulo: string;
  resumo: string;
  palavras_chave: string;
  tipo: TipoTCC;
  idioma: IdiomaTCC;
  aluno: number;
  orientador: number;
  coorientador: number | null;
  presidente: number;
  primeiro_membro: number;
  segundo_membro: number;
  semestre_letivo_defesa: SemestreTCC | null;
  status: StatusTCC;
  arquivo: string | null;
  status_display: string;
  tipo_display: string;
  idioma_display: string;
}

export interface TCCPayload {
  titulo: string;
  resumo: string;
  palavras_chave: string;
  tipo: TipoTCC;
  idioma: IdiomaTCC;
  aluno: number;
  orientador: number;
  coorientador?: number | null;
  presidente: number;
  primeiro_membro: number;
  segundo_membro: number;
  semestre_letivo_defesa?: SemestreTCC | null;
  status?: StatusTCC;
  arquivo?: File | null;
}
