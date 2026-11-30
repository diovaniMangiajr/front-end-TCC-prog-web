import { STATUS_LABELS, StatusTCC } from '../types/choices';

export type OrigemAlteracao = 'individual' | 'massa';

export interface RegistroStatus {
  de: StatusTCC;
  para: StatusTCC;
  /** Data/hora ISO 8601 da alteração. */
  em: string;
  origem: OrigemAlteracao;
}

type HistoricoPorTcc = Record<string, RegistroStatus[]>;

export const CHAVE_HISTORICO = 'gestao-tccs:historico-status';
export const EVENTO_HISTORICO = 'gestao-tccs:historico-status-alterado';
/** Limite por TCC para o localStorage não crescer indefinidamente. */
export const LIMITE_REGISTROS_POR_TCC = 50;

function ehStatus(valor: unknown): valor is StatusTCC {
  return typeof valor === 'string' && valor in STATUS_LABELS;
}

function ehRegistroValido(valor: unknown): valor is RegistroStatus {
  if (!valor || typeof valor !== 'object') return false;
  const registro = valor as Record<string, unknown>;
  return (
    ehStatus(registro.de) &&
    ehStatus(registro.para) &&
    typeof registro.em === 'string' &&
    (registro.origem === 'individual' || registro.origem === 'massa')
  );
}

// Dados corrompidos ou de versões antigas são descartados em vez de quebrar a tela.
function lerTudo(): HistoricoPorTcc {
  try {
    const bruto = window.localStorage.getItem(CHAVE_HISTORICO);
    const dados: unknown = bruto ? JSON.parse(bruto) : {};
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) return {};

    const resultado: HistoricoPorTcc = {};
    for (const [id, registros] of Object.entries(dados)) {
      if (Array.isArray(registros)) {
        resultado[id] = registros.filter(ehRegistroValido);
      }
    }
    return resultado;
  } catch {
    return {};
  }
}

function salvarTudo(historico: HistoricoPorTcc): void {
  try {
    window.localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(historico));
  } catch {
    // localStorage cheio ou indisponível (ex.: modo privado): o histórico é opcional.
    return;
  }
  window.dispatchEvent(new Event(EVENTO_HISTORICO));
}

/** Registros do TCC, do mais recente para o mais antigo. */
export function lerHistoricoStatus(tccId: number): RegistroStatus[] {
  return [...(lerTudo()[String(tccId)] ?? [])].reverse();
}

export function registrarAlteracaoStatus(
  tccId: number,
  de: StatusTCC,
  para: StatusTCC,
  origem: OrigemAlteracao = 'individual',
  em: Date = new Date(),
): void {
  if (de === para) return;
  const historico = lerTudo();
  const chave = String(tccId);
  const registros = [...(historico[chave] ?? []), { de, para, em: em.toISOString(), origem }];
  historico[chave] = registros.slice(-LIMITE_REGISTROS_POR_TCC);
  salvarTudo(historico);
}

/** Remove o histórico de TCCs excluídos. */
export function removerHistoricoStatus(tccIds: number[]): void {
  const historico = lerTudo();
  let alterou = false;
  for (const id of tccIds) {
    if (String(id) in historico) {
      delete historico[String(id)];
      alterou = true;
    }
  }
  if (alterou) salvarTudo(historico);
}
