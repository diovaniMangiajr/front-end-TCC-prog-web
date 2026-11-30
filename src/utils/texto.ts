/**
 * Normaliza texto para comparação: minúsculas e sem acentos ("Computação" -> "computacao").
 */
export function normalizarTexto(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

/**
 * Filtra itens cujo valor de algum dos campos contém o termo (ignorando acentos e caixa).
 * Usado nos recursos em que o backend não oferece `?search=`.
 */
export function filtrarPorTexto<T>(
  itens: T[],
  termo: string,
  campos: ((item: T) => string | null | undefined)[],
): T[] {
  const termoNormalizado = normalizarTexto(termo);
  if (!termoNormalizado) return itens;

  return itens.filter((item) =>
    campos.some((campo) => normalizarTexto(campo(item) ?? '').includes(termoNormalizado)),
  );
}

/** Retorna "1 curso" / "3 cursos" conforme a quantidade. */
export function pluralizar(quantidade: number, singular: string, plural: string): string {
  return `${quantidade} ${quantidade === 1 ? singular : plural}`;
}
