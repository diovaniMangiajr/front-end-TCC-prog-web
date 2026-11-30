import { describe, expect, it } from 'vitest';
import { TCC } from '../types/entities';
import {
  montarFormDataTcc,
  separarPalavrasChave,
  TAMANHO_MAXIMO_PDF_BYTES,
  tccSchema,
  TccFormValues,
  valoresIniciaisTcc,
} from './tccSchema';

const validos: TccFormValues = {
  titulo: 'Plataforma de ensino',
  resumo: 'Resumo do trabalho.',
  palavras_chave: ['educação', 'software'],
  tipo: 'MONOGRAFIA',
  idioma: 'PT',
  semestre_letivo_defesa: '2025/2',
  aluno: '1',
  orientador: '10',
  coorientador: '',
  presidente: '10',
  primeiro_membro: '11',
  segundo_membro: '12',
  arquivo: null,
};

function errosPorCampo(valores: Partial<TccFormValues>) {
  const resultado = tccSchema.safeParse({ ...validos, ...valores });
  return Object.fromEntries(
    (resultado.error?.issues ?? []).map((issue) => [String(issue.path[0]), issue.message]),
  );
}

function pdf(tamanho: number, tipo = 'application/pdf') {
  const arquivo = new File(['%PDF'], 'tcc.pdf', { type: tipo });
  Object.defineProperty(arquivo, 'size', { value: tamanho });
  return arquivo;
}

describe('tccSchema', () => {
  it('aceita um TCC válido, com orientador presidindo a banca', () => {
    expect(tccSchema.safeParse(validos).success).toBe(true);
  });

  it('exige os campos obrigatórios', () => {
    const erros = errosPorCampo({
      titulo: ' ',
      resumo: '',
      palavras_chave: [],
      tipo: '',
      idioma: '',
      aluno: '',
      orientador: '',
      presidente: '',
      primeiro_membro: '',
      segundo_membro: '',
    });
    expect(Object.keys(erros).sort()).toEqual(
      [
        'aluno',
        'idioma',
        'orientador',
        'palavras_chave',
        'presidente',
        'primeiro_membro',
        'resumo',
        'segundo_membro',
        'tipo',
        'titulo',
      ].sort(),
    );
  });

  it('não permite coorientador igual ao orientador', () => {
    expect(errosPorCampo({ coorientador: '10' }).coorientador).toBe(
      'O coorientador deve ser diferente do orientador.',
    );
  });

  it('exige membros da banca distintos entre si', () => {
    const erros = errosPorCampo({ primeiro_membro: '10', segundo_membro: '10' });
    expect(erros.primeiro_membro).toBe('Os membros da banca devem ser distintos entre si.');
    expect(erros.segundo_membro).toBe('Os membros da banca devem ser distintos entre si.');
    expect(erros.presidente).toBeUndefined();
  });

  it('limita o total das palavras-chave a 255 caracteres', () => {
    expect(
      errosPorCampo({ palavras_chave: ['a'.repeat(200), 'b'.repeat(60)] }).palavras_chave,
    ).toBe('As palavras-chave somadas devem ter no máximo 255 caracteres.');
  });

  it('aceita apenas PDF de até 10 MB', () => {
    expect(errosPorCampo({ arquivo: pdf(1024) }).arquivo).toBeUndefined();
    expect(errosPorCampo({ arquivo: pdf(1024, 'image/png') }).arquivo).toBe(
      'Envie um arquivo PDF.',
    );
    expect(errosPorCampo({ arquivo: pdf(TAMANHO_MAXIMO_PDF_BYTES + 1) }).arquivo).toBe(
      'O arquivo deve ter no máximo 10 MB.',
    );
  });
});

describe('separarPalavrasChave', () => {
  it('separa por vírgula e descarta itens vazios', () => {
    expect(separarPalavrasChave('ensino, dados ,, tecnologia')).toEqual([
      'ensino',
      'dados',
      'tecnologia',
    ]);
  });
});

describe('montarFormDataTcc', () => {
  it('monta os campos no formato esperado pelo backend', () => {
    const formData = montarFormDataTcc(validos);
    expect(formData.get('palavras_chave')).toBe('educação, software');
    expect(formData.get('orientador')).toBe('10');
    expect(formData.get('coorientador')).toBe('');
    expect(formData.get('semestre_letivo_defesa')).toBe('2025/2');
    expect(formData.has('arquivo')).toBe(false);
    expect(formData.has('status')).toBe(false);
  });

  it('inclui o PDF apenas quando um arquivo novo foi escolhido', () => {
    const arquivo = pdf(2048);
    expect(montarFormDataTcc({ ...validos, arquivo }).get('arquivo')).toBeInstanceOf(File);
  });

  it('só envia semestre vazio quando limpa um valor existente', () => {
    const semSemestre = { ...validos, semestre_letivo_defesa: '' };
    expect(montarFormDataTcc(semSemestre).has('semestre_letivo_defesa')).toBe(false);

    const original = { semestre_letivo_defesa: '2024/1' } as TCC;
    expect(montarFormDataTcc(semSemestre, original).get('semestre_letivo_defesa')).toBe('');
  });

  it('faz o caminho inverso a partir de um TCC existente', () => {
    const tcc = {
      ...validos,
      id: 1,
      palavras_chave: 'educação, software',
      aluno: 1,
      orientador: 10,
      coorientador: null,
      presidente: 10,
      primeiro_membro: 11,
      segundo_membro: 12,
      tipo: 'MONOGRAFIA',
      idioma: 'PT',
      semestre_letivo_defesa: '2025/2',
    } as unknown as TCC;
    expect(valoresIniciaisTcc(tcc)).toEqual(validos);
  });
});
