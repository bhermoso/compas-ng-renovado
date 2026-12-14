/**
 * Tema editorial común de los documentos de COMPÁS (Word y PDF), 14/12/2026.
 *
 * Traduce a papel la identidad de la interfaz (VISUAL-CONTRACT): tipografía sans neutra (Inter),
 * azul institucional como único acento de texto, gradiente de seis colores solo como franja de
 * identidad en la portada y en el pie, tablas con filetes finos y sin colores saturados.
 * Lo comparten editorialPdf y editorialDocx para que los dos formatos sean el mismo documento.
 */

export const EDITORIAL_COLORS = {
  azul: "0074C8",
  azulProfundo: "1E3A5F",
  texto: "1E293B",
  secundario: "526070",
  terciario: "64748B",
  borde: "E2E8F0",
  bordeFuerte: "CBD5E1",
  fondo: "F8FAFC",
  fondoCabecera: "F1F5F9",
  blanco: "FFFFFF",
} as const;

/** Gradiente COMPÁS en seis pasos: franja de identidad (portada y pie), nunca fondo ni texto. */
export const EDITORIAL_BAND = ["0074C8", "00ACD9", "94D40B", "FFB61B", "FF6600", "DC143C"] as const;

/** Tamaños en puntos. Cuerpo de lectura a 10 pt con interlineado amplio. */
export const EDITORIAL_SIZES = {
  cuerpo: 10,
  nota: 8,
  tabla: 8.5,
  h1: 16,
  h2: 12,
  titulo: 26,
  subtitulo: 13,
  epigrafe: 7.5,
} as const;

export const EDITORIAL_LINE = 1.5;

export const EDITORIAL_FOOTER_ORGANIZATION = "Estrategia de Promoción de una Vida Saludable en Andalucía · Red de Acción Local en Salud";

/** Un párrafo que empieza por «• » o «- » se maqueta como elemento de lista. */
export function bulletText(paragraph: string): string | undefined {
  const m = /^\s*(?:•|-|–)\s+(.*)$/s.exec(paragraph);
  return m ? m[1] : undefined;
}

/** «Etiqueta: valor» de la portada; sin dos puntos al principio, es texto corrido. */
export function metaPair(line: string): { label: string; value: string } | undefined {
  const m = /^([^:]{2,40}):\s+(.+)$/s.exec(line);
  return m ? { label: m[1].trim(), value: m[2].trim() } : undefined;
}

export function rgb(hex: string): [number, number, number] {
  return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
}

/** Fechas ISO del modelo (2026-12-14 o 2026-12-14T09:00:00Z) en formato de lectura: 14/12/2026. */
export function presentText(text: string): string {
  return text.replace(/\b(\d{4})-(\d{2})-(\d{2})(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?Z?)?\b/g, (_m, y, mo, d) => `${d}/${mo}/${y}`);
}

/** Número que el título ya trae («1. Identidad», «IV. Plan»): se respeta y no se añade otro. */
export function ownNumber(title: string): { number: string; text: string } | undefined {
  const m = /^((?:\d+(?:\.\d+)*)|(?:[IVXLC]+))[.)]\s+(.*)$/.exec(title.trim());
  return m ? { number: m[1], text: m[2] } : undefined;
}

/** Línea de datos «Etiqueta: valor» dentro del cuerpo (Fuente, Periodo, Ámbito…): se maqueta como ficha. */
export function dataLine(paragraph: string): { label: string; value: string } | undefined {
  const m = /^([A-ZÁÉÍÓÚÑ][^:.;]{1,34}):\s+(.+)$/s.exec(paragraph.trim());
  if (!m || m[2].length > 240) return undefined;
  return { label: m[1].trim(), value: m[2].trim() };
}

/** Numeración de los capítulos: la propia del modelo si la trae; si no, correlativa. */
export function chapterNumbers(titles: { title: string; level: 1 | 2 }[]): (string | undefined)[] {
  const numbered = titles.some((t) => t.level === 1 && ownNumber(t.title));
  let n = 0;
  return titles.map((t) => {
    if (t.level !== 1) return undefined;
    if (numbered) return ownNumber(t.title)?.number;
    n += 1;
    return String(n);
  });
}
