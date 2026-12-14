/**
 * Informe de Evaluación (CONTRACT-EVALUATION §8): un solo modelo para pantalla,
 * Word y PDF. Reúne lo que el expediente ya contiene; las lecturas, las
 * respuestas y las conclusiones son del equipo técnico. No atribuye el cambio a
 * actuaciones (I-EVAL-1) y solo incluye las propuestas elegidas (I-EVAL-5).
 */
import type { PSLCDocumentModel, PSLCDocumentSection } from "../psl-c-export";
import type { PlanDocument } from "../../domain/action-plan-catalog/PlanDocument";
import type { IndicatorWorksheet, MeasuredValue } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import type { AgendaActuation } from "../../domain/agenda/AgendaActuation";
import { agendaActuationsForIndicator } from "../../domain/action-plan-catalog/ActionPlanTraceability";
import { EVALUATION_MOMENT_LABELS, INDICATOR_EVALUATION_STATUS_LABELS, type EvaluationRound } from "../../domain/evaluation";
import { NOT_EVALUABLE_REASON_LABELS, compareIndicator, type SeriesComparison } from "./indicatorComparison";
import { planEvaluationIndicators } from "./planEvaluationIndicators";
import { compareSamples } from "./sampleComparison";

const num = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
const signed = (n: number) => `${n > 0 ? "+" : ""}${num(n)}`;
const esDate = (iso?: string) => iso ? iso.slice(0, 10).split("-").reverse().join("/") : "";
const value = (v?: MeasuredValue) => v ? `${num(v.value)}${v.period ? ` (${v.period})` : ""}${v.n !== undefined ? ` · n = ${v.n}` : ""}${v.interval ? ` · IC ${num(v.interval.low)}–${num(v.interval.high)}` : ""}` : "—";

export interface EvaluationReportInput {
  round: EvaluationRound;
  plan: PlanDocument;
  municipalityName: string;
  worksheets?: readonly IndicatorWorksheet[];
  agendaActuations?: readonly AgendaActuation[];
}

export function buildEvaluationReport({ round, plan, municipalityName, worksheets = [], agendaActuations = [] }: EvaluationReportInput): PSLCDocumentModel {
  const indicators = planEvaluationIndicators(plan, worksheets);
  const comparisons = new Map<string, SeriesComparison[]>(indicators.map(i => [i.link.indicatorWorksheetKey, compareIndicator(i.worksheet, round.cutoffDate, i.direction)]));
  const assessment = (key: string) => round.assessments.find(a => a.worksheetKey === key);
  const objectives = [...new Map(indicators.map(i => [i.link.objectiveCode, i.link.objectiveTitle])).entries()];
  const draft = round.status !== "validated";
  const sections: PSLCDocumentSection[] = [];

  // 2. Preguntas de evaluación
  const questions = plan.evaluationFramework?.evaluationQuestions ?? [];
  sections.push({ title: "Respuesta a las preguntas de evaluación", level: 1, paragraphs: questions.length
    ? questions.flatMap(q => {
      const a = round.questionAnswers?.find(x => x.question === q);
      return [`Pregunta: ${q}`, a?.objectiveCodes.length ? `Objetivos que la responden: ${a.objectiveCodes.join(", ")}.` : "No se han vinculado objetivos a esta pregunta.",
        a?.answer.trim() ? a.answer.trim() : "Sin respuesta."];
    })
    : ["El marco de evaluación del Plan validado no contiene preguntas de evaluación."] });

  // 3. Lectura por objetivo
  sections.push({ title: "Lectura por objetivo", level: 1, paragraphs: [] });
  for (const [code, title] of objectives) {
    const reading = round.objectiveReadings.find(r => r.objectiveCode === code);
    const rows = indicators.filter(i => i.link.objectiveCode === code).flatMap(i => {
      const a = assessment(i.link.indicatorWorksheetKey);
      const status = a?.status ? INDICATOR_EVALUATION_STATUS_LABELS[a.status] : a?.level === "impact" && round.moment === "intermediate" ? "Sin estado (impacto)" : "Sin elegir";
      return (comparisons.get(i.link.indicatorWorksheetKey) ?? []).map(c => [
        a?.indicatorCode ?? i.link.indicatorCode, c.series, value(c.baseline), value(c.period),
        c.change !== undefined ? `${signed(c.change)}${i.unit ? ` ${i.unit}` : ""}` : "—", value(c.target), status,
      ]);
    });
    sections.push({
      title: `${code} · ${title}`, level: 2,
      paragraphs: [
        `Lo que muestran los datos. ${reading?.dataShows.trim() || "Sin redactar."}`,
        ...(reading?.interpretation.trim() ? [`Lo que se interpreta. ${reading.interpretation.trim()}`] : []),
        `Lo que no se puede decir. ${reading?.cannotSay.trim() || "Sin redactar."}`,
      ],
    });
    sections.push({
      title: `Indicadores de ${code}`, level: 2, paragraphs: [],
      kind: "table",
      table: { headers: ["Indicador", "Serie", "Línea base", "Valor del periodo", "Cambio", "Meta", "Estado"], rows,
        nota: "El cambio es el valor del periodo menos la línea base, en la unidad del indicador. El estado lo elige el equipo técnico; no se atribuye el cambio a actuaciones." },
    });
  }

  // 4. Lo que no se ha podido evaluar
  const notEvaluated = indicators.flatMap(i => {
    const a = assessment(i.link.indicatorWorksheetKey);
    const series = comparisons.get(i.link.indicatorWorksheetKey) ?? [];
    const reasons = [...new Set(series.flatMap(c => c.notEvaluable.map(r => NOT_EVALUABLE_REASON_LABELS[r])))];
    if (a?.comparable === false) reasons.push(`No comparable con la línea base: ${a.notComparableReason?.trim() || "sin motivo anotado"}`);
    if (!i.worksheet) reasons.unshift("Sin ficha del indicador");
    if (a?.status !== "not-evaluable" && reasons.length === 0) return [];
    return [`${a?.indicatorCode ?? i.link.indicatorCode}: ${reasons.length ? reasons.join("; ") : "declarado no evaluable por el equipo técnico"}.`];
  });
  sections.push({ title: "Lo que no se ha podido evaluar", level: 1, paragraphs: notEvaluated.length ? notEvaluated : ["Todos los indicadores se han podido evaluar."] });

  // 5. Contexto de implantación: un dato por objetivo, sin atribución (§5)
  sections.push({ title: "Contexto de implantación", level: 1, paragraphs: [
    "Recuento de las actuaciones de la agenda que declaran contribuir a los indicadores de cada objetivo. Es contexto: no explica el estado de los indicadores ni reparte el cambio.",
    ...objectives.map(([code]) => {
      const linked = new Map<string, AgendaActuation>();
      for (const i of indicators.filter(x => x.link.objectiveCode === code)) {
        for (const a of agendaActuationsForIndicator(agendaActuations, i.link.indicatorCode, i.link.indicatorDisplayCode)) linked.set(a.id, a);
      }
      const all = [...linked.values()];
      const done = all.filter(a => a.tracking.status === "finalizada").length;
      const suspended = all.filter(a => a.tracking.status === "suspendida").length;
      return `${code}: ${all.length} ${all.length === 1 ? "actuación acordada" : "actuaciones acordadas"}; ${done} ${done === 1 ? "finalizada" : "finalizadas"}; ${suspended} ${suspended === 1 ? "suspendida" : "suspendidas"}.`;
    }),
  ] });

  // 6. Conclusiones y recomendaciones elegidas (I-EVAL-5)
  const chosen = (round.proposals ?? []).filter(p => p.choice?.decision === "chosen");
  const conclusions = chosen.filter(p => p.kind === "conclusion");
  const recommendations = chosen.filter(p => p.kind === "recommendation");
  sections.push({ title: "Conclusiones y recomendaciones para el ciclo siguiente", level: 1, paragraphs: [
    ...(conclusions.length ? conclusions.map((p, k) => `Conclusión ${k + 1}. ${p.text.trim()}`) : ["No hay conclusiones elegidas."]),
    ...(recommendations.length ? recommendations.map((p, k) => `Recomendación ${k + 1}. ${p.text.trim()}`) : ["No hay recomendaciones elegidas."]),
    "Las decisiones sobre el ciclo siguiente corresponden al Grupo Motor y se registran cuando se toman.",
  ] });

  // 7. Anexo de trazabilidad
  sections.push({
    title: "Anexo. Trazabilidad de los valores", level: 1, paragraphs: [], kind: "table",
    table: {
      headers: ["Indicador", "Serie", "Fuente de la línea base", "Consolidación del periodo", "Fuente del valor del periodo"],
      rows: indicators.flatMap(i => (comparisons.get(i.link.indicatorWorksheetKey) ?? []).map(c => [
        i.link.indicatorDisplayCode ?? i.link.indicatorCode, c.series, c.baseline?.source || "—",
        c.period ? `${c.period.consolidationId} · cerrada el ${esDate(c.period.closedAt)}` : "—", c.period?.source || "—",
      ])),
      nota: `Valores tomados de las fichas de los indicadores; solo consolidaciones revisadas y cerradas hasta el ${esDate(round.cutoffDate)}.`,
    },
  });

  const samParagraphs = indicators.flatMap(i => (comparisons.get(i.link.indicatorWorksheetKey) ?? []).flatMap(c => {
    const sam = compareSamples(round.municipalityId, c.baseline, c.period);
    if (!sam) return [];
    const top = sam.differences.slice(0, 3).map(d => `${d.sex === "male" ? "hombres" : "mujeres"} de ${d.ageBand}, ${signed(d.diffPp)} puntos`).join("; ");
    return [`${i.link.indicatorDisplayCode ?? i.link.indicatorCode} · ${c.series}. Línea base: ${sam.baselineText} Periodo: ${sam.periodText} Mayores diferencias entre las dos muestras: ${top}.${sam.sameAgeRange ? "" : " Las dos encuestas no declaran las mismas edades."}`];
  }));
  if (samParagraphs.length) sections.push({ title: "Composición de las muestras (SAM)", level: 2, paragraphs: [
    "SAM describe cada muestra frente al padrón y señala las diferencias entre las dos mediciones. No califica: la comparabilidad la declara el equipo técnico.",
    ...samParagraphs,
  ] });

  return {
    title: "Informe de Evaluación del Plan Local de Salud",
    subtitle: `${municipalityName} · ${round.label}`,
    portada: [
      `${draft ? "BORRADOR · " : ""}${EVALUATION_MOMENT_LABELS[round.moment]}`,
      `Plan de Acción evaluado: versión validada del ${esDate(round.planGeneratedAt)}.`,
      `Fecha de corte: ${esDate(round.cutoffDate)}. Responsable de la evaluación: ${round.responsible}.`,
      draft ? "Estado: borrador, sin validar." : `Estado: validado por ${round.validatedBy} el ${esDate(round.validatedAt)}.`,
    ],
    producto: "Informe de Evaluación",
    ambito: municipalityName,
    sections,
    fileName: `informe-evaluacion-${round.municipalityId}-${round.cutoffDate}.docx`,
  };
}
