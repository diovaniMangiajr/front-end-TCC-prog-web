import { useCallback, useMemo, useSyncExternalStore } from 'react';
import {
  CHAVE_HISTORICO,
  EVENTO_HISTORICO,
  lerHistoricoStatus,
  RegistroStatus,
} from '../utils/historicoStatus';

function inscrever(aoAlterar: () => void) {
  // O evento 'storage' cobre alterações feitas em outras abas.
  const aoAlterarStorage = (event: StorageEvent) => {
    if (event.key === CHAVE_HISTORICO) aoAlterar();
  };
  window.addEventListener(EVENTO_HISTORICO, aoAlterar);
  window.addEventListener('storage', aoAlterarStorage);
  return () => {
    window.removeEventListener(EVENTO_HISTORICO, aoAlterar);
    window.removeEventListener('storage', aoAlterarStorage);
  };
}

/**
 * Histórico local (localStorage) de alterações de status de um TCC, atualizado em tempo real.
 */
export function useHistoricoStatus(tccId: number): RegistroStatus[] {
  // O snapshot precisa ser estável entre leituras: comparamos a string serializada.
  const lerSnapshot = useCallback(() => JSON.stringify(lerHistoricoStatus(tccId)), [tccId]);
  const snapshot = useSyncExternalStore(inscrever, lerSnapshot, () => '[]');
  return useMemo(() => JSON.parse(snapshot) as RegistroStatus[], [snapshot]);
}
