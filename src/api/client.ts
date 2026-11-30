import axios from 'axios';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://127.0.0.1:8000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
  },
});

export const queryKeys = {
  unidades: ['unidades'] as const,
  departamentos: ['departamentos'] as const,
  cursos: ['cursos'] as const,
  alunos: (search?: string) => (search ? (['alunos', search] as const) : (['alunos'] as const)),
  professores: (search?: string) =>
    search ? (['professores', search] as const) : (['professores'] as const),
  tccs: (search?: string) => (search ? (['tccs', search] as const) : (['tccs'] as const)),
  tcc: (id: number) => ['tccs', 'detail', id] as const,
  estatisticas: ['tccs', 'estatisticas'] as const,
  // Fora do prefixo ['tccs'] para não baixar o PDF de novo a cada alteração de TCC.
  arquivoTcc: (url: string) => ['arquivos', url] as const,
};
