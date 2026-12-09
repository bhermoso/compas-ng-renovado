import { impliedMarks, type MunicipalChoiceLine } from "./municipalChoice";

/**
 * Tabla de correspondencias entre recomendaciones del Perfil y líneas del
 * catálogo del Plan de Acción (CONTRACT-ACTION-PLAN-CATALOG §15 bis).
 *
 * La declara y valida una persona para una revisión concreta del Perfil.
 * COMPÁS no la infiere: solo la aplica para proponer las marcas de partida de
 * «<Municipio> elige». La propuesta no decide nada: el equipo técnico la
 * cambia antes de generar el diccionario y la ciudadanía elige con libertad.
 */
export interface CorrespondenceRow {
  /** Identificador de la recomendación en el Perfil (R1, R2…). */
  recommendationId: string;
  /** Línea del catálogo (identificador de módulo). */
  moduleId: string;
  /** Objetivos específicos de esa línea que la recomendación justifica. Vacío: solo la línea. */
  specificCodes: string[];
}

export interface RecommendationLineCorrespondence {
  id: string;
  municipalityId: string;
  /** Revisión del Perfil a la que se refiere la tabla. */
  profileId: string;
  rows: CorrespondenceRow[];
  status: "draft" | "validated";
  recordedBy: string;
  recordedAt: string;
  validatedBy?: string;
  validatedAt?: string;
}

/** Tabla de trabajo del Perfil: la última registrada para esa revisión, validada o no. */
export function latestCorrespondence(
  tables: readonly RecommendationLineCorrespondence[] | undefined,
  municipalityId: string,
  profileId: string | undefined,
): RecommendationLineCorrespondence | undefined {
  if (!profileId) return undefined;
  return [...(tables ?? [])]
    .filter(t => t.municipalityId === municipalityId && t.profileId === profileId)
    .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))
    .at(-1);
}

/** Tabla que se aplica: la última de esa revisión del Perfil, solo si está validada. */
export function appliedCorrespondence(
  tables: readonly RecommendationLineCorrespondence[] | undefined,
  municipalityId: string,
  profileId: string | undefined,
): RecommendationLineCorrespondence | undefined {
  const latest = latestCorrespondence(tables, municipalityId, profileId);
  return latest?.status === "validated" ? latest : undefined;
}

/** Filas sin duplicados, ordenadas, y sin objetivos que no pertenecen a la línea. */
export function normaliseRows(rows: readonly CorrespondenceRow[], lines: readonly MunicipalChoiceLine[]): CorrespondenceRow[] {
  const byLine = new Map(lines.map(line => [line.moduleId, new Set(line.generals.flatMap(g => g.specifics.map(s => s.code)))]));
  const seen = new Map<string, CorrespondenceRow>();
  for (const row of rows) {
    const specifics = byLine.get(row.moduleId);
    if (!specifics) continue;
    const key = `${row.recommendationId}\u0000${row.moduleId}`;
    const previous = seen.get(key);
    const codes = new Set([...(previous?.specificCodes ?? []), ...row.specificCodes.filter(code => specifics.has(code))]);
    seen.set(key, { recommendationId: row.recommendationId, moduleId: row.moduleId, specificCodes: [...codes].sort() });
  }
  return [...seen.values()].sort((a, b) =>
    a.recommendationId.localeCompare(b.recommendationId, "es", { numeric: true }) || a.moduleId.localeCompare(b.moduleId));
}

export function createCorrespondence(input: {
  municipalityId: string;
  profileId: string;
  rows: readonly CorrespondenceRow[];
  lines: readonly MunicipalChoiceLine[];
  recordedBy: string;
  validate: boolean;
  now?: string;
}): RecommendationLineCorrespondence {
  const recordedBy = input.recordedBy.trim();
  if (!recordedBy) throw new Error("Indica quién registra la tabla.");
  const rows = normaliseRows(input.rows, input.lines);
  if (input.validate && rows.length === 0) throw new Error("Una tabla validada necesita al menos una correspondencia.");
  const now = input.now ?? new Date().toISOString();
  return {
    id: `correspondencia-${input.municipalityId}-${now}`,
    municipalityId: input.municipalityId,
    profileId: input.profileId,
    rows,
    status: input.validate ? "validated" : "draft",
    recordedBy,
    recordedAt: now,
    ...(input.validate ? { validatedBy: recordedBy, validatedAt: now } : {}),
  };
}

export interface ProposedMarks {
  /** Marcas de partida, ya con la implicación específico → general → línea. */
  marked: Set<string>;
  /** Recomendaciones que justifican cada marca, por código de línea u objetivo. */
  reasons: Map<string, string[]>;
}

/**
 * Propuesta de partida para «<Municipio> elige»: lo que la tabla validada
 * relaciona con las recomendaciones que muestra el Perfil vigente, dentro de
 * las líneas ofrecidas. Una fila sin objetivos marca solo su línea.
 */
export function proposedMarks(
  lines: readonly MunicipalChoiceLine[],
  table: RecommendationLineCorrespondence | undefined,
  recommendationIds: readonly string[],
): ProposedMarks {
  const marked = new Set<string>();
  const reasons = new Map<string, string[]>();
  if (!table || table.status !== "validated") return { marked, reasons };
  const shown = new Set(recommendationIds);
  const offered = new Map(lines.map(line => [line.moduleId, line]));
  const note = (code: string, recommendationId: string) => {
    const list = reasons.get(code) ?? [];
    if (!list.includes(recommendationId)) reasons.set(code, [...list, recommendationId]);
  };
  for (const row of table.rows) {
    const line = offered.get(row.moduleId);
    if (!line || !shown.has(row.recommendationId)) continue;
    note(line.moduleId, row.recommendationId);
    if (row.specificCodes.length === 0) {
      marked.add(line.moduleId);
      continue;
    }
    for (const general of line.generals) {
      for (const specific of general.specifics) {
        if (!row.specificCodes.includes(specific.code)) continue;
        marked.add(specific.code);
        note(specific.code, row.recommendationId);
        note(general.code, row.recommendationId);
      }
    }
  }
  return { marked: impliedMarks(lines, marked), reasons };
}
