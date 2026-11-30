import { z } from 'zod';
import { IdiomaTCC, SemestreTCC, TipoTCC } from '../types/choices';
import { TCC } from '../types/entities';
import { selecaoObrigatoria, textoObrigatorio } from './campos';

/** O backend não limita o upload; o front-end aceita apenas PDF de até 10 MB. */
export const TAMANHO_MAXIMO_PDF_MB = 10;
export const TAMANHO_MAXIMO_PDF_BYTES = TAMANHO_MAXIMO_PDF_MB * 1024 * 1024;
const LIMITE_PALAVRAS_CHAVE = 255;
const SEPARADOR_PALAVRAS_CHAVE = ', ';

const CAMPOS_BANCA = ['presidente', 'primeiro_membro', 'segundo_membro'] as const;

export const tccSchema = z
  .object({
    titulo: textoObrigatorio('o título', 255),
    resumo: z.string().trim().min(1, 'Informe o resumo.'),
    palavras_chave: z
      .array(z.string().trim().min(1))
      .min(1, 'Informe ao menos uma palavra-chave.')
      .refine(
        (tags) => tags.join(SEPARADOR_PALAVRAS_CHAVE).length <= LIMITE_PALAVRAS_CHAVE,
        `As palavras-chave somadas devem ter no máximo ${LIMITE_PALAVRAS_CHAVE} caracteres.`,
      ),
    tipo: selecaoObrigatoria('Selecione o tipo de trabalho.'),
    idioma: selecaoObrigatoria('Selecione o idioma.'),
    semestre_letivo_defesa: z.string(),
    aluno: selecaoObrigatoria('Selecione o aluno.'),
    orientador: selecaoObrigatoria('Selecione o orientador.'),
    coorientador: z.string(),
    presidente: selecaoObrigatoria('Selecione o presidente da banca.'),
    primeiro_membro: selecaoObrigatoria('Selecione o 1º membro da banca.'),
    segundo_membro: selecaoObrigatoria('Selecione o 2º membro da banca.'),
    arquivo: z
      .instanceof(File)
      .nullable()
      .refine((arquivo) => !arquivo || arquivo.type === 'application/pdf', 'Envie um arquivo PDF.')
      .refine(
        (arquivo) => !arquivo || arquivo.size <= TAMANHO_MAXIMO_PDF_BYTES,
        `O arquivo deve ter no máximo ${TAMANHO_MAXIMO_PDF_MB} MB.`,
      ),
  })
  // Regras de negócio que o backend não valida.
  .superRefine((valores, ctx) => {
    if (valores.coorientador && valores.coorientador === valores.orientador) {
      ctx.addIssue({
        code: 'custom',
        path: ['coorientador'],
        message: 'O coorientador deve ser diferente do orientador.',
      });
    }

    CAMPOS_BANCA.forEach((campo, indice) => {
      const valor = valores[campo];
      const repetido = CAMPOS_BANCA.slice(0, indice).some(
        (anterior) => valores[anterior] === valor,
      );
      if (valor && repetido) {
        ctx.addIssue({
          code: 'custom',
          path: [campo],
          message: 'Os membros da banca devem ser distintos entre si.',
        });
      }
    });
  });

export type TccFormValues = z.infer<typeof tccSchema>;

/** Converte "a, b ,c" (formato do backend) em ["a", "b", "c"]. */
export function separarPalavrasChave(texto: string): string[] {
  return texto
    .split(',')
    .map((parte) => parte.trim())
    .filter(Boolean);
}

export function valoresIniciaisTcc(tcc?: TCC | null): TccFormValues {
  const id = (valor: number | null | undefined) =>
    valor === null || valor === undefined ? '' : String(valor);

  return {
    titulo: tcc?.titulo ?? '',
    resumo: tcc?.resumo ?? '',
    palavras_chave: tcc ? separarPalavrasChave(tcc.palavras_chave) : [],
    tipo: tcc?.tipo ?? '',
    idioma: tcc?.idioma ?? '',
    semestre_letivo_defesa: tcc?.semestre_letivo_defesa ?? '',
    aluno: id(tcc?.aluno),
    orientador: id(tcc?.orientador),
    coorientador: id(tcc?.coorientador),
    presidente: id(tcc?.presidente),
    primeiro_membro: id(tcc?.primeiro_membro),
    segundo_membro: id(tcc?.segundo_membro),
    arquivo: null,
  };
}

/**
 * Monta o corpo multipart/form-data do TCC. O arquivo só é enviado quando um novo PDF é escolhido
 * (no PATCH, omitir mantém o atual). String vazia em FK relacional vira null no DRF; o semestre
 * vazio só é enviado ao limpar um valor existente, para não gravar "" em TCCs sem semestre.
 */
export function montarFormDataTcc(valores: TccFormValues, original?: TCC | null): FormData {
  const formData = new FormData();

  formData.append('titulo', valores.titulo.trim());
  formData.append('resumo', valores.resumo.trim());
  formData.append('palavras_chave', valores.palavras_chave.join(SEPARADOR_PALAVRAS_CHAVE));
  formData.append('tipo', valores.tipo as TipoTCC);
  formData.append('idioma', valores.idioma as IdiomaTCC);
  formData.append('aluno', valores.aluno);
  formData.append('orientador', valores.orientador);
  formData.append('coorientador', valores.coorientador);
  formData.append('presidente', valores.presidente);
  formData.append('primeiro_membro', valores.primeiro_membro);
  formData.append('segundo_membro', valores.segundo_membro);

  if (valores.semestre_letivo_defesa) {
    formData.append('semestre_letivo_defesa', valores.semestre_letivo_defesa as SemestreTCC);
  } else if (original?.semestre_letivo_defesa) {
    formData.append('semestre_letivo_defesa', '');
  }

  if (valores.arquivo) {
    formData.append('arquivo', valores.arquivo);
  }

  return formData;
}
