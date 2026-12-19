/**
 * Comparadores de la provincia y Andalucía en las presentaciones de Proceso (decisión del
 * responsable, 19/12/2026: ninguna presentación proyecta un dato comparable sin su comparativa
 * cuando la fuente la publica). Se toman de la estadística territorial descargada en el
 * expediente, solo para resultados cuyo valor y periodo coinciden con lo descargado, y se
 * reproducen como los publica la fuente (Art. 13 bis). El Perfil no cambia.
 */
import type { ExternalHealthProfile, ProfileResult } from "../../domain/health-profile/ExternalHealthProfile";
import type { TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";
import { publishedComparators } from "../territorial-statistics/revisionPackage";

const PROVINCE = /provinc|granada/i;
const ANDALUSIA = /andaluc/i;

export function withPublishedComparators(profile: ExternalHealthProfile | undefined,
  snapshot: TerritorialStatisticsSnapshot | undefined): ExternalHealthProfile | undefined {
  if (!profile || !snapshot || snapshot.municipalityId !== profile.municipalityId) return profile;
  const found = publishedComparators(snapshot, profile.results);
  if (!found.size) return profile;
  const results = profile.results.map((r): ProfileResult => {
    const add = found.get(r.id);
    if (!add) return r;
    const own = r.comparisons ?? (r.comparison ? [r.comparison] : []);
    const missing = add.filter(c => !own.some(o => (PROVINCE.test(c.label) && PROVINCE.test(o.label)) || (ANDALUSIA.test(c.label) && ANDALUSIA.test(o.label))));
    if (!missing.length) return r;
    // Provincia y Andalucía primero; los comparadores propios del Perfil se conservan.
    const comparisons = [...own.filter(o => PROVINCE.test(o.label)), ...missing.filter(c => PROVINCE.test(c.label)),
      ...own.filter(o => ANDALUSIA.test(o.label)), ...missing.filter(c => ANDALUSIA.test(c.label)),
      ...own.filter(o => !PROVINCE.test(o.label) && !ANDALUSIA.test(o.label))];
    const { comparison: _omit, ...rest } = r;
    void _omit;
    return { ...rest, comparisons };
  });
  return { ...profile, results };
}

/** Medida que admite comparación con la provincia y Andalucía (no un recuento, que depende del tamaño del ámbito). */
export function comparableMeasure(r: Pick<ProfileResult, "title" | "unit" | "value">): boolean {
  const text = `${r.unit} ${r.value}`;
  return /%|por cada|tasa|años|€|euros|índice|ratio|media|mediana/i.test(text) ||
    /\b(tasa|media|mediana|índice|prevalencia|porcentaje|proporción|esperanza)\b/i.test(r.title);
}
