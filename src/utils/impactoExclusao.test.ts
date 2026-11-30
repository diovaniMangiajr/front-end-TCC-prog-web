import { describe, expect, it } from 'vitest';
import { Aluno, Departamento, Professor, TCC } from '../types/entities';
import {
  calcularImpactoAluno,
  calcularImpactoCurso,
  calcularImpactoDepartamento,
  calcularImpactoProfessor,
  calcularImpactoUnidade,
  DadosImpacto,
  formatarAvisoCascata,
} from './impactoExclusao';

function tcc(id: number, campos: Partial<TCC>): TCC {
  return {
    id,
    titulo: `TCC ${id}`,
    resumo: '',
    palavras_chave: '',
    tipo: 'MONOGRAFIA',
    idioma: 'PT',
    aluno: 1,
    orientador: 99,
    coorientador: null,
    presidente: 99,
    primeiro_membro: 99,
    segundo_membro: 99,
    semestre_letivo_defesa: null,
    status: '0',
    arquivo: null,
    status_display: '',
    tipo_display: '',
    idioma_display: '',
    ...campos,
  };
}

const departamentos: Departamento[] = [
  { id: 10, nome: 'Computação', sigla: 'DCC', unidade_academica: 1 },
  { id: 11, nome: 'Estatística', sigla: 'DES', unidade_academica: 1 },
  { id: 12, nome: 'Letras', sigla: 'DEL', unidade_academica: 2 },
];

const professores: Professor[] = [
  { id: 100, nome: 'Ana', departamento: 10 },
  { id: 101, nome: 'Bruno', departamento: 11 },
  { id: 102, nome: 'Carla', departamento: 12 },
];

const alunos: Aluno[] = [
  { id: 1, nome: 'Davi', matricula: '1', curso: 5 },
  { id: 2, nome: 'Eva', matricula: '2', curso: 5 },
  { id: 3, nome: 'Fábio', matricula: '3', curso: 6 },
];

const tccs: TCC[] = [
  tcc(1, { aluno: 1, orientador: 100 }),
  tcc(2, { aluno: 2, orientador: 102, primeiro_membro: 101 }),
  tcc(3, { aluno: 3, orientador: 102, coorientador: 100 }),
  tcc(4, { aluno: 3, orientador: 102 }),
];

const dados: DadosImpacto = { departamentos, professores, alunos, tccs };

describe('calcularImpactoProfessor', () => {
  it('conta TCCs como orientador ou banca e separa os que só perdem o coorientador', () => {
    expect(calcularImpactoProfessor(100, dados)).toMatchObject({ tccs: 1, tccsSemCoorientador: 1 });
    expect(calcularImpactoProfessor(101, dados)).toMatchObject({ tccs: 1, tccsSemCoorientador: 0 });
  });
});

describe('calcularImpactoDepartamento', () => {
  it('inclui os professores do departamento e os TCCs deles', () => {
    expect(calcularImpactoDepartamento(12, dados)).toMatchObject({ professores: 1, tccs: 3 });
  });
});

describe('calcularImpactoUnidade', () => {
  it('propaga a cascata unidade -> departamentos -> professores -> TCCs', () => {
    expect(calcularImpactoUnidade(1, dados)).toEqual({
      departamentos: 2,
      professores: 2,
      alunos: 0,
      tccs: 2,
      tccsSemCoorientador: 1,
    });
  });
});

describe('calcularImpactoCurso e calcularImpactoAluno', () => {
  it('conta alunos do curso e seus TCCs', () => {
    expect(calcularImpactoCurso(5, dados)).toMatchObject({ alunos: 2, tccs: 2 });
    expect(calcularImpactoAluno(3, dados)).toMatchObject({ tccs: 2 });
  });
});

describe('formatarAvisoCascata', () => {
  const vazio = { departamentos: 0, professores: 0, alunos: 0, tccs: 0, tccsSemCoorientador: 0 };

  it('retorna undefined quando nada mais é afetado', () => {
    expect(formatarAvisoCascata(vazio)).toBeUndefined();
  });

  it('usa o singular para um único item', () => {
    expect(formatarAvisoCascata({ ...vazio, tccs: 1 })).toBe('Também será excluído: 1 TCC.');
  });

  it('lista vários itens com vírgulas e "e"', () => {
    expect(formatarAvisoCascata({ ...vazio, departamentos: 2, professores: 1, tccs: 5 })).toBe(
      'Também serão excluídos: 2 departamentos, 1 professor e 5 TCCs.',
    );
  });

  it('informa TCCs que ficarão sem coorientador', () => {
    expect(formatarAvisoCascata({ ...vazio, tccsSemCoorientador: 2 })).toBe(
      '2 TCCs ficarão sem coorientador.',
    );
  });
});
