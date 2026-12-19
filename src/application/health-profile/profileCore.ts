/**
 * Núcleo del Perfil (Art. 17 quater) y aviso de datos del núcleo sin conclusión.
 *
 * Lista certificada por el responsable el 19/12/2026: 24 indicadores de salud,
 * tomados de lo que los Informes de salud publican por municipio en los Perfiles
 * vigentes de Alfacar, Atarfe, Churriana de la Vega, Fuente Vaqueros, Loja, Padul
 * y Zagra, y 10 indicadores de desigualdad con ficha en el catálogo territorial.
 *
 * El aviso no impide validar. Señala cada indicador del núcleo que el Perfil
 * recoge para el municipio sin vincularlo a ninguna conclusión, y ofrece dos
 * salidas: corregirlo en una revisión nueva con el Actualizador o dejar
 * constancia de que el equipo técnico lo conserva sin conclusión. COMPÁS no
 * decide qué dato es importante: el núcleo lo fija el contrato.
 */
import type { ExternalHealthProfile, ProfileCoreNoteEvent, ProfileResult } from "../../domain/health-profile/ExternalHealthProfile";
import { TERRITORIAL_INDICATORS } from "../territorial-statistics/catalog";

export const PROFILE_CORE_VERSION = "1.0.0 · 19/12/2026";

export type ProfileCoreDomain =
  | "causas-muerte" | "morbilidad-servicios" | "proteccion-salud" | "desigualdad" | "determinantes-sociales";

export const PROFILE_CORE_DOMAIN_LABELS: Record<ProfileCoreDomain, string> = {
  "causas-muerte": "Esperanza de vida y causas de muerte",
  "morbilidad-servicios": "Morbilidad y servicios",
  "proteccion-salud": "Protección de la salud",
  "desigualdad": "Desigualdad",
  "determinantes-sociales": "Determinantes sociales",
};

export interface ProfileCoreIndicator {
  id: string;
  domain: ProfileCoreDomain;
  title: string;
  definition: string;
  source: string;
  scale: string;
  periodicity: string;
  comparators: string;
  /** Ninguna fuente del núcleo publica hoy intervalos ni significación (Art. 17 quater, 3). */
  publishesIntervals: false;
  /** Ficha del catálogo territorial, si la tiene; si no, expresión para reconocerlo por el título. */
  catalogId?: string;
  profileMatch: string;
}

const INFORME = "Informe sobre la situación de salud del municipio, tal como lo publica";
const MORB = (id: string, title: string, match: string): ProfileCoreIndicator => ({
  id, domain: "morbilidad-servicios", title,
  definition: `Prevalencia registrada de ${title.toLowerCase()} en la población del municipio, por 10.000 habitantes.`,
  source: INFORME, scale: "Municipio", periodicity: "La del Informe de salud",
  comparators: "Provincia y Andalucía, cuando el Informe los publica", publishesIntervals: false, profileMatch: match,
});
const INF = (id: string, domain: ProfileCoreDomain, title: string, definition: string, comparators: string, match: string): ProfileCoreIndicator => ({
  id, domain, title, definition, source: INFORME, scale: "Municipio", periodicity: "La del Informe de salud",
  comparators, publishesIntervals: false, profileMatch: match,
});
const LEVEL_LABELS: Record<string, string> = { provincia: "provincia", andalucia: "Andalucía", espana: "España" };
const CAT = (catalogId: string, domain: ProfileCoreDomain, profileMatch?: string): ProfileCoreIndicator => {
  const f = TERRITORIAL_INDICATORS.find(x => x.id === catalogId);
  if (!f) throw new Error(`Falta la ficha ${catalogId} en el catálogo territorial.`);
  return {
    id: catalogId, domain, title: f.title, definition: f.definition, source: f.provider,
    scale: "Municipio", periodicity: f.periodicity,
    comparators: f.comparators.length ? f.comparators.map(l => LEVEL_LABELS[l] ?? l).join(", ") : "Sin comparador",
    publishesIntervals: false, catalogId, profileMatch: profileMatch ?? f.profileMatch,
  };
};

export const PROFILE_CORE: readonly ProfileCoreIndicator[] = [
  // Morbilidad registrada (11)
  MORB("morb-hipertension", "Hipertensión arterial", "hipertensi"),
  MORB("morb-dislipemia", "Dislipemia", "dislipemia"),
  MORB("morb-diabetes", "Diabetes", "^(?:prevalencia(?: registrada)? de )?diabetes"),
  MORB("morb-obesidad", "Obesidad", "^(?:prevalencia(?: registrada)? de )?obesidad"),
  MORB("morb-asma", "Asma", "asma"),
  MORB("morb-ansiedad", "Trastorno de ansiedad", "trastorno de ansiedad"),
  MORB("morb-animo", "Trastorno del estado de ánimo", "estado de [áa]nimo"),
  MORB("morb-artrosis", "Artrosis y espondilosis", "artrosis"),
  MORB("morb-tabaco", "Dependencia del tabaco", "dependencia del tabaco"),
  MORB("morb-hipotiroidismo", "Hipotiroidismo", "hipotiroidismo"),
  MORB("morb-epoc", "EPOC", "\\bepoc\\b"),
  // Causas de muerte (3) y cáncer (1)
  INF("mort-circulatorias", "causas-muerte", "Defunciones por enfermedades circulatorias",
    "Porcentaje de las defunciones de residentes debidas a enfermedades del sistema circulatorio.", "Provincia y Andalucía, cuando el Informe los publica", "defunciones.*circulat"),
  INF("mort-tumores", "causas-muerte", "Defunciones por tumores",
    "Porcentaje de las defunciones de residentes debidas a tumores.", "Provincia y Andalucía, cuando el Informe los publica", "defunciones.*tumores"),
  INF("mort-respiratorias", "causas-muerte", "Defunciones por enfermedades respiratorias",
    "Porcentaje de las defunciones de residentes debidas a enfermedades del sistema respiratorio.", "Provincia y Andalucía, cuando el Informe los publica", "defunciones.*respirat"),
  INF("cancer-incidencia", "morbilidad-servicios", "Incidencia de cáncer",
    "Tasa de incidencia de todos los cánceres por 100.000 habitantes, estandarizada cuando el Informe la publica así.", "Provincia, cuando el Informe la publica", "incidencia.*c[aá]ncer"),
  // Protección de la salud: cribados (5), vacunación (2), vigilancia (2)
  INF("cribado-colon", "proteccion-salud", "Cribado de cáncer colorrectal: participación",
    "Porcentaje de personas invitadas que participan en el cribado de cáncer colorrectal.", "Distrito o provincia, y Andalucía, cuando el Informe los publica", "(colon|colorrectal).*particip|particip.*(colon|colorrectal)"),
  INF("cribado-mama-invitacion", "proteccion-salud", "Cribado de cáncer de mama: invitación",
    "Porcentaje de mujeres elegibles citadas al cribado de cáncer de mama.", "Distrito o provincia, y Andalucía, cuando el Informe los publica", "mama.*(invitaci|citadas sobre|citaci)|citaci.*mama"),
  INF("cribado-mama-participacion", "proteccion-salud", "Cribado de cáncer de mama: participación",
    "Porcentaje de mujeres citadas que participan en el cribado de cáncer de mama.", "Distrito o provincia, y Andalucía, cuando el Informe los publica", "mama.*particip|particip.*mama"),
  INF("cribado-cervix-invitacion", "proteccion-salud", "Cribado de cáncer de cuello de útero: invitación",
    "Porcentaje de mujeres elegibles invitadas al cribado de cáncer de cuello de útero.", "Distrito o provincia, y Andalucía, cuando el Informe los publica", "(c[eé]rvix|cuello).*invitadas sobre elegibles|(c[eé]rvix|cuello).*invitaci"),
  INF("cribado-cervix-participacion", "proteccion-salud", "Cribado de cáncer de cuello de útero: participación",
    "Porcentaje de mujeres invitadas que participan en el cribado de cáncer de cuello de útero.", "Distrito o provincia, y Andalucía, cuando el Informe los publica", "(c[eé]rvix|cuello).*particip|particip.*(c[eé]rvix|cuello)"),
  INF("vacunacion-infantil", "proteccion-salud", "Vacunación infantil con pauta completa",
    "Porcentaje de la cohorte infantil con la pauta de vacunación completa (primovacunación).", "Sin comparador publicado", "vacunaci[oó]n (completa|infantil)|primovacunaci"),
  INF("vacunacion-triple-virica", "proteccion-salud", "Triple vírica, primera dosis",
    "Porcentaje de la cohorte infantil con la primera dosis de triple vírica.", "Sin comparador publicado", "triple v[ií]rica"),
  INF("vigilancia-its", "proteccion-salud", "Infecciones de transmisión sexual declaradas",
    "Casos declarados de clamidia, gonococo y sífilis, o tasa global de ITS cuando el Informe la publica.", "Distrito y Andalucía, cuando el Informe los publica", "clamidia|chlamydia|gonococo|s[ií]filis|tasa global de its"),
  INF("vigilancia-tuberculosis", "proteccion-salud", "Tuberculosis declarada",
    "Casos de tuberculosis declarados en el periodo que indica el Informe.", "Sin comparador publicado", "tuberculosis"),
  // Desigualdad (5) y determinantes sociales (5), con ficha en el catálogo territorial
  CAT("adrh-renta-neta-persona", "desigualdad"),
  CAT("adrh-bajo-60-mediana", "desigualdad"),
  CAT("adrh-gini", "desigualdad"),
  CAT("adrh-p80-p20", "desigualdad"),
  CAT("censo-estudios-primaria", "desigualdad"),
  CAT("ieca-tasa-desempleo-registrado", "determinantes-sociales"),
  CAT("adrh-hogares-unipersonales", "determinantes-sociales"),
  // El núcleo reconoce también «65 años o más», como lo escriben los Informes.
  CAT("adrh-pob-65", "determinantes-sociales", "65 (años )?(y|o) más"),
  CAT("censo-extranjera", "determinantes-sociales"),
  CAT("ieca-indice-envejecimiento", "determinantes-sociales"),
];

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const NON_MUNICIPAL = /\b(?:provincia(?:l)?|comarca(?:l)?|distrito|andalucia|espana|nacional|seccion(?:es)?|celda(?:s)?)\b/;
/** Recuentos de menciones en cuestionarios: no son el indicador epidemiológico. */
const NOT_INDICATOR = /\bmenciones?\b/;
/** Un desglose por sexo no es el indicador del núcleo; una fila con ambos sexos sí lo es. */
const SEX_BREAKDOWN = (title: string) => {
  const t = norm(title);
  return /\b(?:mujeres|hombres)\b/.test(t) && !(/\bmujeres\b/.test(t) && /\bhombres\b/.test(t));
};

function municipal(r: ProfileResult): boolean {
  return !NON_MUNICIPAL.test(norm(r.scale ?? "")) && !/\bseccion censal\b/.test(norm(r.title));
}

/** Resultados del Perfil que corresponden al indicador del núcleo, en el ámbito municipal. */
export function coreMatches(indicator: ProfileCoreIndicator, results: readonly ProfileResult[]): ProfileResult[] {
  const re = new RegExp(indicator.profileMatch, "i");
  return results.filter(r => {
    if (!municipal(r) || NOT_INDICATOR.test(norm(`${r.unit} ${r.value}`))) return false;
    if (indicator.catalogId && (r.id === `ts-${indicator.catalogId}` || r.id.startsWith(`ts-${indicator.catalogId}:`))) return true;
    // Una fila con identificador del catálogo territorial solo cuenta para su propia ficha.
    if (r.id.startsWith("ts-")) return false;
    return re.test(r.title) && !SEX_BREAKDOWN(r.title);
  });
}

function linkedToConclusion(profile: ExternalHealthProfile, indicator: ProfileCoreIndicator, matches: readonly ProfileResult[]): boolean {
  if (matches.some(r => (r.supportsConclusions ?? []).length > 0)) return true;
  return !!indicator.catalogId && (profile.bindings ?? []).some(b =>
    b.ref.indicatorId === indicator.catalogId && b.ref.level === "municipio" && /^C\d+$/.test(b.target));
}

/** Estado vigente de la constancia de cada indicador: el último registro del historial. */
export function coreKeptWithoutConclusion(profile: ExternalHealthProfile): Map<string, ProfileCoreNoteEvent> {
  const state = new Map<string, ProfileCoreNoteEvent>();
  for (const e of profile.coreNoteHistory ?? []) {
    if (e.action === "kept") state.set(e.indicatorId, e); else state.delete(e.indicatorId);
  }
  return state;
}

export interface ProfileCoreGap {
  indicator: ProfileCoreIndicator;
  results: ProfileResult[];
  /** Si el equipo técnico dejó constancia de que lo conserva sin conclusión. */
  kept?: ProfileCoreNoteEvent;
}

/** Indicadores del núcleo que el Perfil recoge para el municipio sin vincularlos a ninguna conclusión. */
export function profileCoreGaps(profile: ExternalHealthProfile): ProfileCoreGap[] {
  const kept = coreKeptWithoutConclusion(profile);
  return PROFILE_CORE.flatMap(indicator => {
    const results = coreMatches(indicator, profile.results);
    if (!results.length || linkedToConclusion(profile, indicator, results)) return [];
    const note = kept.get(indicator.id);
    return [note ? { indicator, results, kept: note } : { indicator, results }];
  });
}

function record(profile: ExternalHealthProfile, indicatorId: string, action: ProfileCoreNoteEvent["action"], by: string, at: string): ExternalHealthProfile {
  if (!by.trim()) throw new Error("Identifícate para registrar el cambio.");
  if (!PROFILE_CORE.some(i => i.id === indicatorId)) throw new Error("El indicador no forma parte del núcleo.");
  return { ...profile, coreNoteHistory: [...(profile.coreNoteHistory ?? []), { indicatorId, action, by, at }] };
}

/** Deja constancia de que el equipo técnico conserva el dato sin conclusión. */
export function keepCoreIndicatorWithoutConclusion(profile: ExternalHealthProfile, indicatorId: string, by: string, at: string): ExternalHealthProfile {
  if (coreKeptWithoutConclusion(profile).has(indicatorId)) return profile;
  return record(profile, indicatorId, "kept", by, at);
}

/** Retira la constancia; el historial la conserva. */
export function undoCoreIndicatorNote(profile: ExternalHealthProfile, indicatorId: string, by: string, at: string): ExternalHealthProfile {
  if (!coreKeptWithoutConclusion(profile).has(indicatorId)) return profile;
  return record(profile, indicatorId, "undone", by, at);
}

export function isProfileCoreNoteHistory(x: unknown): x is ProfileCoreNoteEvent[] {
  return Array.isArray(x) && x.every(e => typeof e === "object" && e !== null &&
    typeof (e as ProfileCoreNoteEvent).indicatorId === "string" &&
    ((e as ProfileCoreNoteEvent).action === "kept" || (e as ProfileCoreNoteEvent).action === "undone") &&
    typeof (e as ProfileCoreNoteEvent).by === "string" && typeof (e as ProfileCoreNoteEvent).at === "string" &&
    Number.isFinite(Date.parse((e as ProfileCoreNoteEvent).at)));
}
