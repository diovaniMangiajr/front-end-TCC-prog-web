import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Mantém busca e filtros de uma listagem na query string (mesmo padrão de `useTccFilters`).
 * `chaves` deve ser uma constante declarada fora do componente.
 */
export function useParametrosUrl<K extends string>(chaves: readonly K[]) {
  const [searchParams, setSearchParams] = useSearchParams();

  const valores = useMemo(
    () =>
      Object.fromEntries(chaves.map((chave) => [chave, searchParams.get(chave) ?? ''])) as Record<
        K,
        string
      >,
    [chaves, searchParams],
  );

  const definir = useCallback(
    (chave: K, valor: string | null) => {
      setSearchParams(
        (anterior) => {
          const proximo = new URLSearchParams(anterior);
          const normalizado = valor?.trim() ?? '';
          if (normalizado) {
            proximo.set(chave, normalizado);
          } else {
            proximo.delete(chave);
          }
          return proximo;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const limpar = useCallback(() => {
    setSearchParams(
      (anterior) => {
        const proximo = new URLSearchParams(anterior);
        for (const chave of chaves) {
          proximo.delete(chave);
        }
        return proximo;
      },
      { replace: true },
    );
  }, [chaves, setSearchParams]);

  const possuiFiltro = chaves.some((chave) => valores[chave] !== '');

  return { valores, definir, limpar, possuiFiltro };
}
