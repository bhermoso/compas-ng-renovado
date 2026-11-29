/** Texto de las filas de valores por serie: decimales con coma o punto. */
import type { MeasuredValue } from "../../domain/action-plan-catalog/IndicatorWorksheet";

/** «61,04» o «61.04» → 61.04. Vacío o texto no numérico → undefined. */
export function parseDecimal(text: string): number | undefined {
  const clean = text.trim().replace(/\s/g, "");
  if (!/^-?\d+([.,]\d+)?$/.test(clean)) return undefined;
  return Number(clean.replace(",", "."));
}

const formatDecimal = (n: number | undefined) => n === undefined || Number.isNaN(n) ? "" : String(n).replace(".", ",");

export interface MeasuredValueText {
  series: string; value: string; period: string; source: string; n: string; low: string; high: string;
  /** Composición de la muestra: una línea por banda, «16-19; 12; 15» (banda; hombres; mujeres). */
  sample: string;
  /** Edades que cubre la encuesta: «16-99». */
  ageRange: string;
}

/** «16-19; 12; 15» por línea → celdas. Una línea mal formada invalida todo el texto. */
export function parseSampleCells(text: string): Array<{ ageBand: string; male: number; female: number }> | undefined {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  const cells = lines.map(line => {
    const m = /^([0-9]+(?:-[0-9]+|\+))\s*[;\t]\s*(\d+)\s*[;\t]\s*(\d+)$/.exec(line);
    return m ? { ageBand: m[1], male: Number(m[2]), female: Number(m[3]) } : undefined;
  });
  return cells.every(Boolean) ? cells as Array<{ ageBand: string; male: number; female: number }> : undefined;
}

const parseRange = (text: string) => {
  const m = /^(\d+)\s*-\s*(\d+)$/.exec(text.trim());
  return m && Number(m[1]) <= Number(m[2]) ? { min: Number(m[1]), max: Number(m[2]) } : undefined;
};

export const measuredValueToText = (v: MeasuredValue): MeasuredValueText => ({
  series: v.series, value: formatDecimal(v.value), period: v.period, source: v.source,
  n: v.n === undefined ? "" : String(v.n), low: formatDecimal(v.interval?.low), high: formatDecimal(v.interval?.high),
  sample: (v.sample?.cells ?? []).map(c => `${c.ageBand}; ${c.male}; ${c.female}`).join("\n"),
  ageRange: v.sample?.ageRange ? `${v.sample.ageRange.min}-${v.sample.ageRange.max}` : "",
});

/** Fila válida si el valor es numérico; tamaño entero y límites del intervalo, si se dan, también. */
export function rowToValue(row: MeasuredValueText): MeasuredValue | undefined {
  const value = parseDecimal(row.value);
  if (value === undefined) return undefined;
  const out: MeasuredValue = { series: row.series.trim() || "Total", value, period: row.period.trim(), source: row.source.trim() };
  if (row.n.trim()) {
    if (!/^\d+$/.test(row.n.trim())) return undefined;
    out.n = Number(row.n.trim());
  }
  if (row.low.trim() || row.high.trim()) {
    const low = parseDecimal(row.low), high = parseDecimal(row.high);
    if (low === undefined || high === undefined || low > high) return undefined;
    out.interval = { low, high };
  }
  if (row.sample.trim()) {
    const cells = parseSampleCells(row.sample);
    if (!cells) return undefined;
    const range = row.ageRange.trim() ? parseRange(row.ageRange) : undefined;
    if (row.ageRange.trim() && !range) return undefined;
    out.sample = { cells, ...(range ? { ageRange: range } : {}) };
  }
  return out;
}

