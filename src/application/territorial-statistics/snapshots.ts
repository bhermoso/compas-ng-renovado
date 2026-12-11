/**
 * Conservación de descargas en el expediente. Cada instantánea es inmutable. Al
 * guardar una nueva sustituye a las anteriores (copia única, CONTRACT-TERRITORIAL-STATISTICS §9);
 * el usuario puede eliminar cualquiera desde el Archivo del expediente.
 */
import type { TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const str = (x: unknown): x is string => typeof x === "string";

export function isTerritorialStatisticsSnapshot(x: unknown, municipalityId: string): x is TerritorialStatisticsSnapshot {
  if (!isObj(x) || x.schema !== "compas-territorial-statistics/v1" || x.municipalityId !== municipalityId) return false;
  if (![x.id, x.municipalityName, x.ineCode, x.retrievedAt, x.catalogVersion].every(str) || !/^\d{5}$/.test(x.ineCode as string)) return false;
  if (!Number.isFinite(Date.parse(x.retrievedAt as string))) return false;
  if (!Array.isArray(x.sources) || !Array.isArray(x.observations) || !Array.isArray(x.failures)) return false;
  const ids = new Set((x.sources as unknown[]).map(s => (isObj(s) ? s.id : undefined)));
  return (x.observations as unknown[]).every(o => isObj(o) && str(o.indicatorId) && str(o.territoryCode) && str(o.literal) && str(o.period) &&
    (o.value === null || (typeof o.value === "number" && Number.isFinite(o.value))) && ids.has(o.sourceId));
}

export function latestSnapshot(list: TerritorialStatisticsSnapshot[] | undefined): TerritorialStatisticsSnapshot | undefined {
  return [...(list ?? [])].sort((a, b) => a.retrievedAt.localeCompare(b.retrievedAt)).at(-1);
}

/** Observaciones con valor publicado: lo que una descarga aporta de hecho. */
const publishedCount = (s: TerritorialStatisticsSnapshot) => s.observations.filter(o => o.value !== null).length;

/** Identidad de la cobertura estadística, independiente del valor y del periodo.
 * El catálogo toma el último periodo publicado (§12.3): cambiarlo no es perder
 * una serie. Se distingue cada indicador, ámbito, unidad y fuente.
 */
const observationKey = (o: TerritorialStatisticsSnapshot["observations"][number]) =>
  JSON.stringify([o.indicatorId, o.level, o.territoryCode, o.unit, o.sourceId]);

const publishedKeys = (s: TerritorialStatisticsSnapshot) =>
  new Set(s.observations.filter(o => o.value !== null).map(observationKey));

/**
 * Motivo por el que una descarga no debe sustituir a la guardada (CONTRACT-TERRITORIAL-STATISTICS §9.5):
 * con copia única, guardar una descarga con más fuentes fallidas o menos valores publicados
 * borraría datos que la guardada sí tiene. Igualar los totales tampoco basta:
 * se comprueba la cobertura de cada serie publicada y la presencia de la malla.
 * Sin descarga guardada, no hay nada que perder.
 */
/**
 * Una fuente que no publica el municipio (tablas del INE o consultas del IECA que no
 * recogen municipios pequeños) es una ausencia estructural, no una incidencia: se repite
 * en cada consulta y no debe impedir guardar una descarga. Consta igualmente en ella.
 */
export const isStructuralAbsence = (f: { message: string }) => /no publica el municipio/i.test(f.message);
export const blockingFailures = (s: TerritorialStatisticsSnapshot) => s.failures.filter(f => !isStructuralAbsence(f));

export function replacementLossReason(
  current: TerritorialStatisticsSnapshot | undefined,
  next: TerritorialStatisticsSnapshot,
): string | undefined {
  if (!current) return undefined;
  const lostSources = blockingFailures(next).length - blockingFailures(current).length;
  const lostValues = publishedCount(current) - publishedCount(next);
  const nextKeys = publishedKeys(next);
  const missingKeys = [...publishedKeys(current)].filter(key => !nextKeys.has(key));
  const lostGrid = !!current.grid && (!next.grid || next.grid.cellCount < current.grid.cellCount);
  if (lostSources <= 0 && lostValues <= 0 && missingKeys.length === 0 && !lostGrid) return undefined;
  const parts = [
    lostSources > 0 && `${blockingFailures(next).length} fuentes sin respuesta, frente a ${blockingFailures(current).length} en la guardada`,
    lostValues > 0 && `${publishedCount(next)} valores publicados, frente a ${publishedCount(current)}`,
    missingKeys.length > 0 && `${missingKeys.length} series con valor publicado en la guardada ya no tienen valor en la nueva`,
    lostGrid && "la malla de población falta o tiene menos celdas que la guardada",
  ].filter(Boolean);
  return `La descarga nueva no sustituye a la guardada porque es menos completa: ${parts.join("; ")}. Repite la descarga cuando las fuentes respondan.`;
}

/**
 * Aviso antes de guardar una descarga con incidencias: cuántas consultas fallaron
 * por fuente y qué supone. Sin incidencias, nada.
 */
export function incompleteDownloadNotice(next: TerritorialStatisticsSnapshot): string | undefined {
  const blocking = blockingFailures(next);
  if (!blocking.length) return undefined;
  const bySource = new Map<string, number>();
  for (const f of blocking) {
    const source = /^INE\b/.test(f.scope) ? "del INE" : /^(IECA|BADEA)\b/.test(f.scope) ? "del IECA" : "de otras fuentes";
    bySource.set(source, (bySource.get(source) ?? 0) + 1);
  }
  const parts = [...bySource.entries()].map(([source, n]) => `${n} ${n === 1 ? "consulta" : "consultas"} ${source}`);
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} y ${parts.at(-1)}` : parts[0];
  return `La descarga llega incompleta: no respondieron ${list}. Si la guardas, el Perfil no podrá contrastar las cifras de esas fuentes y la vigilancia programada no la sustituirá por otra menos completa. Lo normal es repetirla cuando las fuentes respondan.`;
}

/** Fecha de consulta de una fuente: la suya o, si no la lleva, la de la descarga. */
export const sourceRetrievedAt = (snapshot: TerritorialStatisticsSnapshot, sourceId: string) =>
  snapshot.sources.find(s => s.id === sourceId)?.retrievedAt ?? snapshot.retrievedAt;

/** Identificador de la fuente a la que se refiere una incidencia, si se puede saber. */
function failureSourceId(f: { scope: string }, snapshots: TerritorialStatisticsSnapshot[]): string | undefined {
  let m: RegExpMatchArray | null;
  if ((m = f.scope.match(/^(?:IECA · consulta|BADEA) (\d+)/))) return `badea-${m[1]}`;
  if (/^IECA · malla/.test(f.scope)) return snapshots.flatMap(s => s.grid ? [s.grid.sourceId] : [])[0] ?? "ieca-grid";
  if ((m = f.scope.match(/^INE (\d+)$/))) return `ine-${m[1]}`;
  if ((m = f.scope.match(/^INE · (.+)$/))) {
    const title = m[1];
    return snapshots.flatMap(s => s.sources).find(src => src.provider === "INE" && src.title === title)?.id;
  }
  return undefined;
}

export interface ConsolidatedDownload {
  snapshot: TerritorialStatisticsSnapshot;
  /** Fuentes que hoy no respondieron y conservan los datos de una descarga anterior. */
  carried: Array<{ sourceId: string; title: string; retrievedAt: string }>;
}

/**
 * Une la descarga guardada y la nueva fuente a fuente (CONTRACT-TERRITORIAL-STATISTICS
 * §9.5): cada fuente que respondió hoy se toma de la nueva, con su fecha; cada fuente
 * que no respondió conserva lo que tenía, con la fecha en que se consultó. Así una
 * descarga nunca empeora la guardada porque se caiga una fuente. Constan como
 * incidencias solo las fuentes que no tienen datos en ninguna de las dos.
 */
export function consolidateTerritorialSnapshot(
  saved: TerritorialStatisticsSnapshot | undefined,
  fresh: TerritorialStatisticsSnapshot,
): ConsolidatedDownload {
  const stamp = (s: TerritorialStatisticsSnapshot) => s.sources.map(src => ({ ...src, retrievedAt: src.retrievedAt ?? s.retrievedAt }));
  if (!saved || saved.municipalityId !== fresh.municipalityId || saved.ineCode !== fresh.ineCode) {
    return { snapshot: { ...fresh, sources: stamp(fresh) }, carried: [] };
  }
  // Una fuente respondió hoy si aporta alguna observación o si su único problema es
  // que no publica el municipio.
  const freshFailed = new Set(blockingFailures(fresh).map(f => failureSourceId(f, [fresh, saved])).filter((x): x is string => !!x));
  const responded = new Set(fresh.observations.map(o => o.sourceId));
  const carriedIds = new Set(
    saved.observations.map(o => o.sourceId).filter(id => !responded.has(id) &&
      // Con el mismo catálogo, una fuente que falta en la nueva es una fuente que falló;
      // con otro catálogo, solo se conservan las que constan como fallidas.
      (freshFailed.has(id) || (saved.catalogVersion === fresh.catalogVersion && !fresh.sources.some(s => s.id === id)))),
  );
  const savedSources = stamp(saved);
  const carriedSources = savedSources.filter(s => carriedIds.has(s.id));
  const freshSources = stamp(fresh).filter(s => !carriedIds.has(s.id));
  const keepGrid = !fresh.grid && saved.grid;
  const gridSource = keepGrid ? savedSources.find(s => s.id === saved.grid!.sourceId) : undefined;
  const sources = [...freshSources, ...carriedSources, ...(gridSource && !carriedIds.has(gridSource.id) ? [gridSource] : [])];
  const observations = [...fresh.observations, ...saved.observations.filter(o => carriedIds.has(o.sourceId))];
  const covered = new Set([...carriedIds, ...(keepGrid ? [saved.grid!.sourceId] : [])]);
  const failures = fresh.failures.filter(f => {
    const id = failureSourceId(f, [fresh, saved]);
    return !(id && (covered.has(id) || (id === "ieca-grid" && keepGrid)));
  });
  const carried = [...carriedSources, ...(gridSource && !carriedIds.has(gridSource.id) ? [gridSource] : [])]
    .map(s => ({ sourceId: s.id, title: `${s.provider} · ${s.title}`, retrievedAt: s.retrievedAt! }));
  return {
    snapshot: { ...fresh, sources, observations, failures, ...(keepGrid ? { grid: saved.grid } : {}) },
    carried,
  };
}

/** Fechas de consulta por fuente cuando no coinciden todas: «INE, 11/12/2026; IECA, 09/12/2026». */
export function sourceDatesNote(snapshot: TerritorialStatisticsSnapshot): string | undefined {
  const dates = new Map<string, Set<string>>();
  for (const src of snapshot.sources) {
    const d = (src.retrievedAt ?? snapshot.retrievedAt).slice(0, 10);
    if (!dates.has(src.provider)) dates.set(src.provider, new Set());
    dates.get(src.provider)!.add(d);
  }
  const all = new Set([...dates.values()].flatMap(s => [...s]));
  if (all.size <= 1) return undefined;
  const es = (d: string) => d.split("-").reverse().join("/");
  return [...dates.entries()].map(([provider, ds]) => `${provider}, ${[...ds].sort().map(es).join(" y ")}`).join("; ");
}
