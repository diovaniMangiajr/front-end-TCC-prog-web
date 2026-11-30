/** Extrai o nome do arquivo do final da URL ("/media/tccs/meu%20tcc.pdf" -> "meu tcc.pdf"). */
export function nomeArquivoDaUrl(url: string, padrao = 'arquivo.pdf'): string {
  try {
    const caminho = new URL(url, window.location.origin).pathname;
    const nome = decodeURIComponent(caminho.split('/').pop() ?? '');
    return nome || padrao;
  } catch {
    return padrao;
  }
}

/** Dispara o download de um Blob no navegador com o nome informado. */
export function salvarBlob(blob: Blob, nomeArquivo: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', nomeArquivo);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
