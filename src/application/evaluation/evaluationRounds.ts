/**
 * Reglas de una ronda de evaluación (CONTRACT-EVALUATION §3, §4, §7 y §11).
 * COMPÁS restringe los estados cuando un hecho lo impone (sin tiempo cero, sin
 * dato cerrado, sin comparabilidad, impacto en una evaluación intermedia); el
 * resto lo decide el equipo técnico.
 */
import type { EvaluationRound, IndicatorAssessment, IndicatorEvaluationStatus } from "../../domain/evaluation";
import { INDICATOR_EVALUATION_STATUS_LABELS } from "../../domain/evaluation";
import type { SeriesComparison } from "./indicatorComparison";

const ALL_STATUSES = Object.keys(INDICATOR_EVALUATION_STATUS_LABELS) as IndicatorEvaluationStatus[];

/** Un indicador es comparable en lo numérico si al menos una serie tiene línea base y dato cerrado. */
export function hasEvaluableSeries(comparisons: readonly SeriesComparison[]): boolean {
  return comparisons.some(c => c.notEvaluable.length === 0);
}

/**
 * Estados que admite un indicador en esta ronda. Vacío: no recibe estado
 * (impacto en una evaluación intermedia, I-EVAL-4).
 */
export function allowedStatuses(
  round: Pick<EvaluationRound, "moment">,
  assessment: Pick<IndicatorAssessment, "level" | "comparable">,
  comparisons: readonly SeriesComparison[],
): IndicatorEvaluationStatus[] {
  if (assessment.level === "impact" && round.moment === "intermediate") return [];
  if (!hasEvaluableSeries(comparisons) || assessment.comparable === false) return ["not-evaluable"];
  return ALL_STATUSES;
}

export interface RoundProblem { indicatorCode?: string; objectiveCode?: string; message: string }

/** Lo que falta o sobra para validar la ronda. Una lista vacía permite validarla. */
export function roundProblems(
  round: EvaluationRound,
  comparisonsByWorksheet: ReadonlyMap<string, readonly SeriesComparison[]>,
  /** Preguntas del marco de evaluación del Plan validado. */
  questions: readonly string[] = [],
  /** Indicadores del Plan validado (`indicatorWorksheetKey` y código): ninguno queda sin valorar. */
  planIndicators: ReadonlyArray<{ worksheetKey: string; code: string }> = [],
): RoundProblem[] {
  const problems: RoundProblem[] = [];
  for (const i of planIndicators) {
    if (!round.assessments.some(a => a.worksheetKey === i.worksheetKey)) problems.push({ indicatorCode: i.code, message: `${i.code}: el indicador forma parte del Plan de Acción y no está en esta evaluación.` });
  }
  for (const question of questions) {
    const answer = round.questionAnswers?.find(a => a.question === question);
    if (!answer?.answer.trim()) problems.push({ message: `Falta contestar la pregunta «${question}».` });
  }
  const unresolved = (round.proposals ?? []).filter(p => !p.choice);
  if (unresolved.length) problems.push({ message: unresolved.length === 1 ? "Queda 1 conclusión o recomendación sin elegir ni descartar." : `Quedan ${unresolved.length} conclusiones o recomendaciones sin elegir ni descartar.` });
  if (!round.cutoffDate) problems.push({ message: "Falta la fecha de corte." });
  if (!round.responsible.trim()) problems.push({ message: "Falta el responsable de la evaluación." });
  for (const a of round.assessments) {
    const comparisons = comparisonsByWorksheet.get(a.worksheetKey) ?? [];
    const allowed = allowedStatuses(round, a, comparisons);
    const code = a.indicatorCode;
    if (allowed.length === 0) {
      if (a.status) problems.push({ indicatorCode: code, message: `${code}: un indicador de impacto no recibe estado en una evaluación intermedia.` });
      continue;
    }
    if (hasEvaluableSeries(comparisons) && a.comparable === undefined) {
      problems.push({ indicatorCode: code, message: `${code}: falta declarar si la medición es comparable con la línea base.` });
    }
    if (a.comparable === false && !a.notComparableReason?.trim()) {
      problems.push({ indicatorCode: code, message: `${code}: falta el motivo por el que no es comparable.` });
    }
    if (!a.status) problems.push({ indicatorCode: code, message: `${code}: falta el estado.` });
    else if (!allowed.includes(a.status)) {
      problems.push({ indicatorCode: code, message: `${code}: «${INDICATOR_EVALUATION_STATUS_LABELS[a.status]}» no cabe; solo «No evaluable».` });
    }
  }
  const objectives = [...new Set(round.assessments.map(a => a.objectiveCode))];
  for (const objectiveCode of objectives) {
    const reading = round.objectiveReadings.find(r => r.objectiveCode === objectiveCode);
    if (!reading || !reading.dataShows.trim() || !reading.cannotSay.trim()) {
      problems.push({ objectiveCode, message: `${objectiveCode}: falta la lectura del objetivo (lo que muestran los datos y lo que no se puede decir).` });
    }
  }
  return problems;
}

export type RoundEdit = { ok: true; round: EvaluationRound } | { ok: false; message: string };

/** Una ronda validada es inmutable; un cambio exige una revisión nueva (I-EVAL-6). */
export function editRound(round: EvaluationRound, change: (draft: EvaluationRound) => EvaluationRound, now: string): RoundEdit {
  if (round.status === "validated") return { ok: false, message: "La evaluación está validada: un cambio exige una revisión nueva." };
  return { ok: true, round: { ...change(structuredClone(round)), status: "draft", updatedAt: now } };
}

/** Validación humana, con autoría y fecha. Solo si no hay problemas. */
export function validateRound(
  round: EvaluationRound,
  comparisonsByWorksheet: ReadonlyMap<string, readonly SeriesComparison[]>,
  by: string,
  at: string,
  questions: readonly string[] = [],
  planIndicators: ReadonlyArray<{ worksheetKey: string; code: string }> = [],
): RoundEdit {
  if (round.status === "validated") return { ok: false, message: "La evaluación ya está validada." };
  if (!by.trim()) return { ok: false, message: "Falta quién valida." };
  const problems = roundProblems(round, comparisonsByWorksheet, questions, planIndicators);
  if (problems.length) return { ok: false, message: problems.map(p => p.message).join(" ") };
  return { ok: true, round: { ...structuredClone(round), status: "validated", validatedBy: by, validatedAt: at, updatedAt: at } };
}

/** Elegir o descartar una conclusión o recomendación, con autoría y fecha (§6). */
export function chooseProposal(round: EvaluationRound, id: string, decision: "chosen" | "discarded", by: string, at: string): RoundEdit {
  if (!by.trim()) return { ok: false, message: "Falta quién elige." };
  return editRound(round, d => ({ ...d, proposals: (d.proposals ?? []).map(p => p.id === id ? { ...p, choice: { decision, by, at } } : p) }), at);
}

/** Revisión nueva de una ronda validada: borrador con las mismas valoraciones y lecturas. */
export function reviseRound(round: EvaluationRound, id: string, now: string): EvaluationRound {
  const copy = structuredClone(round);
  delete copy.validatedBy;
  delete copy.validatedAt;
  return { ...copy, id, status: "draft", createdAt: now, updatedAt: now };
}
