import axios from 'axios';

export interface ParsedDrfError {
  message: string;
  fieldErrors: Record<string, string>;
  status?: number;
}

const DEFAULT_ERROR_MESSAGE = 'Ocorreu um erro inesperado ao processar a solicitação.';

function normalizeValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    return value
      .map((item) => normalizeValue(item))
      .filter(Boolean)
      .join(' ');
  }
  if (value && typeof value === 'object') {
    return Object.values(value)
      .map((item) => normalizeValue(item))
      .filter(Boolean)
      .join(' ');
  }
  return '';
}

/**
 * Normaliza respostas de erro do Django REST Framework (detail, non_field_errors ou
 * dicionário de erros por campo) em uma mensagem amigável + mapa fieldErrors.
 */
export function parseDrfError(error: unknown): ParsedDrfError {
  if (!axios.isAxiosError(error)) {
    if (error instanceof Error && error.message) {
      return { message: error.message, fieldErrors: {} };
    }
    return { message: DEFAULT_ERROR_MESSAGE, fieldErrors: {} };
  }

  const status = error.response?.status;
  const data = error.response?.data;

  if (!error.response) {
    return {
      message: 'Não foi possível conectar ao servidor. Verifique se o backend está em execução.',
      fieldErrors: {},
    };
  }

  if (status && status >= 500) {
    return {
      status,
      message: 'Erro interno no servidor. Tente novamente em instantes.',
      fieldErrors: {},
    };
  }

  if (typeof data === 'string' && data.trim()) {
    return { status, message: data.trim(), fieldErrors: {} };
  }

  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const record = data as Record<string, unknown>;
    const fieldErrors: Record<string, string> = {};
    const generalMessages: string[] = [];

    for (const [key, rawVal] of Object.entries(record)) {
      const msg = normalizeValue(rawVal);
      if (!msg) continue;

      if (key === 'detail' || key === 'non_field_errors' || key === 'error') {
        generalMessages.push(msg);
      } else {
        fieldErrors[key] = msg;
      }
    }

    if (generalMessages.length > 0) {
      return {
        status,
        message: generalMessages.join(' '),
        fieldErrors,
      };
    }

    const firstFieldEntry = Object.entries(fieldErrors)[0];
    if (firstFieldEntry) {
      const [field, msg] = firstFieldEntry;
      return {
        status,
        message: `${field}: ${msg}`,
        fieldErrors,
      };
    }
  }

  if (status === 404) {
    return { status, message: 'Registro não encontrado.', fieldErrors: {} };
  }

  return { status, message: DEFAULT_ERROR_MESSAGE, fieldErrors: {} };
}

export function getErrorMessage(error: unknown, fallback = DEFAULT_ERROR_MESSAGE): string {
  const parsed = parseDrfError(error);
  return parsed.message || fallback;
}
