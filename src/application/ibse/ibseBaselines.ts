/**
 * Líneas de base del Plan de Acción desde el fichero del Monitor IBSE.
 *
 * Por decisión del responsable técnico (28/11/2026), cada indicador lleva dos
 * series que no se mezclan: 16 o más años y menores de 16. Las cifras se
 * calculan sobre los mismos registros válidos que el parser (cuestionario
 * completo y ocho ítems en rango), con el índice en la escala común 0–100 y
 * sobre valores sin redondear. El redondeo es cosa de quien redacta la ficha.
 *
 * Lo que se calcula:
 *   - índice total medio de cada serie;
 *   - diferencia entre mujeres y hombres y entre el grupo de edad de media más
 *     alta y el de media más baja;
 *   - proporción que se sintió tranquila y relajada, y proporción que se sintió
 *     sola, «buena parte del tiempo» o «casi siempre» en la última semana
 *     (valores 3 y 4 de los ítems de frecuencia).
 *
 * El Monitor es una encuesta voluntaria: las cifras describen a quienes
 * respondieron, no a la población.
 */
import { parseIBSECSV } from "./IBSECSVParser";

export type IBSESeriesKey = "plus16" | "under16";

export interface IBSEGroupMean { label: string; n: number; mean: number }
export interface IBSEProportion { count: number; n: number; percent: number }
export interface IBSEProportionBySex extends IBSEProportion { women: IBSEProportion; men: IBSEProportion }

export interface IBSEBaselineSeries {
  key: IBSESeriesKey;
  /** «16 o más años» o «Menores de 16 (13–15 años)», con las edades observadas. */
  label: string;
  n: number;
  meanTotal: number;
  sex: { women: IBSEGroupMean; men: IBSEGroupMean; /** Valor absoluto, en puntos. */ gap: number };
  /** Grupos de edad con respuestas. En menores de 16 hay uno solo y no hay diferencia por edad. */
  ageGroups: IBSEGroupMean[];
  ageGap?: { high: IBSEGroupMean; low: IBSEGroupMean; gap: number };
  calm: IBSEProportionBySex;
  lonely: IBSEProportionBySex;
}

export interface IBSEBaselines {
  series: IBSEBaselineSeries[];
  /** Registros válidos sin edad utilizable: no entran en ninguna serie. */
  withoutAge: number;
}

const PLUS16_AGE_GROUPS: ReadonlyArray<{ label: string; min: number; max: number }> = [
  { label: "16–24", min: 16, max: 24 },
  { label: "25–44", min: 25, max: 44 },
  { label: "45–64", min: 45, max: 64 },
  { label: "65 o más", min: 65, max: Infinity },
];

/** «Buena parte del tiempo» (3) o «casi siempre» (4). */
const OFTEN = (x: number | undefined) => x === 3 || x === 4;

interface Row { age: number; sex: "female" | "male" | undefined; total: number; calm?: number; lonely?: number }

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const groupMean = (label: string, rows: Row[]): IBSEGroupMean => ({ label, n: rows.length, mean: rows.length ? mean(rows.map(r => r.total)) : NaN });
const proportion = (rows: Row[], pick: (r: Row) => number | undefined): IBSEProportion => {
  const count = rows.filter(r => OFTEN(pick(r))).length;
  return { count, n: rows.length, percent: rows.length ? (count / rows.length) * 100 : NaN };
};
const bySex = (rows: Row[], pick: (r: Row) => number | undefined): IBSEProportionBySex => ({
  ...proportion(rows, pick),
  women: proportion(rows.filter(r => r.sex === "female"), pick),
  men: proportion(rows.filter(r => r.sex === "male"), pick),
});

function series(key: IBSESeriesKey, rows: Row[]): IBSEBaselineSeries | undefined {
  if (rows.length === 0) return undefined;
  const ages = rows.map(r => r.age);
  const minAge = Math.min(...ages), maxAge = Math.max(...ages);
  const label = key === "plus16" ? "16 o más años" : `Menores de 16 (${minAge}–${maxAge} años)`;
  const women = groupMean("Mujeres", rows.filter(r => r.sex === "female"));
  const men = groupMean("Hombres", rows.filter(r => r.sex === "male"));
  const ageGroups = key === "plus16"
    ? PLUS16_AGE_GROUPS.map(g => groupMean(g.label, rows.filter(r => r.age >= g.min && r.age <= g.max))).filter(g => g.n > 0)
    : [groupMean(`${minAge}–${maxAge}`, rows)];
  let ageGap: IBSEBaselineSeries["ageGap"];
  if (ageGroups.length > 1) {
    const sorted = [...ageGroups].sort((a, b) => b.mean - a.mean);
    const high = sorted[0], low = sorted[sorted.length - 1];
    ageGap = { high, low, gap: high.mean - low.mean };
  }
  return {
    key, label, n: rows.length, meanTotal: mean(rows.map(r => r.total)),
    sex: { women, men, gap: Math.abs(women.mean - men.mean) },
    ageGroups, ...(ageGap ? { ageGap } : {}),
    calm: bySex(rows, r => r.calm),
    lonely: bySex(rows, r => r.lonely),
  };
}

/**
 * Calcula las dos series desde el CSV del Monitor (con los ocho ítems, `sexo` y
 * `edad`). Devuelve `undefined` si el fichero no trae ítems o edad.
 */
export function computeIBSEBaselines(csvText: string, options?: { surveyYear?: number }): IBSEBaselines | undefined {
  const parsed = parseIBSECSV(csvText, {
    ageBands: [], collectAdjustmentRows: true,
    ...(options?.surveyYear ? { surveyYear: options.surveyYear } : {}),
  });
  const adjustment = parsed.adjustmentRows ?? [];
  if (adjustment.length === 0 || adjustment.some(r => !r.items)) return undefined;
  let withoutAge = 0;
  const rows: Row[] = [];
  for (const r of adjustment) {
    const age = /^\d+$/.test(r.age) ? Number(r.age) : NaN;
    if (!Number.isInteger(age) || age > 120) { withoutAge++; continue; }
    rows.push({
      age,
      sex: r.sex === "2" ? "female" : r.sex === "1" ? "male" : undefined,
      total: r.values.meanTotal,
      calm: r.items?.ibse_tranquilo,
      lonely: r.items?.ibse_solo,
    });
  }
  const out = [series("plus16", rows.filter(r => r.age >= 16)), series("under16", rows.filter(r => r.age < 16))]
    .filter((s): s is IBSEBaselineSeries => s !== undefined);
  if (out.length === 0) return undefined;
  return { series: out, withoutAge };
}
