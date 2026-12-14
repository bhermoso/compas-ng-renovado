/**
 * Literalidad completa: el texto entero está en la fuente, en orden, y solo puede partirlo un salto de
 * página (pie, cabecera o recuadro lateral que el PDF intercala). Cada tramo tiene al menos 15
 * caracteres (o el resto del texto) y hay como mucho cuatro tramos (13/12/2026).
 */
export function literalChunks(source: string, text: string): number | null {
  let from = 0, i = 0, chunks = 0;
  while (i < text.length) {
    const rest = text.length - i;
    const min = Math.min(15, rest);
    if (source.indexOf(text.slice(i, i + min), from) < 0) return null;
    // Tramo más largo que sigue en la fuente a partir de «from»: búsqueda binaria sobre su longitud.
    let lo = min, hi = rest;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (source.indexOf(text.slice(i, i + mid), from) >= 0) lo = mid; else hi = mid - 1;
    }
    const at = source.indexOf(text.slice(i, i + lo), from);
    chunks += 1; i += lo; from = at + lo;
    if (chunks > 4) return null;
  }
  return chunks;
}
