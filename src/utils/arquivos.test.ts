import { describe, expect, it } from 'vitest';
import { nomeArquivoDaUrl } from './arquivos';

describe('nomeArquivoDaUrl', () => {
  it('extrai e decodifica o nome do arquivo da URL', () => {
    expect(nomeArquivoDaUrl('http://127.0.0.1:8000/media/tccs/meu%20tcc.pdf')).toBe('meu tcc.pdf');
  });

  it('usa o nome padrão quando a URL não tem arquivo', () => {
    expect(nomeArquivoDaUrl('http://127.0.0.1:8000/media/', 'tcc-1.pdf')).toBe('tcc-1.pdf');
  });
});
