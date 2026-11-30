import { describe, expect, it } from 'vitest';
import { alunoSchema, montarPayloadAluno, valoresIniciaisAluno } from './alunoSchema';
import { cursoSchema } from './cursoSchema';
import { departamentoSchema, montarPayloadDepartamento } from './departamentoSchema';
import { montarPayloadProfessor, professorSchema } from './professorSchema';
import { montarPayloadUnidade, unidadeSchema } from './unidadeSchema';

function mensagens(resultado: {
  success: boolean;
  error?: { issues: { path: PropertyKey[]; message: string }[] };
}) {
  return Object.fromEntries(
    (resultado.error?.issues ?? []).map((issue) => [String(issue.path[0]), issue.message]),
  );
}

describe('unidadeSchema', () => {
  it('exige nome e sigla, ignorando espaços', () => {
    const resultado = unidadeSchema.safeParse({ nome: '   ', sigla: '' });
    expect(mensagens(resultado)).toEqual({
      nome: 'Informe o nome.',
      sigla: 'Informe a sigla.',
    });
  });

  it('limita a sigla a 10 caracteres', () => {
    const resultado = unidadeSchema.safeParse({ nome: 'Instituto', sigla: 'ABCDEFGHIJK' });
    expect(mensagens(resultado).sigla).toBe('Use no máximo 10 caracteres.');
  });

  it('remove espaços extras no payload', () => {
    expect(montarPayloadUnidade({ nome: ' Instituto ', sigla: ' ICET ' })).toEqual({
      nome: 'Instituto',
      sigla: 'ICET',
    });
  });
});

describe('cursoSchema', () => {
  it('limita o código a 50 caracteres', () => {
    const resultado = cursoSchema.safeParse({ nome: 'SI', sigla: 'SI', codigo: 'x'.repeat(51) });
    expect(mensagens(resultado).codigo).toBe('Use no máximo 50 caracteres.');
  });
});

describe('schemas com chave estrangeira', () => {
  it('exigem a seleção da entidade relacionada', () => {
    expect(
      mensagens(departamentoSchema.safeParse({ nome: 'D', sigla: 'D', unidade_academica: '' })),
    ).toEqual({
      unidade_academica: 'Selecione a unidade acadêmica.',
    });
    expect(mensagens(alunoSchema.safeParse({ nome: 'A', matricula: '1', curso: '' })).curso).toBe(
      'Selecione o curso.',
    );
    expect(mensagens(professorSchema.safeParse({ nome: 'P', departamento: '' })).departamento).toBe(
      'Selecione o departamento.',
    );
  });

  it('convertem o id selecionado para número no payload', () => {
    expect(montarPayloadDepartamento({ nome: 'D', sigla: 'D', unidade_academica: '3' })).toEqual({
      nome: 'D',
      sigla: 'D',
      unidade_academica: 3,
    });
    expect(montarPayloadAluno({ nome: 'A', matricula: '1', curso: '7' }).curso).toBe(7);
    expect(montarPayloadProfessor({ nome: 'P', departamento: '2' }).departamento).toBe(2);
  });

  it('preenchem valores iniciais a partir do registro existente', () => {
    expect(valoresIniciaisAluno({ id: 1, nome: 'A', matricula: '9', curso: 4 })).toEqual({
      nome: 'A',
      matricula: '9',
      curso: '4',
    });
    expect(valoresIniciaisAluno(null)).toEqual({ nome: '', matricula: '', curso: '' });
  });
});
