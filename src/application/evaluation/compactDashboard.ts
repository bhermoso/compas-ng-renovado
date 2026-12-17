import type { PlanDocument } from "../../domain/action-plan-catalog/PlanDocument";
import type { IndicatorWorksheet, MeasuredValue } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import { INDICATOR_EVALUATION_STATUS_LABELS, type EvaluationRound, type IndicatorEvaluationStatus } from "../../domain/evaluation";
import { compareIndicator, DEFAULT_SERIES } from "./indicatorComparison";
import { planEvaluationIndicators } from "./planEvaluationIndicators";

export interface DashboardRow {
  code: string;
  line: string;
  block: string;
  indicator: string;
  baseline: string;
  latest: string;
  change: string;
  state: string;
  status?: IndicatorEvaluationStatus;
}

export const DASHBOARD_TITLE = "Cuadro de mando integral";
export const DASHBOARD_NOTE = "Solo datos revisados y cerrados. El estado procede de la evaluación validada; sin datos no se imputa un valor ni se asigna un resultado. Las fichas contienen las definiciones, fuentes y series completas.";
const dateText = (date: string) => date.slice(0,10).split("-").reverse().join("/");
const num = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
const valueText = (v: MeasuredValue | undefined, unit: string) => v ? `${num(v.value)}${unit === "%" ? " %" : unit ? " " + unit : ""} · ${v.period}` : "—";

export function buildCompactDashboard(plan: PlanDocument, worksheets: readonly IndicatorWorksheet[], rounds: readonly EvaluationRound[], date: string) {
  const cutoffNow = date.slice(0,10);
  const round = rounds.filter(r => r.municipalityId === plan.municipalityId && r.planGeneratedAt === plan.generatedAt && r.status === "validated" && r.cutoffDate <= cutoffNow)
    .sort((a,b) => b.cutoffDate.localeCompare(a.cutoffDate) || (b.validatedAt ?? "").localeCompare(a.validatedAt ?? ""))[0];
  const cutoff = round?.cutoffDate ?? cutoffNow;
  const rows: DashboardRow[] = planEvaluationIndicators(plan, worksheets).map(({link,worksheet,direction,unit}) => {
    const compatible = worksheet?.context.moduleVersion === link.moduleVersion ? worksheet : undefined;
    const series = compareIndicator(compatible, cutoff, direction);
    const total = series.find(s => s.series === DEFAULT_SERIES) ?? (series.length === 1 ? series[0] : undefined);
    const assessment = round?.assessments.find(a => a.worksheetKey === link.indicatorWorksheetKey);
    const status = assessment?.status;
    const hasBaseline = series.some(s => s.baseline);
    const hasLatest = series.some(s => s.period);
    return {
      code: link.indicatorDisplayCode ?? link.indicatorCode,
      line: link.moduleTitle, block: link.thematicBlock ?? link.generalObjective, indicator: link.indicatorTitle,
      baseline: total ? valueText(total.baseline, unit) : hasBaseline ? "Por series" : "—",
      latest: total ? valueText(total.period, unit) : hasLatest ? "Por series" : "—",
      change: total?.change !== undefined && assessment?.comparable === true && status !== "not-evaluable" ? `${total.change > 0 ? "+" : ""}${num(total.change)}${unit === "%" ? " pp" : unit ? " " + unit : ""}` : "—",
      state: status ? INDICATOR_EVALUATION_STATUS_LABELS[status] : hasBaseline && hasLatest ? "Sin evaluación" : "Sin medición comparable",
      ...(status ? {status} : {}),
    };
  });
  return { rows, caption: round ? `${round.label} · corte ${dateText(cutoff)}` : `Datos a ${dateText(cutoff)} · sin evaluación validada` };
}
