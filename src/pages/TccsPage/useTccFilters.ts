import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface TccFilters {
  search: string;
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

export type TccFilterKey = keyof TccFilters;

const FILTER_KEYS: TccFilterKey[] = [
  'search',
  'status',
  'tipo',
  'idioma',
  'semestre',
  'curso',
  'orientador',
  'coorientador',
  'departamento',
  'unidade',
];

/**
 * Sincroniza busca e filtros de TCCs com os parâmetros da URL (query string),
 * usando replace: true para não poluir o histórico do navegador a cada ajuste.
 */
export function useTccFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo<TccFilters>(
    () => ({
      search: searchParams.get('search') ?? '',
      status: searchParams.get('status') ?? '',
      tipo: searchParams.get('tipo') ?? '',
      idioma: searchParams.get('idioma') ?? '',
      semestre: searchParams.get('semestre') ?? '',
      curso: searchParams.get('curso') ?? '',
      orientador: searchParams.get('orientador') ?? '',
      coorientador: searchParams.get('coorientador') ?? '',
      departamento: searchParams.get('departamento') ?? '',
      unidade: searchParams.get('unidade') ?? '',
    }),
    [searchParams],
  );

  const setFilter = useCallback(
    (key: TccFilterKey, value: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const normalized = value?.trim() ?? '';
          if (normalized) {
            next.set(key, normalized);
          } else {
            next.delete(key);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const clearFilters = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const key of FILTER_KEYS) {
          next.delete(key);
        }
        return next;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  const activeFilterCount = useMemo(
    () =>
      FILTER_KEYS.filter((key) => key !== 'search' && Boolean(filters[key])).length,
    [filters],
  );

  const hasAnyFilter = Boolean(filters.search) || activeFilterCount > 0;

  return {
    filters,
    setFilter,
    clearFilters,
    activeFilterCount,
    hasAnyFilter,
  };
}
