/**
 * Cierre del ciclo (CONTRACT-EVALUATION §9): los resultados de una evaluación
 * final validada quedan disponibles para el Perfil del ciclo siguiente como
 * evidencia de cambio, con su procedencia. La evaluación no escribe en el
 * Perfil; el Perfil se elabora fuera de COMPÁS y esta relación es lo que
 * recibe quien lo redacta.
 */
import type { IndicatorWorksheet } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import type { PlanDocument } from "../../domain/action-plan-catalog/PlanDocument";
import { INDICATOR_EVALUATION_STATUS_LABELS, type EvaluationRound } from "../../domain/evaluation";
import { compareIndicator } from "./indicatorComparison";
import { planEvaluationIndicators, planForRound } from "./planEvaluationIndicators";

export interface NextProfileEvidenceItem {
  indicatorCode: string;
  indicatorTitle: string;
  objectiveCode: string;
  series: string;
  unit: string;
  baselineValue: number;
  baselinePeriod: string;
  baselineSource: string;
  periodValue: number;
  period: string;
  periodSource: string;
  change: number;
  status: string;
  /** Procedencia: ronda, revisión y validación. */
  roundId: string;
  roundLabel: string;
  validatedBy: string;
  validatedAt: string;
}

/** Solo evaluaciones finales validadas; de cada momento, la revisión validada más reciente. */
export function nextProfileEvidence(
  rounds: readonly EvaluationRound[],
  validatedPlans: readonly PlanDocument[],
  worksheets: readonly IndicatorWorksheet[] = [],
): NextProfileEvidenceItem[] {
  const finals = rounds.filter(r => r.moment === "final" && r.status === "validated")
    .sort((a, b) => (b.validatedAt ?? "").localeCompare(a.validatedAt ?? ""));
  const latest = finals[0];
  if (!latest) return [];
  const plan = planForRound(latest, validatedPlans);
  if (!plan) return [];
  return planEvaluationIndicators(plan, worksheets).flatMap((i) => {
    const a = latest.assessments.find(x => x.worksheetKey === i.link.indicatorWorksheetKey);
    return compareIndicator(i.worksheet, latest.cutoffDate, i.direction)
      .filter(c => c.baseline && c.period && c.change !== undefined)
      .map(c => ({
        indicatorCode: i.link.indicatorDisplayCode ?? i.link.indicatorCode,
        indicatorTitle: i.link.indicatorTitle,
        objectiveCode: i.link.objectiveCode,
        series: c.series,
        unit: i.unit,
        baselineValue: c.baseline!.value, baselinePeriod: c.baseline!.period, baselineSource: c.baseline!.source,
        periodValue: c.period!.value, period: c.period!.period, periodSource: c.period!.source,
        change: c.change!,
        status: a?.status ? INDICATOR_EVALUATION_STATUS_LABELS[a.status] : "Sin estado",
        roundId: latest.id, roundLabel: latest.label, validatedBy: latest.validatedBy ?? "", validatedAt: latest.validatedAt ?? "",
      }));
  });
}

/** Texto separado por punto y coma, con decimales con coma, para quien redacta el Perfil. */
export function nextProfileEvidenceCsv(items: readonly NextProfileEvidenceItem[]): string {
  const n = (x: number) => String(x).replace(".", ",");
  const q = (s: string) => /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  const header = ["Indicador", "Título", "Objetivo", "Serie", "Unidad", "Línea base", "Periodo base", "Fuente base", "Valor final", "Periodo final", "Fuente final", "Cambio", "Estado", "Evaluación", "Validada por", "Validada el"];
  return [header.join(";"), ...items.map(i => [i.indicatorCode, i.indicatorTitle, i.objectiveCode, i.series, i.unit, n(i.baselineValue), i.baselinePeriod, i.baselineSource,
    n(i.periodValue), i.period, i.periodSource, n(i.change), i.status, i.roundLabel, i.validatedBy, i.validatedAt.slice(0, 10)].map(String).map(q).join(";"))].join("\n");
}
