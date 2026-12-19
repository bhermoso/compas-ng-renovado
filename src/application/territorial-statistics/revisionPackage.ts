/**
 * Paquete para la revisión del Perfil (CONTRACT-TERRITORIAL-STATISTICS §7).
 *
 * Convierte una descarga en resultados con la forma de `compas-profile-package/v1`,
 * una tabla de procedencia, una tabla por sección censal y la cobertura frente al
 * Perfil vigente. No modifica el Perfil: el equipo redactor decide qué incorpora.
 */
import type { ExternalHealthProfile, ProfileResult } from "../../domain/health-profile/ExternalHealthProfile";
import type { TerritorialObservation, TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";
import { TERRITORIAL_INDICATORS, type IndicatorDomain, type IndicatorFicha } from "./catalog";

/** Rótulo de cada bloque del marco: coincide con el tema y la página de datos (Art. 17 ter). */
export const DOMAIN_LABEL: Record<IndicatorDomain, string> = {
  "contexto-poblacion": "Contexto y población",
  "ejes-desigualdad": "Ejes de desigualdad",
  "condiciones-vida": "Condiciones de vida",
  servicios: "Servicios",
};

const COMPARATOR_ORDER = ["provincia", "andalucia", "espana"] as const;
const COMPARATOR_LABEL = (o: TerritorialObservation) =>
  o.level === "provincia" ? `Provincia de ${o.territoryName}` : o.level === "andalucia" ? "Andalucía" : "España";

function sourceLine(snapshot: TerritorialStatisticsSnapshot, sourceId: string): { text: string; locator: string } {
  const s = snapshot.sources.find(x => x.id === sourceId);
  if (!s) return { text: "Fuente no registrada", locator: "" };
  const kind = s.provider === "INE" ? "tabla" : s.id.startsWith("ieca-grid") ? "capa" : "consulta";
  return { text: `${s.provider} · ${s.product} · ${s.title}`, locator: `${kind} ${s.table} · consultado ${(s.retrievedAt ?? snapshot.retrievedAt).slice(0, 10)}` };
}

export function municipalObservation(snapshot: TerritorialStatisticsSnapshot, indicatorId: string): TerritorialObservation | undefined {
  return snapshot.observations.find(o =>
    o.indicatorId === indicatorId && o.level === "municipio" && o.territoryCode === snapshot.ineCode
  );
}

/** Resultados municipales con sus comparadores publicados, listos para el paquete. */
export function revisionResults(snapshot: TerritorialStatisticsSnapshot, catalog: IndicatorFicha[] = TERRITORIAL_INDICATORS): ProfileResult[] {
  return catalog.flatMap(ficha => {
    const local = municipalObservation(snapshot, ficha.id);
    return local ? [{ ...resultFrom(snapshot, ficha, local, territorialResultId(ficha.id)), scale: "Municipal" }] : [];
  });
}

// ── Cobertura frente al Perfil vigente ───────────────────────────────────────

export type CoverageStatus = "ausente" | "actualizable" | "al-dia" | "revisar-valor" | "otro-periodo" | "otra-medida" | "sin-dato" | "ambiguo";

export interface CoverageRow {
  indicatorId: string;
  title: string;
  domain: IndicatorDomain;
  status: CoverageStatus;
  /** Valor descargado en la misma escala que el resultado del Perfil (municipio o sección). */
  downloaded?: { literal: string; period: string; territory: string };
  inProfile?: { title: string; value: string; unit: string; period: string; scale?: string };
}

function parseEs(value: string): { n: number; decimals: number } | null {
  const m = value.replace(/\s/g, "").match(/-?[\d.]*\d(,\d+)?/);
  if (!m) return null;
  const n = Number(m[0].replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? { n, decimals: m[1] ? m[1].length - 1 : 0 } : null;
}
const yearOf = (s: string) => Number((s.match(/(19|20)\d{2}(?!.*(19|20)\d{2})/) ?? [""])[0]) || 0;
const decimalsOf = (literal: string) => { const m = literal.match(/,(\d+)/); return m ? m[1].length : 0; };

/**
 * Sección censal a la que se refiere un resultado del Perfil: código completo de
 * diez cifras, o distrito y sección («sección 01004»), en la escala o el título.
 */
export function sectionCodeOf(result: Pick<ProfileResult, "title" | "scale">, ineCode: string): string | undefined {
  const text = `${result.scale ?? ""} ${result.title}`;
  const full = text.match(/\b(\d{10})\b/)?.[1];
  if (full) return full;
  const short = text.match(/secci[oó]n(?: censal)?\s*(\d{5})\b/i)?.[1];
  return short ? `${ineCode}${short}` : undefined;
}

const normalizeScope = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const NON_MUNICIPAL_SCOPE = /\b(?:provincia(?:l)?|comarca(?:l)?|distrito|distrital|barrio|zona basica|ambito supramunicipal|andalucia|espana|autonomic[oa]|nacional|seccion(?:es)?|celda(?:s)?)\b/;
const NON_MUNICIPAL_TITLE = /\b(?:provincia(?:l)?|comarca(?:l)?|distrital|autonomic[oa]|nacional|seccion censal)\b|\b(?:distrito|barrio|zona basica)\s+|(?:^|[(:·–-])\s*(?:andalucia|espana)\b/;
const MUNICIPAL_SCOPE = /^(?:(?:ambito|escala|nivel)\s+)?(?:municipal|municipio)\b/;

function comparableScope(result: ProfileResult, ineCode: string): { section?: string } | undefined {
  const scope = normalizeScope(result.scale ?? "");
  // «Mediana nacional» describe el umbral, no el ámbito de la observación.
  const title = normalizeScope(result.title).replace(/\bmediana nacional\b/g, "mediana");
  const section = sectionCodeOf(result, ineCode);
  if (section) {
    // Un código de otro municipio o una escala declarada incompatible
    // no se reinterpretan como una sección de este expediente.
    const declaredSection = !scope || /\bseccion(?:es)?\b/.test(scope) || scope === section;
    return section.startsWith(ineCode) && declaredSection ? { section } : undefined;
  }
  if (NON_MUNICIPAL_SCOPE.test(scope) || NON_MUNICIPAL_TITLE.test(title)) return undefined;
  // Compatibilidad con las antiguas entregas locales que omitían la escala.
  if (!scope || MUNICIPAL_SCOPE.test(scope)) return {};
  return undefined;
}

const summaryRow = (r: ProfileResult) => /\b(?:m[ií]nim[oa]|m[aá]xim[oa]|menor renta|mayor renta|m[aá]s (?:baj[oa]|alt[oa]) del municipio|brecha|rango|extremos?)\b/i.test(r.title);
const territorialResultId = (indicatorId: string, section?: string) =>
  `ts-${indicatorId}${section ? `-${section}` : ""}`;

const territorialCatalogIds = new Set(TERRITORIAL_INDICATORS.map(ficha => ficha.id));

// Las fichas totales no deben apropiarse de desgloses explícitos ni de otras
// medidas del mercado laboral. Las fichas desagregadas se cotejan por separado.
function isDifferentBreakdown(ficha: IndicatorFicha, result: ProfileResult): boolean {
  const title = normalizeScope(result.title);
  if (["ieca-tasa-desempleo-registrado", "ieca-paro-registrado", "adrh-bajo-60-mediana"].includes(ficha.id)) {
    if (/\b(?:mujeres|hombres|femenin[oa]|masculin[oa]|varones)\b/.test(title)) return true;
  }
  if (ficha.id === "ieca-paro-registrado" && (/\b(?:tasa|larga duracion|mas de un ano)\b/.test(title) || /%/.test(result.unit))) return true;
  // Una fila total con otra unidad no es un desglose: se coteja y queda como
  // «otra medida» (§10), que conserva el dato del Perfil.
  if (ficha.id === "ieca-tasa-desempleo-registrado" && /\b(?:larga duracion|mas de un ano)\b/.test(title)) return true;
  return false;
}

/**
 * Consolida exclusivamente la doble importación censal conocida: RC2024 y
 * las tablas oficiales 31025/31030 de la misma sección y periodo.
 * No elimina otros resultados ni fusiona mediciones diferentes por título.
 * El registro oficial de tabla mantiene su ID; la procedencia y el literal
 * de RC2024, así como sus vínculos, quedan explícitos en el resultado nuevo.
 * La revisión de origen sigue conservando ambas filas.
 */
export function consolidateLegacySectionIncome(results: ProfileResult[], ineCode: string): { results: ProfileResult[]; changes: RevisionChange[] } {
  const changes: RevisionChange[] = [];
  const replacements = new Map<string, ProfileResult>();
  const removed = new Set<string>();
  const variants = [
    { legacy: "persona", modern: "incomePerson2024", indicator: "adrh-renta-neta-persona", table: "31025" },
    { legacy: "hogar", modern: "incomeHousehold2024", indicator: "adrh-renta-neta-hogar", table: "31025" },
    { legacy: "umbral", modern: "below60MedianPct2024", indicator: "adrh-bajo-60-mediana", table: "31030" },
  ];
  for (const legacy of results) {
    const section = sectionCodeOf(legacy, ineCode);
    if (!section || !section.startsWith(ineCode) || legacy.period !== "2024" || !legacy.source.includes("[RC2024]")) continue;
    const variant = variants.find(v => legacy.id.endsWith(`-renta-2024-${section}-${v.legacy}`));
    if (!variant) continue;
    const candidates = results.filter(r => r.id.endsWith(`-territorial-${section}-${variant.modern}`) &&
      sectionCodeOf(r, ineCode) === section && r.period === legacy.period &&
      new RegExp(`INE · tabla ${variant.table}\\b`).test(r.source));
    if (candidates.length !== 1) continue;
    const official = candidates[0];
    if (replacements.has(official.id)) continue;
    // Ambas filas deben tener la misma clase de medida. No sustituir un dato
    // publicado por un dato ausente. Las cotas idénticas sí son consolidables.
    if ((legacy.unit.includes("%")) !== (official.unit.includes("%"))) continue;
    if (official.chartValue == null && (legacy.chartValue != null || official.value !== legacy.value)) continue;
    const provenance = `Registro RC2024 consolidado: ${legacy.id}; ${legacy.title}; literal ${legacy.value} ${legacy.unit}; periodo ${legacy.period}; ${legacy.source}; ${legacy.page}. ${legacy.caution ?? ""}`;
    const supportsConclusions = [...new Set([...(official.supportsConclusions ?? []), ...(legacy.supportsConclusions ?? [])])];
    // No perder comparadores ni descripciones de denominador cuando difieran.
    const extra = JSON.stringify({ denominator: legacy.denominator, comparison: legacy.comparison, comparisons: legacy.comparisons });
    replacements.set(official.id, {
      ...official, caution: `${official.caution ?? ""} ${provenance} Metadatos de la fila anterior: ${extra}`.trim(),
      ...(supportsConclusions.length ? { supportsConclusions } : {}),
    });
    removed.add(legacy.id);
    changes.push({ kind: "consolidado", indicatorId: variant.indicator, title: official.title, scale: official.scale ?? "", value: official.value, period: official.period, previous: { title: legacy.title, value: legacy.value, period: legacy.period, reason: "al-dia" } });
  }
  return { results: results.filter(r => !removed.has(r.id)).map(r => replacements.get(r.id) ?? r), changes };
}

/** Resultados compatibles por indicador y ámbito. Un identificador territorial prima sobre el nombre. */
function profileMatches(ficha: IndicatorFicha, results: ProfileResult[], ineCode: string) {
  const re = new RegExp(ficha.profileMatch, "i");
  return results.flatMap(result => {
    const scope = comparableScope(result, ineCode);
    if (!scope) return [];
    const canonicalId = territorialResultId(ficha.id, scope.section);
    const sectionSuffix = scope.section ? `-${scope.section}` : "";
    const unprefixedId = sectionSuffix && result.id.endsWith(sectionSuffix)
      ? result.id.slice(0, -sectionSuffix.length) : undefined;
    const knownCatalogId = territorialCatalogIds.has(scope.section ? unprefixedId ?? "" : result.id);
    const identified = result.id === canonicalId || result.id.startsWith(`${canonicalId}:`) ||
      (knownCatalogId && result.id === canonicalId.slice(3));
    // Las filas con un identificador de catálogo no se vuelven a emparejar por título.
    if (!identified && (knownCatalogId || result.id.startsWith("ts-") || isDifferentBreakdown(ficha, result) || !re.test(result.title) || summaryRow(result) || (ficha.id === "censo-ocupados" && !/%/.test(`${result.unit} ${result.value}`)))) return [];
    return [{ result, section: scope.section, identified }];
  });
}

function preferredProfileMatches(matches: ReturnType<typeof profileMatches>, section?: string, snapshot?: TerritorialStatisticsSnapshot, observation?: TerritorialObservation) {
  const scoped = matches.filter(match => match.section === section);
  const identified = scoped.filter(match => match.identified);
  if (identified.length) return identified;
  if (!snapshot || !observation || scoped.length < 2) return scoped;
  // El título no acredita la fuente. Solo una referencia explícita a la tabla
  // descargada puede resolver una colisión; nunca se elige por valor o año.
  const source = snapshot.sources.find(s => s.id === observation.sourceId);
  if (!source || !/^\d+$/.test(source.table)) return scoped;
  const locator = new RegExp("(?:tabla|consulta|[TB])\\s*" + source.table + "\\b", "i");
  const explicit = scoped.filter(m => locator.test(m.result.page + " " + m.result.source));
  return explicit.length === 1 ? explicit : scoped;
}

/** Estado de un valor descargado frente al resultado del Perfil en la misma escala. */
function compareWithProfile(ficha: IndicatorFicha, local: TerritorialObservation, found: ProfileResult): Exclude<CoverageStatus, "ausente" | "ambiguo"> {
  if (local.value === null) return "sin-dato";
  if ((ficha.unit === "%") !== /%/.test(`${found.unit} ${found.value}`)) return "otra-medida";
  const py = yearOf(found.period), dy = yearOf(local.period);
  if (py && dy > py) return "actualizable";
  if (py && py > dy) return "otro-periodo";
  const p = parseEs(found.value);
  if (!p) return "revisar-valor";
  const d = Math.min(p.decimals, decimalsOf(local.literal));
  const round = (x: number) => Math.round(x * 10 ** d) / 10 ** d;
  return round(p.n) === round(local.value) ? "al-dia" : "revisar-valor";
}

/**
 * Compara cada indicador del catálogo con el resultado del Perfil vigente que lo
 * recoge, en la misma escala: si el Perfil solo da el dato de una sección
 * censal, se compara con esa sección. Dos valores que coinciden al redondearlos
 * a la menor precisión de ambos se consideran iguales.
 */
export function profileCoverage(snapshot: TerritorialStatisticsSnapshot, profile?: Pick<ExternalHealthProfile, "results">, catalog: IndicatorFicha[] = TERRITORIAL_INDICATORS): CoverageRow[] {
  // Las referencias supramunicipales no tienen valor municipal que cotejar con el Perfil.
  const results = consolidateLegacySectionIncome(profile?.results ?? [], snapshot.ineCode).results;
  return catalog.filter(ficha => !ficha.reference).map(ficha => {
    const matches = profileMatches(ficha, results, snapshot.ineCode);
    const municipal = preferredProfileMatches(matches);
    const sectionObservations = snapshot.observations.filter(o =>
      o.indicatorId === ficha.id && o.level === "seccion" && o.territoryCode.startsWith(snapshot.ineCode));
    const sections = matches.flatMap(match => match.section ? [match.section] : []);
    const section = municipal.length ? undefined
      : sectionObservations.find(o => sections.includes(o.territoryCode))?.territoryCode ?? sections[0];
    const local = section ? sectionObservations.find(o => o.territoryCode === section)
      : municipalObservation(snapshot, ficha.id) ?? (municipal.length ? undefined : sectionObservations[0]);
    const candidates = preferredProfileMatches(matches, section, snapshot, local);
    const found = candidates.length === 1 ? candidates[0].result : undefined;
    const row: CoverageRow = { indicatorId: ficha.id, title: ficha.title, domain: ficha.domain, status: "sin-dato" };
    if (local) row.downloaded = { literal: local.level === "municipio" || section ? local.literal : "Por sección censal", period: local.period, territory: local.level === "seccion" ? `sección ${local.territoryCode}` : local.territoryName };
    if (found) row.inProfile = { title: found.title, value: found.value, unit: found.unit, period: found.period, scale: found.scale };
    if (candidates.length > 1) return { ...row, status: "ambiguo" };
    if (!local) return row;
    row.status = found ? compareWithProfile(ficha, local, found) : local.value === null ? "sin-dato" : "ausente";
    return row;
  });
}

// ── Revisión del Perfil con los datos descargados ───────────────────────────

/** Página de datos a la que va cada bloque del marco (Art. 17 ter, v2.5.0). */
export const REVISION_TOPIC: Record<IndicatorDomain, string> = DOMAIN_LABEL;

/** Indicadores que se llevan al Perfil también por sección censal (página de desigualdad). */
export const SECTION_REVISION_INDICATORS = [
  "adrh-renta-neta-persona", "adrh-bajo-60-mediana", "adrh-gini", "censo-estudios-superiores",
  "censo-extranjera", "ieca-seccion-tasa-desempleo", "ieca-seccion-indice-soledad", "ieca-seccion-pension-mediana",
  "ieca-seccion-alquiler-colectiva",
];

export interface RevisionChange {
  kind: "añadido" | "actualizado" | "conservado" | "por revisar" | "consolidado";
  indicatorId: string;
  title: string;
  scale: string;
  value: string;
  period: string;
  issue?: "ambiguo";
  candidates?: Array<Pick<ProfileResult,"id"|"title"|"value"|"unit"|"period"|"scale"|"source"|"page">>;
  /** Valor del Perfil vigente que se sustituye o se conserva. */
  previous?: { title: string; value: string; period: string; reason: CoverageStatus };
}

const withoutPercent = (literal: string, unit: string) => (unit === "%" ? literal.replace(/\s*%$/, "") : literal);

function resultFrom(snapshot: TerritorialStatisticsSnapshot, ficha: IndicatorFicha, o: TerritorialObservation, id: string): ProfileResult {
  const comparisons = o.level === "municipio" ? COMPARATOR_ORDER.flatMap(level => {
    const c = snapshot.observations.find(x => x.indicatorId === ficha.id && x.level === level && x.period === o.period);
    return c && c.value !== null ? [{ label: COMPARATOR_LABEL(c), value: c.value }] : [];
  }) : [];
  const { text, locator } = sourceLine(snapshot, o.sourceId);
  const cautions = [...ficha.cautions];
  if (o.derived) cautions.push(`${o.derived.method} Valores publicados: ${o.derived.inputs.map(i => `${i.label} ${i.value}`).join("; ")}.`);
  if (o.secret) cautions.push("Dato protegido por secreto estadístico en la fuente.");
  const section = o.level === "seccion";
  return {
    id, title: section ? ficha.title.replace(/ por sección$/, "") : ficha.title,
    value: withoutPercent(o.literal, ficha.unit), unit: ficha.unit, source: text, page: locator, period: o.period,
    caution: cautions.join(" "), topic: section ? "Ejes de desigualdad" : REVISION_TOPIC[ficha.domain],
    scale: section ? `Sección censal ${o.territoryCode}` : "Municipio", temporalContext: "current",
    ...(o.value !== null ? { chartValue: o.value } : {}), ...(comparisons.length ? { comparisons } : {}),
  };
}

/**
 * Las secciones de un mismo indicador comparten rótulo y página. Una revisión anterior
 * pudo sustituir una sola sección con el rótulo del catálogo y dejarla fuera de su
 * fila; se alinea con el rótulo y la página que tiene la mayoría de sus secciones.
 */
function alignSectionLabels(ficha: IndicatorFicha, ids: string[], next: ProfileResult[], changes: RevisionChange[]) {
  const items = ids.map(id => next.findIndex(r => r.id === id)).filter(i => i >= 0);
  if (items.length < 2) return;
  const count = new Map<string, number>();
  for (const i of items) { const k = JSON.stringify([next[i].title, next[i].topic ?? ""]); count.set(k, (count.get(k) ?? 0) + 1); }
  const [best, n] = [...count.entries()].sort((a, b) => b[1] - a[1])[0];
  if (n * 2 <= items.length) return; // sin mayoría clara no se decide
  const [title, topic] = JSON.parse(best) as [string, string];
  for (const i of items) {
    const r = next[i];
    if (r.title === title && (r.topic ?? "") === topic) continue;
    next[i] = { ...r, title, topic: topic || undefined };
    changes.push({ kind: "actualizado", indicatorId: ficha.id, title: ficha.title, scale: r.scale ?? "", value: r.value, period: r.period, previous: { title: r.title, value: r.value, period: r.period, reason: "al-dia" } });
  }
}

/**
 * Resultados de una nueva revisión: los del Perfil vigente más los descargados.
 * Un indicador ausente se añade; uno con dato más reciente o con valor distinto
 * al publicado se sustituye conservando su identificador (y sus vínculos con las
 * conclusiones); en los demás casos se conserva el del Perfil. No toca el texto.
 */
export function mergeTerritorialResults(snapshot: TerritorialStatisticsSnapshot, results: ProfileResult[], catalog: IndicatorFicha[] = TERRITORIAL_INDICATORS): { results: ProfileResult[]; changes: RevisionChange[] } {
  const consolidated = consolidateLegacySectionIncome(results, snapshot.ineCode);
  results = consolidated.results;
  const next = [...results];
  const usedIds = new Set(results.map(result => result.id));
  const changes: RevisionChange[] = [...consolidated.changes];
  const sectionCount = new Set(snapshot.observations
    .filter(o => o.level === "seccion" && o.territoryCode.startsWith(snapshot.ineCode))
    .map(o => o.territoryCode)).size;
  for (const ficha of catalog) {
    const obs = snapshot.observations.filter(o => o.indicatorId === ficha.id &&
      ((o.level === "municipio" && o.territoryCode === snapshot.ineCode) ||
        (o.level === "seccion" && o.territoryCode.startsWith(snapshot.ineCode) &&
          sectionCount > 1 && SECTION_REVISION_INDICATORS.includes(ficha.id))));
    const matches = profileMatches(ficha, results, snapshot.ineCode);
    for (const o of obs) {
      const section = o.level === "seccion" ? o.territoryCode : undefined;
      const canonicalId = territorialResultId(ficha.id, section);
      const candidates = preferredProfileMatches(matches, section, snapshot, o);
      const scale = o.level === "municipio" ? "Municipio" : `Sección censal ${o.territoryCode}`;
      if (candidates.length > 1) {
        changes.push({ kind: "por revisar", indicatorId: ficha.id, title: ficha.title, scale, value: o.literal, period: o.period, issue: "ambiguo", candidates: candidates.map(({result:r})=>({id:r.id,title:r.title,value:r.value,unit:r.unit,period:r.period,scale:r.scale,source:r.source,page:r.page})) });
        continue;
      }
      const found = candidates[0]?.result;
      if (!found) {
        // Una ficha antigua con un ID reservado y otra escala queda intacta.
        let id = canonicalId;
        for (let suffix = 2; usedIds.has(id); suffix++) id = `${canonicalId}:${suffix}`;
        usedIds.add(id);
        next.push(resultFrom(snapshot, ficha, o, id));
        changes.push({ kind: "añadido", indicatorId: ficha.id, title: ficha.title, scale, value: o.literal, period: o.period });
        continue;
      }
      const status = compareWithProfile(ficha, o, found);
      const previous = { title: found.title, value: found.value, period: found.period, reason: status };
      if (status === "actualizable" || status === "revisar-valor") {
        const replacement = resultFrom(snapshot, ficha, o, found.id);
        // Se sustituye el dato, no el rótulo ni la página: así el resultado sigue en la misma
        // fila que las demás secciones del indicador (matriz por sección).
        replacement.title = found.title; replacement.topic = found.topic ?? replacement.topic; replacement.scale = found.scale ?? replacement.scale;
        if (found.supportsConclusions) replacement.supportsConclusions = found.supportsConclusions;
        replacement.caution = `${replacement.caution} ${found.caution?.includes("Registro RC2024 consolidado:") ? found.caution : ""} Sustituye en esta revisión el valor ${found.value} (${found.period || "periodo no declarado"}) del Perfil anterior.`.trim();
        next[next.findIndex(r => r.id === found.id)] = replacement;
        changes.push({ kind: "actualizado", indicatorId: ficha.id, title: ficha.title, scale, value: o.literal, period: o.period, previous });
      } else {
        changes.push({ kind: "conservado", indicatorId: ficha.id, title: ficha.title, scale, value: found.value, period: found.period, previous });
      }
    }
    // Solo se alinea la sección que no tiene otro resultado del mismo indicador: la que dejó un
    // hueco en su fila. Las filas propias del Perfil (mínimo y máximo entre secciones, por ejemplo)
    // repiten una sección que ya está en la fila y se conservan.
    const perSection = new Map<string, number>();
    for (const m of matches) if (m.section) perSection.set(m.section, (perSection.get(m.section) ?? 0) + 1);
    alignSectionLabels(ficha, matches.filter(m => m.section && perSection.get(m.section) === 1).map(m => m.result.id), next, changes);
  }
  return { results: next, changes };
}

// ── Tablas exportables ──────────────────────────────────────────────────────

const csvCell = (v: unknown) => {
  const s = v === undefined || v === null ? "" : String(v);
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (rows: unknown[][]) => "﻿" + rows.map(r => r.map(csvCell).join(";")).join("\r\n") + "\r\n";

/** Todas las observaciones con su procedencia completa. */
export function provenanceCsv(snapshot: TerritorialStatisticsSnapshot): string {
  const head = ["indicador", "denominación en la fuente", "ámbito", "código", "territorio", "periodo", "valor publicado", "unidad", "secreto", "derivado", "proveedor", "tabla o consulta", "título", "serie", "dirección", "consultado"];
  const rows = snapshot.observations.map(o => {
    const s = snapshot.sources.find(x => x.id === o.sourceId);
    return [o.indicatorId, o.label, o.level, o.territoryCode, o.territoryName, o.period, o.literal, o.unit, o.secret ? "sí" : "", o.derived ? o.derived.method : "", s?.provider, s?.table, s?.title, o.seriesCode, s?.url, s?.retrievedAt ?? snapshot.retrievedAt];
  });
  return csv([head, ...rows]);
}

/** Valores por sección censal: una fila por sección, una columna por indicador. */
export function sectionTable(snapshot: TerritorialStatisticsSnapshot, catalog: IndicatorFicha[] = TERRITORIAL_INDICATORS) {
  const sections = [...new Set(snapshot.observations.filter(o => o.level === "seccion").map(o => o.territoryCode))].sort();
  const fichas = catalog.filter(f => snapshot.observations.some(o => o.indicatorId === f.id && o.level === "seccion"));
  const rows = sections.map(code => ({
    code,
    values: fichas.map(f => {
      const o = snapshot.observations.find(x => x.indicatorId === f.id && x.territoryCode === code);
      return o ? { literal: o.literal, period: o.period } : undefined;
    }),
  }));
  return { fichas, rows };
}

export function sectionCsv(snapshot: TerritorialStatisticsSnapshot): string {
  const { fichas, rows } = sectionTable(snapshot);
  const head = ["sección censal", ...fichas.map(f => `${f.title} (${f.unit})`)];
  const periods = ["periodo", ...fichas.map(f => snapshot.observations.find(o => o.indicatorId === f.id && o.level === "seccion")?.period ?? "")];
  return csv([head, periods, ...rows.map(r => [r.code, ...r.values.map(v => v?.literal ?? "")])]);
}

/** Paquete JSON para la próxima revisión, con resultados, procedencia y cobertura. */
export function revisionPackage(snapshot: TerritorialStatisticsSnapshot, profile?: Pick<ExternalHealthProfile, "id" | "title" | "results">) {
  return {
    schema: "compas-territorial-revision-package/v1" as const,
    municipalityId: snapshot.municipalityId,
    municipalityName: snapshot.municipalityName,
    ineCode: snapshot.ineCode,
    snapshotId: snapshot.id,
    retrievedAt: snapshot.retrievedAt,
    catalogVersion: snapshot.catalogVersion,
    againstProfile: profile ? { id: profile.id, title: profile.title } : undefined,
    note: "Material para la próxima revisión del Perfil. No modifica la revisión vigente ni constituye validación.",
    results: revisionResults(snapshot),
    coverage: profileCoverage(snapshot, profile),
    sources: snapshot.sources,
    failures: snapshot.failures,
  };
}

/**
 * Comparadores publicados para los resultados del Perfil que la estadística descargada
 * recoge con el mismo valor y periodo (cotejo «al día»): la provincia y Andalucía, tal como
 * los publica la fuente (Art. 13 bis, Art. 17 quater). Un resultado sin cotejo inequívoco
 * no recibe comparadores. No cambia el Perfil: sirve a las piezas que lo proyectan (19/12/2026).
 */
export function publishedComparators(snapshot: TerritorialStatisticsSnapshot | undefined,
  results: ProfileResult[], catalog: IndicatorFicha[] = TERRITORIAL_INDICATORS): Map<string, Array<{ label: string; value: number }>> {
  const out = new Map<string, Array<{ label: string; value: number }>>();
  if (!snapshot) return out;
  for (const ficha of catalog) {
    if (ficha.reference || !ficha.comparators.length) continue;
    const local = municipalObservation(snapshot, ficha.id);
    if (!local || local.value === null) continue;
    const municipal = preferredProfileMatches(profileMatches(ficha, results, snapshot.ineCode), undefined, snapshot, local);
    if (municipal.length !== 1 || compareWithProfile(ficha, local, municipal[0].result) !== "al-dia") continue;
    const sameUrbanization = ficha.source.kind === "badea" && !!ficha.source.matchDimensions?.length;
    const comparisons = (["provincia", "andalucia"] as const).flatMap(level => {
      const c = snapshot.observations.find(x => x.indicatorId === ficha.id && x.level === level && x.period === local.period);
      return c && c.value !== null ? [{ label: COMPARATOR_LABEL(c) + (sameUrbanization ? ", mismo grado de urbanización" : ""), value: c.value }] : [];
    });
    if (comparisons.length) out.set(municipal[0].result.id, comparisons);
  }
  return out;
}
