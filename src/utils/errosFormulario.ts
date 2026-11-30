import { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { notifyError } from './notify';

/**
 * Notifica o erro da API e aplica nos campos do formulário as mensagens de validação do DRF
 * (ex.: sigla ou matrícula duplicada), para que apareçam sob o input correspondente.
 */
export function tratarErroFormulario<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  campos: readonly Path<T>[],
  titulo = 'Erro ao salvar',
): void {
  const { fieldErrors } = notifyError(error, titulo);
  for (const campo of campos) {
    const mensagem = fieldErrors[campo];
    if (mensagem) {
      setError(campo, { type: 'server', message: mensagem });
    }
  }
}
