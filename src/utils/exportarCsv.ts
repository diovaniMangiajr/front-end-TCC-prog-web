const SEPARADOR_CSV = ';';

/**
 * Escapa uma célula CSV segundo a RFC 4180 (usando ';' para compatibilidade com Excel em pt-BR).
 */
export function escaparCelulaCsv(valor: string | number | null | undefined): string {
  const texto = valor === null || valor === undefined ? '' : String(valor);
  const precisaAspas =
    texto.includes(SEPARADOR_CSV) ||
    texto.includes('"') ||
    texto.includes('\n') ||
    texto.includes('\r');

  if (!precisaAspas) return texto;
  return `"${texto.replace(/"/g, '""')}"`;
}

/**
 * Gera o conteúdo CSV completo com BOM UTF-8 para preservar acentuação ao abrir no Excel.
 */
export function gerarConteudoCsv(
  cabecalhos: string[],
  linhas: (string | number | null | undefined)[][],
): string {
  const linhaCabecalho = cabecalhos.map(escaparCelulaCsv).join(SEPARADOR_CSV);
  const linhasDados = linhas.map((linha) => linha.map(escaparCelulaCsv).join(SEPARADOR_CSV));
  return `\uFEFF${[linhaCabecalho, ...linhasDados].join('\r\n')}`;
}

/**
 * Dispara o download de um arquivo .csv no navegador a partir de cabeçalhos e linhas.
 */
export function baixarCsv(
  nomeArquivo: string,
  cabecalhos: string[],
  linhas: (string | number | null | undefined)[][],
): void {
  const conteudo = gerarConteudoCsv(cabecalhos, linhas);
  const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', nomeArquivo.endsWith('.csv') ? nomeArquivo : `${nomeArquivo}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
