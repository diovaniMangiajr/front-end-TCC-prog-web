import { TCC } from '../types/entities';

export type PapelBanca = 'presidente' | 'primeiro_membro' | 'segundo_membro';

export const PAPEL_BANCA_LABELS: Record<PapelBanca, string> = {
  presidente: 'Presidente',
  primeiro_membro: '1º membro',
  segundo_membro: '2º membro',
};

const PAPEIS_BANCA: PapelBanca[] = ['presidente', 'primeiro_membro', 'segundo_membro'];

export interface ParticipacaoBanca {
  tcc: TCC;
  /** Um professor pode ocupar mais de um papel no mesmo TCC (ocorre nos dados de exemplo). */
  papeis: PapelBanca[];
}

export interface ParticipacoesProfessor {
  orientados: TCC[];
  coorientados: TCC[];
  bancas: ParticipacaoBanca[];
}

/** Separa os TCCs em que o professor é orientador, coorientador ou membro da banca. */
export function participacoesDoProfessor(professorId: number, tccs: TCC[]): ParticipacoesProfessor {
  const orientados: TCC[] = [];
  const coorientados: TCC[] = [];
  const bancas: ParticipacaoBanca[] = [];

  for (const tcc of tccs) {
    if (tcc.orientador === professorId) orientados.push(tcc);
    if (tcc.coorientador === professorId) coorientados.push(tcc);

    const papeis = PAPEIS_BANCA.filter((papel) => tcc[papel] === professorId);
    if (papeis.length > 0) bancas.push({ tcc, papeis });
  }

  return { orientados, coorientados, bancas };
}
