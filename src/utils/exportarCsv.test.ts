import { describe, expect, it } from 'vitest';
import { escaparCelulaCsv, gerarConteudoCsv } from './exportarCsv';

describe('exportarCsv', () => {
  it('escapa corretamente células com ponto e vírgula, aspas e quebras de linha', () => {
    expect(escaparCelulaCsv('Texto simples')).toBe('Texto simples');
    expect(escaparCelulaCsv('A; B')).toBe('"A; B"');
    expect(escaparCelulaCsv('Título "especial"')).toBe('"Título ""especial"""');
    expect(escaparCelulaCsv('Linha 1\nLinha 2')).toBe('"Linha 1\nLinha 2"');
    expect(escaparCelulaCsv(null)).toBe('');
  });

  it('gera CSV com BOM UTF-8 e separador ponto e vírgula', () => {
    const csv = gerarConteudoCsv(
      ['Título', 'Semestre', 'Status'],
      [['Análise de Dados', '2026/1', 'Aprovado']],
    );

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toBe('\uFEFFTítulo;Semestre;Status\r\nAnálise de Dados;2026/1;Aprovado');
  });
});
