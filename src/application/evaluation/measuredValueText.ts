/** Texto de las filas de valores por serie: decimales con coma o punto. */
import type { MeasuredValue } from "../../domain/action-plan-catalog/IndicatorWorksheet";

/** «61,04» o «61.04» → 61.04. Vacío o texto no numérico → undefined. */
export function parseDecimal(text: string): number | undefined {
  const clean = text.trim().replace(/\s/g, "");
  if (!/^-?\d+([.,]\d+)?$/.test(clean)) return undefined;
  return Number(clean.replace(",", "."));
}

const formatDecimal = (n: number | undefined) => n === undefined || Number.isNaN(n) ? "" : String(n).replace(".", ",");

export interface MeasuredValueText { series: string; value: string; period: string; source: string; n: string; low: string; high: string }

export const measuredValueToText = (v: MeasuredValue): MeasuredValueText => ({
  series: v.series, value: formatDecimal(v.value), period: v.period, source: v.source,
  n: v.n === undefined ? "" : String(v.n), low: formatDecimal(v.interval?.low), high: formatDecimal(v.interval?.high),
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
  return out;
}

