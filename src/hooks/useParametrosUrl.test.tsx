import { ReactNode } from 'react';
import { act, renderHook } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { useParametrosUrl } from './useParametrosUrl';

const CHAVES = ['search', 'curso'] as const;

function renderizar(urlInicial: string) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[urlInicial]}>{children}</MemoryRouter>
  );
  return renderHook(() => ({ parametros: useParametrosUrl(CHAVES), location: useLocation() }), {
    wrapper,
  });
}

describe('useParametrosUrl', () => {
  it('lê os valores da query string e usa vazio para os ausentes', () => {
    const { result } = renderizar('/alunos?search=maria&outro=1');
    expect(result.current.parametros.valores).toEqual({ search: 'maria', curso: '' });
    expect(result.current.parametros.possuiFiltro).toBe(true);
  });

  it('define e remove parâmetros preservando os que não são filtros', () => {
    const { result } = renderizar('/alunos?outro=1');

    act(() => result.current.parametros.definir('curso', ' 7 '));
    expect(result.current.location.search).toBe('?outro=1&curso=7');

    act(() => result.current.parametros.definir('curso', null));
    expect(result.current.location.search).toBe('?outro=1');
  });

  it('limpa apenas as chaves de filtro', () => {
    const { result } = renderizar('/alunos?search=ana&curso=3&outro=1');
    act(() => result.current.parametros.limpar());
    expect(result.current.location.search).toBe('?outro=1');
    expect(result.current.parametros.possuiFiltro).toBe(false);
  });
});
