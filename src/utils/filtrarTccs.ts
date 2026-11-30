import { TCC } from '../types/entities';
import { departamentoDoProfessor, MapasEntidades } from './relacionamentos';

/** Filtros aplicados no cliente (a busca textual roda no servidor via ?search=). */
export interface FiltrosClienteTcc {
  status: string;
  tipo: string;
  idioma: string;
  semestre: string;
  curso: string;
  orientador: string;
  coorientador: string;
  departamento: string;
  unidade: string;
}

/**
 * Aplica os filtros da listagem. Curso vem do aluno; departamento e unidade vêm do orientador.
 * Valores vazios significam "sem filtro"; os IDs chegam como string por virem da URL.
 */
export function filtrarTccs(
  tccs: TCC[],
  filtros: FiltrosClienteTcc,
  mapas: Pick<MapasEntidades, 'alunosById' | 'professoresById' | 'departamentosById'>,
): TCC[] {
  return tccs.filter((tcc) => {
    if (filtros.status && tcc.status !== filtros.status) return false;
    if (filtros.tipo && tcc.tipo !== filtros.tipo) return false;
    if (filtros.idioma && tcc.idioma !== filtros.idioma) return false;
    if (filtros.semestre && tcc.semestre_letivo_defesa !== filtros.semestre) return false;
    if (filtros.orientador && String(tcc.orientador) !== filtros.orientador) return false;
    if (filtros.coorientador && String(tcc.coorientador ?? '') !== filtros.coorientador) {
      return false;
    }

    if (filtros.curso) {
      const aluno = mapas.alunosById.get(tcc.aluno);
      if (!aluno || String(aluno.curso) !== filtros.curso) return false;
    }

    if (filtros.departamento) {
      const professor = mapas.professoresById.get(tcc.orientador);
      if (!professor || String(professor.departamento) !== filtros.departamento) return false;
    }

    if (filtros.unidade) {
      const departamento = departamentoDoProfessor(tcc.orientador, mapas);
      if (!departamento || String(departamento.unidade_academica) !== filtros.unidade) {
        return false;
      }
    }

    return true;
  });
}
