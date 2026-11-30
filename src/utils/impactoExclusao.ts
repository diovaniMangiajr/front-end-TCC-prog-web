import { Aluno, Departamento, Professor, TCC } from '../types/entities';
import { pluralizar } from './texto';

export interface DadosImpacto {
  departamentos: Departamento[];
  professores: Professor[];
  alunos: Aluno[];
  tccs: TCC[];
}

export interface ImpactoExclusao {
  departamentos: number;
  professores: number;
  alunos: number;
  tccs: number;
  /** TCCs que permanecem, mas perdem o coorientador (FK com SET_NULL). */
  tccsSemCoorientador: number;
}

const IMPACTO_VAZIO: ImpactoExclusao = {
  departamentos: 0,
  professores: 0,
  alunos: 0,
  tccs: 0,
  tccsSemCoorientador: 0,
};

// No backend, orientador e banca usam CASCADE; apenas o coorientador usa SET_NULL.
function tccsExcluidosPorProfessores(professorIds: Set<number>, tccs: TCC[]): TCC[] {
  return tccs.filter(
    (tcc) =>
      professorIds.has(tcc.orientador) ||
      professorIds.has(tcc.presidente) ||
      professorIds.has(tcc.primeiro_membro) ||
      professorIds.has(tcc.segundo_membro),
  );
}

function impactoDeProfessores(professorIds: Set<number>, tccs: TCC[]) {
  const excluidos = tccsExcluidosPorProfessores(professorIds, tccs);
  const idsExcluidos = new Set(excluidos.map((tcc) => tcc.id));
  const semCoorientador = tccs.filter(
    (tcc) =>
      tcc.coorientador !== null && professorIds.has(tcc.coorientador) && !idsExcluidos.has(tcc.id),
  ).length;
  return { tccs: excluidos.length, tccsSemCoorientador: semCoorientador };
}

export function calcularImpactoProfessor(
  professorId: number,
  dados: DadosImpacto,
): ImpactoExclusao {
  return { ...IMPACTO_VAZIO, ...impactoDeProfessores(new Set([professorId]), dados.tccs) };
}

export function calcularImpactoDepartamento(
  departamentoId: number,
  dados: DadosImpacto,
): ImpactoExclusao {
  const professorIds = new Set(
    dados.professores.filter((p) => p.departamento === departamentoId).map((p) => p.id),
  );
  return {
    ...IMPACTO_VAZIO,
    professores: professorIds.size,
    ...impactoDeProfessores(professorIds, dados.tccs),
  };
}

export function calcularImpactoUnidade(unidadeId: number, dados: DadosImpacto): ImpactoExclusao {
  const departamentoIds = new Set(
    dados.departamentos.filter((d) => d.unidade_academica === unidadeId).map((d) => d.id),
  );
  const professorIds = new Set(
    dados.professores.filter((p) => departamentoIds.has(p.departamento)).map((p) => p.id),
  );
  return {
    ...IMPACTO_VAZIO,
    departamentos: departamentoIds.size,
    professores: professorIds.size,
    ...impactoDeProfessores(professorIds, dados.tccs),
  };
}

export function calcularImpactoAluno(alunoId: number, dados: DadosImpacto): ImpactoExclusao {
  return {
    ...IMPACTO_VAZIO,
    tccs: dados.tccs.filter((tcc) => tcc.aluno === alunoId).length,
  };
}

export function calcularImpactoCurso(cursoId: number, dados: DadosImpacto): ImpactoExclusao {
  const alunoIds = new Set(dados.alunos.filter((a) => a.curso === cursoId).map((a) => a.id));
  return {
    ...IMPACTO_VAZIO,
    alunos: alunoIds.size,
    tccs: dados.tccs.filter((tcc) => alunoIds.has(tcc.aluno)).length,
  };
}

function juntarLista(partes: string[]): string {
  if (partes.length <= 1) return partes.join('');
  return `${partes.slice(0, -1).join(', ')} e ${partes[partes.length - 1]}`;
}

/**
 * Monta o texto do aviso de exclusão em cascata, ou `undefined` quando nada mais é afetado.
 */
export function formatarAvisoCascata(impacto: ImpactoExclusao): string | undefined {
  const partes: string[] = [];
  if (impacto.departamentos > 0) {
    partes.push(pluralizar(impacto.departamentos, 'departamento', 'departamentos'));
  }
  if (impacto.professores > 0) {
    partes.push(pluralizar(impacto.professores, 'professor', 'professores'));
  }
  if (impacto.alunos > 0) {
    partes.push(pluralizar(impacto.alunos, 'aluno', 'alunos'));
  }
  if (impacto.tccs > 0) {
    partes.push(pluralizar(impacto.tccs, 'TCC', 'TCCs'));
  }

  const frases: string[] = [];
  if (partes.length > 0) {
    const umUnicoItem = partes.length === 1 && partes[0].startsWith('1 ');
    const verbo = umUnicoItem ? 'será excluído' : 'serão excluídos';
    frases.push(`Também ${verbo}: ${juntarLista(partes)}.`);
  }
  if (impacto.tccsSemCoorientador > 0) {
    frases.push(
      `${pluralizar(impacto.tccsSemCoorientador, 'TCC ficará', 'TCCs ficarão')} sem coorientador.`,
    );
  }

  return frases.length > 0 ? frases.join(' ') : undefined;
}
