/**
 * Copia publicada de las respuestas del INE.
 *
 * El servicio de datos del INE (wstempus) no permite leer sus respuestas desde una
 * web de otro dominio, y COMPÁS se sirve desde GitHub Pages: desde el navegador la
 * consulta falla con «Failed to fetch» aunque el INE responda. Una tarea de GitHub
 * (scripts/mirror-ine.ts, en cada publicación y cada semana) descarga las mismas
 * peticiones desde el servidor y las publica junto a la aplicación. COMPÁS consulta
 * primero el INE y solo si no puede leerlo usa la copia, y lo deja anotado en la
 * fuente de la descarga con la fecha de la copia.
 */
import { INE_BASE } from "./catalog";
import type { FetchJson } from "./sources";
import type { TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";

export const INE_MIRROR_MANIFEST = "manifest.json";

export interface IneMirrorManifest {
  schema: "compas-ine-mirror/v1";
  retrievedAt: string;
  provinces: string[];
  /** Nombre de fichero → URL del INE que reproduce. */
  files: Record<string, string>;
  failures: Array<{ url: string; message: string }>;
}

/** Nombre de fichero de la copia de una petición del INE: legible y estable. */
export function ineMirrorKey(url: string): string {
  if (!url.startsWith(INE_BASE)) throw new Error(`No es una petición del INE: ${url}`);
  return url.slice(INE_BASE.length).replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "") + ".json";
}

/**
 * Envuelve la consulta: si una petición al INE falla, la sirve desde la copia
 * publicada en `mirrorBase` y anota en `used` la URL y la fecha de la copia.
 */
export function withIneMirror(fetchJson: FetchJson, mirrorBase: string, used: Map<string, string>, read: FetchJson = fetchJson): FetchJson {
  let manifest: Promise<IneMirrorManifest | undefined> | undefined;
  const loadManifest = () => manifest ??= read(mirrorBase + INE_MIRROR_MANIFEST).then(m => m as IneMirrorManifest, () => { manifest = undefined; return undefined; });
  return async (url: string) => {
    if (!url.startsWith(INE_BASE)) return fetchJson(url);
    try {
      return await fetchJson(url);
    } catch (direct) {
      const m = await loadManifest();
      const key = ineMirrorKey(url);
      if (!m || m.files[key] !== url) throw direct;
      const data = await read(mirrorBase + key);
      used.set(url, m.retrievedAt);
      return data;
    }
  };
}

/** Deja constancia, en cada fuente leída de la copia, de su origen y su fecha. */
export function annotateMirroredSources(snapshot: TerritorialStatisticsSnapshot, used: ReadonlyMap<string, string>): TerritorialStatisticsSnapshot {
  if (!used.size) return snapshot;
  const sources = snapshot.sources.map(source => {
    const dates = [...used].filter(([url]) => url === source.url || url.startsWith(source.url + "&")).map(([, at]) => at);
    if (!dates.length) return source;
    const note = `Leída de la copia de COMPÁS del ${dates.sort()[0].slice(0, 10)}: el INE no permite la consulta directa desde el navegador.`;
    return { ...source, notes: source.notes ? `${source.notes} ${note}` : note };
  });
  return { ...snapshot, sources };
}
