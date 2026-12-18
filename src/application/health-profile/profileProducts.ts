/**
 * Productos derivados del Perfil (18/12/2026): Perfil compacto e infográfico.
 * Reorganizan el mismo Perfil validado (Art. 17 bis): no añaden cifras, cautelas ni afirmaciones.
 * Lo que agrupan o deduplican es presentación: cada valor se muestra tal como lo trae el Perfil.
 */
import type { ProfileResult } from "../../domain/health-profile/ExternalHealthProfile";
import type { ProfileStructure } from "./profileStructure";
import { comparatorsOf, formatComparisonValue } from "./profileDashboard";

/** Dominios en el orden del marco de determinantes sociales (Art. 4 quater), más la voz de la comunidad. */
export const PRODUCT_DOMAINS = [
  { id: "poblacion", label: "Contexto y población", match: /demograf|contexto|poblaci[oó]n|territorio\s*·\s*poblaci/i },
  { id: "desigualdad", label: "Ejes de desigualdad", match: /desigualdad|renta|ingres/i },
  { id: "condiciones", label: "Condiciones de vida", match: /condiciones|vivienda|empleo|educaci/i },
  { id: "servicios", label: "Servicios", match: /servicio|recurso/i },
  { id: "salud", label: "Salud y bienestar", match: /salud|mortalidad|morbilidad|c[aá]ncer|bienestar|epidemiol/i },
  { id: "comunidad", label: "Comunidad y activos", match: /priorizaci|ciudadan|activo|comunidad|participa/i },
] as const;
export type ProductDomainId = typeof PRODUCT_DOMAINS[number]["id"] | "otros";

export const GEO_COLUMNS = [
  { id: "distrito", label: "Distrito", match: /distrito/i },
  { id: "provincia", label: "Provincia", match: /provincia|granada/i },
  { id: "andalucia", label: "Andalucía", match: /andaluc/i },
  { id: "espana", label: "España", match: /espa[ñn]a/i },
] as const;
export type GeoColumnId = typeof GEO_COLUMNS[number]["id"];

export interface ProductRow {
  result: ProfileResult;
  /** Valores de comparación por ámbito, tal como los publica la fuente. */
  geo: Partial<Record<GeoColumnId, number>>;
  /** Fuente abreviada para la tabla; la completa va en el título del elemento. */
  sourceShort: string;
  /** Número de la nota con la cautela del Perfil, si la trae. */
  note?: number;
}
export interface ProductDomain { id: ProductDomainId; label: string; rows: ProductRow[] }

export function domainOf(r: ProfileResult): ProductDomainId {
  // «Territorio · condiciones de vida» pertenece a condiciones aunque nombre el territorio.
  const topic = `${r.topic ?? ""}`;
  if (/condiciones/i.test(topic)) return "condiciones";
  return PRODUCT_DOMAINS.find(d => d.match.test(topic))?.id ?? "otros";
}

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const numeric = (v: string) => Number(v.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", "."));

/** El mismo dato registrado dos veces (mismo indicador, valor y periodo) se muestra una vez. */
export function sameDatum(a: ProfileResult, b: ProfileResult): boolean {
  const titles = norm(a.title) === norm(b.title) || norm(a.title).includes(norm(b.title)) || norm(b.title).includes(norm(a.title));
  return titles && numeric(a.value) === numeric(b.value) && a.period.trim() === b.period.trim();
}

/** «Perfil de Salud Local de Zagra v0.1; [3] INE, tabla 31033» → «INE, tabla 31033». */
export function shortSource(r: ProfileResult): string {
  const parts = r.source.split(/;\s*/).map(p => p.replace(/^\[\d+\]\s*/, "").trim()).filter(p => p && !/^Perfil de Salud Local/i.test(p));
  return (parts.join("; ") || r.source).replace(/\s*·\s*.*$/, "").slice(0, 70);
}

/** Filas por dominio, sin duplicados, con las cautelas como notas numeradas. */
export function productDomains(results: ProfileResult[]): { domains: ProductDomain[]; notes: string[] } {
  const kept: ProfileResult[] = [];
  for (const r of results) {
    if (!r.value?.trim()) continue;
    const i = kept.findIndex(k => sameDatum(k, r));
    // Del mismo dato se conserva el registro con más comparadores publicados.
    if (i < 0) kept.push(r);
    else if (comparatorsOf(r).length > comparatorsOf(kept[i]).length) kept[i] = r;
  }
  const notes: string[] = [];
  const noteOf = (caution: string) => {
    const c = caution.trim();
    if (!c) return undefined;
    const i = notes.indexOf(c);
    if (i >= 0) return i + 1;
    notes.push(c);
    return notes.length;
  };
  const ids: ProductDomainId[] = [...PRODUCT_DOMAINS.map(d => d.id), "otros"];
  const domains = ids.map(id => ({
    id,
    label: id === "otros" ? "Otros indicadores" : PRODUCT_DOMAINS.find(d => d.id === id)!.label,
    rows: kept.filter(r => domainOf(r) === id).map(result => {
      const geo: ProductRow["geo"] = {};
      for (const c of comparatorsOf(result)) {
        const col = GEO_COLUMNS.find(g => g.match.test(c.label));
        if (col && geo[col.id] === undefined) geo[col.id] = c.value;
      }
      const note = noteOf(result.caution);
      return { result, geo, sourceShort: shortSource(result), ...(note ? { note } : {}) };
    }),
  })).filter(d => d.rows.length);
  return { domains, notes };
}

/** Columnas de comparación que tienen al menos un valor. */
export function usedGeoColumns(domains: ProductDomain[]) {
  return GEO_COLUMNS.filter(g => domains.some(d => d.rows.some(r => r.geo[g.id] !== undefined)));
}

export const formatGeo = (v: number | undefined) => v === undefined ? "" : formatComparisonValue(v);

/** Indicadores a los que el Perfil vincula expresamente cada conclusión (nunca inferidos). */
export function conclusionIndicators(results: ProfileResult[], conclusionId: string): ProfileResult[] {
  return results.filter(r => r.supportsConclusions?.includes(conclusionId));
}

/** Recomendaciones que el texto de la conclusión o de la recomendación relaciona entre sí. */
export function recommendationsOf(structure: ProfileStructure, conclusionId: string): string[] {
  const fromRecs = structure.recommendations.filter(r => (r.derivesFrom ?? "").split(/[^A-Z0-9]+/).includes(conclusionId)).map(r => r.id);
  const c = structure.conclusions.find(x => x.id === conclusionId);
  const fromText = c ? [...[c.leadsTo ?? "", ...c.body].join(" ").matchAll(/\bR\d{1,2}\b/g)].map(m => m[0]) : [];
  return [...new Set([...fromRecs, ...fromText])];
}

/** Valor numérico del Perfil para dibujar (chartValue), o el valor publicado si es un número simple. */
export function plotValue(r: ProfileResult): number | undefined {
  if (r.chartValue !== undefined) return r.chartValue;
  const n = numeric(r.value);
  return Number.isFinite(n) ? n : undefined;
}

/** Indicadores con comparación de igual unidad, para el gráfico de puntos: primero los vinculados a conclusiones. */
export function comparableForChart(results: ProfileResult[], max = 10): ProfileResult[] {
  const comparable = results.filter(r => plotValue(r) !== undefined && comparatorsOf(r).length > 0 && /%|años|‰|euros|€/.test(r.unit));
  const seen: ProfileResult[] = [];
  for (const r of comparable) if (!seen.some(s => sameDatum(s, r))) seen.push(r);
  return [...seen].sort((a, b) => Number(!!b.supportsConclusions?.length) - Number(!!a.supportsConclusions?.length)).slice(0, max);
}
