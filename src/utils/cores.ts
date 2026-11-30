/**
 * Converte uma cor hexadecimal (#RRGGBB) em string rgba() com a opacidade informada.
 */
export function hexToRgba(hex: string, alpha: number): string {
  const limpo = hex.replace('#', '');
  const r = parseInt(limpo.slice(0, 2), 16);
  const g = parseInt(limpo.slice(2, 4), 16);
  const b = parseInt(limpo.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
