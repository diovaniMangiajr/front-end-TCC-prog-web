import { z } from 'zod';

/** Texto obrigatório com limite de tamanho espelhando o `max_length` do model no backend. */
export function textoObrigatorio(rotulo: string, maximo: number) {
  return z
    .string()
    .trim()
    .min(1, `Informe ${rotulo}.`)
    .max(maximo, `Use no máximo ${maximo} caracteres.`);
}

/** Select de chave estrangeira: o Mantine trabalha com string; a conversão para número ocorre no payload. */
export function selecaoObrigatoria(mensagem: string) {
  return z.string().min(1, mensagem);
}
