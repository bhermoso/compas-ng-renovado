/**
 * Comparación de un indicador entre su línea base y el periodo evaluado
 * (CONTRACT-EVALUATION §3). Calcula la diferencia y su relación con la meta;
 * no decide si el cambio es suficiente ni elige el estado (I-EVAL-3).
 */
import type { IndicatorWorksheet, MeasuredValue, WorksheetConsolidation } from "../../domain/action-plan-catalog/IndicatorWorksheet";

export const DEFAULT_SERIES = "Total";

export type NotEvaluableReason = "no-baseline" | "no-closed-data";

export const NOT_EVALUABLE_REASON_LABELS: Record<NotEvaluableReason, string> = {
  "no-baseline": "Sin tiempo cero: la ficha no tiene línea base para esta serie",
  "no-closed-data": "Sin dato cerrado: no hay consolidación revisada hasta la fecha de corte",
};

export interface SeriesComparison {
  series: string;
  baseline?: MeasuredValue;
  /** Valor de la última consolidación revisada y cerrada hasta la fecha de corte. */
  period?: MeasuredValue & { consolidationId: string; closedAt: string };
  /** Hay consolidaciones pendientes o provisionales: el dato de ese periodo no está cerrado. */
  hasUnclosedData: boolean;
  /** Valor del periodo menos línea base, sin redondear, en la unidad del indicador. */
  change?: number;
  target?: MeasuredValue;
  /** Meta menos valor del periodo. */
  distanceToTarget?: number;
  /** Si el valor del periodo alcanza la meta según el sentido del indicador. Es un hecho numérico, no el estado. */
  targetReachedByValue?: boolean;
  notEvaluable: NotEvaluableReason[];
}

const seriesOf = (v: MeasuredValue) => v.series.trim() || DEFAULT_SERIES;

function closedConsolidations(worksheet: IndicatorWorksheet, cutoffDate: string): Array<WorksheetConsolidation & { closedAt: string }> {
  return worksheet.consolidations
    .filter((c): c is WorksheetConsolidation & { closedAt: string } =>
      c.status === "reviewed" && typeof c.closedAt === "string" && c.closedAt !== "" && c.closedAt <= cutoffDate)
    .sort((a, b) => a.closedAt.localeCompare(b.closedAt));
}

/**
 * Una comparación por serie: las que tienen línea base, meta o valor medido.
 * `direction` es el sentido del indicador en el catálogo.
 */
export function compareIndicator(
  worksheet: IndicatorWorksheet | undefined,
  cutoffDate: string,
  direction: "ascending" | "descending" = "ascending",
): SeriesComparison[] {
  if (!worksheet) return [{ series: DEFAULT_SERIES, hasUnclosedData: false, notEvaluable: ["no-baseline", "no-closed-data"] }];
  const closed = closedConsolidations(worksheet, cutoffDate);
  const hasUnclosedData = worksheet.consolidations.some(c => c.status === "pending" || c.status === "provisional");
  const names = new Set<string>([
    ...(worksheet.baselineValues ?? []).map(seriesOf),
    ...(worksheet.targetValues ?? []).map(seriesOf),
    ...worksheet.consolidations.flatMap(c => (c.measuredValues ?? []).map(seriesOf)),
  ]);
  if (names.size === 0) names.add(DEFAULT_SERIES);
  return [...names].map((series) => {
    const baseline = (worksheet.baselineValues ?? []).find(v => seriesOf(v) === series);
    const target = (worksheet.targetValues ?? []).find(v => seriesOf(v) === series);
    let period: SeriesComparison["period"];
    for (const c of closed) {
      const value = (c.measuredValues ?? []).find(v => seriesOf(v) === series);
      if (value) period = { ...value, consolidationId: c.id, closedAt: c.closedAt };
    }
    const notEvaluable: NotEvaluableReason[] = [];
    if (!baseline) notEvaluable.push("no-baseline");
    if (!period) notEvaluable.push("no-closed-data");
    const out: SeriesComparison = { series, hasUnclosedData, notEvaluable };
    if (baseline) out.baseline = baseline;
    if (period) out.period = period;
    if (target) out.target = target;
    if (baseline && period) out.change = period.value - baseline.value;
    if (target && period) {
      out.distanceToTarget = target.value - period.value;
      out.targetReachedByValue = direction === "ascending" ? period.value >= target.value : period.value <= target.value;
    }
    return out;
  });
}
