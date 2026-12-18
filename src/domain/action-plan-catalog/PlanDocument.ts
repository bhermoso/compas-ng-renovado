import type { CatalogIndicatorTemplate } from "./ActionPlanCatalog";
import type { DefinitiveActionPlanModuleProjection } from "./DefinitiveActionPlanProjection";
import { pendingPreparationDecisionCount, resolvedPlanDecisionText } from "./DefinitiveActionPlanProjection";
import type { PLSEvaluationFramework, UnaddressedNeed } from "../health-plan";
import {
 compareActionPlanNotation,
 evaluationFrameworkStatus,
 hasCompleteEvaluationFramework,
 normaliseEvaluationFramework,
 normaliseUnaddressedNeedsForPlan,
 thematicBlockNameFor,
} from "./PlanPreparationDraft";
import { buildActionPlanTraceability, type ActionPlanTraceabilityLink } from "./ActionPlanTraceability";
import type { IndicatorWorksheet } from "./IndicatorWorksheet";
import type { AgendaActuation } from "../agenda/AgendaActuation";
import type { EvaluationRound } from "../evaluation";
import type { ProfilePlanLinkDetail } from "../../application/action-plan/profilePlanLinks";

export interface PlanDocumentOptions {
 unaddressedNeeds?: UnaddressedNeed[];
 evaluationFramework?: PLSEvaluationFramework;
 worksheets?: IndicatorWorksheet[];
 /** Actuaciones de la agenda: la trazabilidad lee las que declaran contribuir a cada indicador. */
 agendaActuations?: readonly AgendaActuation[];
 profilePlanLinks?: ProfilePlanLinkDetail[];
 /** Uso interno: estado del marco de evaluación de cada línea. */
 lineEvaluationFrameworks?: PlanLineEvaluationFramework[];
}

/** Si cada línea tiene completo su marco de evaluación (preguntas, momentos, responsable, línea base). */
export interface PlanLineEvaluationFramework { moduleId: string; moduleTitle: string; complete: boolean }

/** Encabezado del objetivo estratégico que cubre todo el Plan (no una línea). Sus párrafos no forman parte de la estructura de líneas. */
export const PLAN_STRATEGIC_HEADING = "Objetivo estratégico del Plan";

export interface PlanDocument {
 schemaVersion: 1;
 municipalityId: string;
 generatedAt: string;
 status: "draft" | "validated";
 validatedBy?: string;
 /** Decisión vigente en la que se basó la versión guardada. */
 prioritySelectionId?: string;
 moduleVersions?: {moduleId: string; version: string}[];
 unaddressedNeeds?: UnaddressedNeed[];
 evaluationFramework?: PLSEvaluationFramework;
 /** Marco de evaluación de cada línea, desde el 29/11/2026. */
 lineEvaluationFrameworks?: PlanLineEvaluationFramework[];
 traceabilityLinks?: ActionPlanTraceabilityLink[];
 profilePlanLinks?: ProfilePlanLinkDetail[];
 paragraphs: { text: string; heading?: boolean }[];
}

export type PlanDocumentPLSReadinessGate = "G-PLS-7" | "G-PLS-10";
export interface PlanDocumentPLSReadinessViolation {
 gate: PlanDocumentPLSReadinessGate;
 message: string;
}

/**
 * Marco de evaluación de todo el Plan: reúne el de cada línea sin descartar
 * ninguno (decisión del responsable, 29/11/2026: nada del Plan de Acción queda
 * sin evaluar). Preguntas y momentos se suman sin repetir; responsables y notas
 * de línea base se identifican por línea cuando hay más de una.
 */
export function mergeLineEvaluationFrameworks(lines: ReadonlyArray<{ title: string; framework?: PLSEvaluationFramework }>): PLSEvaluationFramework | undefined {
 const withFramework = lines.map(l => ({ title: l.title, framework: normaliseEvaluationFramework(l.framework) }))
  .filter((l): l is { title: string; framework: PLSEvaluationFramework } => l.framework !== undefined);
 if (withFramework.length === 0) return undefined;
 if (withFramework.length === 1) return withFramework[0].framework;
 const unique = (xs: string[]) => [...new Set(xs)];
 const labelled = (pick: (f: PLSEvaluationFramework) => string) =>
  withFramework.filter(l => pick(l.framework)).map(l => `${l.title}: ${pick(l.framework)}`).join(" · ");
 return {
  evaluationQuestions: unique(withFramework.flatMap(l => l.framework.evaluationQuestions)),
  evaluationMoments: unique(withFramework.flatMap(l => l.framework.evaluationMoments)),
  evaluationResponsible: labelled(f => f.evaluationResponsible),
  baselineNote: labelled(f => f.baselineNote),
  ...(withFramework.some(l => l.framework.objectiveChoices) ? { objectiveChoices: Object.assign({}, ...withFramework.map(l => l.framework.objectiveChoices ?? {})) } : {}),
 };
}

/** Objetivos específicos incluidos de una línea: los que reciben menús en el marco de evaluación. */
export function objectiveCodes(rows: DefinitiveActionPlanModuleProjection["rows"]): string[] {
 return rows.map(row => row.specific.code);
}

function optionsFromDrafts(active: DefinitiveActionPlanModuleProjection[]): PlanDocumentOptions {
 const drafts = active.map((item) => item.draft).filter(Boolean);
 const evaluationFramework = mergeLineEvaluationFrameworks(active.map(({ module, draft }) => ({ title: module.title, framework: draft?.evaluationFramework })));
 return {
  unaddressedNeeds: drafts.find((draft) => draft?.unaddressedNeeds !== undefined)?.unaddressedNeeds,
  ...(evaluationFramework ? { evaluationFramework } : {}),
  lineEvaluationFrameworks: active.map(({ module, draft, rows }) => ({ moduleId: module.id, moduleTitle: module.title, complete: hasCompleteEvaluationFramework(draft?.evaluationFramework, objectiveCodes(rows)) })),
 };
}

export function buildPlanDocument(
 municipalityId: string,
 active: DefinitiveActionPlanModuleProjection[],
 generatedAt: string,
 options: PlanDocumentOptions = {}
): PlanDocument {
 if (active.some(({module, draft}) => draft && (draft.municipalityId !== municipalityId || draft.moduleId !== module.id || draft.version !== module.version))) {
  throw new Error("La referencia del borrador ha cambiado. Revisa su compatibilidad antes de exportar.");
 }
 const paragraphs: PlanDocument["paragraphs"] = [];
 for (const { module, moduleDecision, rows } of active) {
  if (!rows.length) continue;
  paragraphs.push(
   {text:module.title,heading:true},
   ...(module.strategicObjective.trim() ? [{text:"Objetivo estratégico: "+resolvedPlanDecisionText(moduleDecision,module.strategicObjective)}] : [])
  );
  if (module.strategicObjectiveProvenance?.repertoire) paragraphs.push({text: module.strategicObjectiveProvenance.source});
  const groups = new Map<string, typeof rows>();
  for (const row of rows) groups.set(row.general.code, [...(groups.get(row.general.code) ?? []), row]);
  for (const general of module.generalObjectives) {
   const group = groups.get(general.code);
   if (!group) continue;
   const first = group[0];
   const blockName = thematicBlockNameFor(first.general.code, module);
   const generalText = "Objetivo general · "+(first.general.displayCode ?? first.general.code)+" · "+resolvedPlanDecisionText(first.generalDecision,first.general.title);
   paragraphs.push(
    ...(blockName ? [{text:"Bloque temático · "+blockName,heading:true},{text:generalText}] : [{text:generalText,heading:true}]),
    ...(!first.generalDecision || first.generalDecision.status === "pending" ? [{text:"Bloque pendiente de revisión."}] : [])
   );
   if (general.provenance?.repertoire) paragraphs.push({text: general.provenance.source});
   const orderedGroup = [...group].sort((left, right) =>
    compareActionPlanNotation(left.specific.displayCode ?? left.specific.code, right.specific.displayCode ?? right.specific.code)
   );
   for (const row of orderedGroup) {
    paragraphs.push({text:"Objetivo específico · "+(row.specific.displayCode ?? row.specific.code)+" · "+resolvedPlanDecisionText(row.objectiveDecision,row.specific.title)});
    paragraphs.push({text:row.indicatorIncluded ? "Indicador · "+(row.specific.indicator.displayCode ?? row.specific.indicator.code)+" · "+resolvedPlanDecisionText(row.indicatorDecision,row.specific.indicator.title) : "Indicador no incorporado."});
    // Cómo se mide en el municipio (15/12/2026): el indicador es literal de su fuente (§14.6) y su
    // ficha de medida dice con qué instrumento, en qué población, cuándo y quién recoge el dato.
    const measure = row.indicatorIncluded ? row.specific.indicator.measureReference : undefined;
    if (measure) paragraphs.push({text: municipalMeasureText(measure)});
    if (row.specific.provenance?.repertoire || (row.indicatorIncluded && row.specific.indicator.provenance?.repertoire)) {
     const references = [row.specific.provenance?.source, row.indicatorIncluded ? row.specific.indicator.provenance?.source : undefined].filter(Boolean);
     paragraphs.push({text: references.join(" · ")});
    }
   }
  }
 }
 const draftOptions = optionsFromDrafts(active);
 const unaddressedNeeds = normaliseUnaddressedNeedsForPlan(options.unaddressedNeeds ?? draftOptions.unaddressedNeeds);
 const evaluationFramework = normaliseEvaluationFramework(options.evaluationFramework ?? draftOptions.evaluationFramework);
 const lineEvaluationFrameworks = draftOptions.lineEvaluationFrameworks;
 const traceabilityLinks = buildActionPlanTraceability(municipalityId, active, options.worksheets, options.agendaActuations);
 return {
  schemaVersion: 1,
  municipalityId,
  generatedAt,
  status: "draft",
  moduleVersions: active.map(({module}) => ({moduleId: module.id, version: module.version})),
  ...(unaddressedNeeds !== undefined ? { unaddressedNeeds } : {}),
  ...(evaluationFramework !== undefined ? { evaluationFramework } : {}),
  ...(lineEvaluationFrameworks?.length ? { lineEvaluationFrameworks } : {}),
  ...(traceabilityLinks.length > 0 ? { traceabilityLinks } : {}),
  ...(options.profilePlanLinks?.length ? { profilePlanLinks: options.profilePlanLinks } : {}),
  paragraphs,
 };
}
export function validatePlanDocument(
 municipalityId: string,
 active: DefinitiveActionPlanModuleProjection[],
 name: string,
 date: string,
 options: PlanDocumentOptions = {}
): PlanDocument {
 if (!name.trim()) throw new Error("Indica quién realiza la validación técnica.");
 if (active.some(x=>pendingPreparationDecisionCount(x.module,x.draft)>0)) throw new Error("Resuelve los elementos pendientes antes de validar.");
 for (const {module,draft} of active) {
  if (draft && draft.version !== module.version) throw new Error("La referencia del borrador ha cambiado. Revisa su versión antes de validar.");
  if (Object.values(draft?.decisions??{}).some(d=>d.status==="modified"&&!d.text?.trim())) throw new Error("Completa las redacciones modificadas vacías.");
 }
 const withoutFramework = active.map(({module,draft,rows}) => ({ title: module.title, status: evaluationFrameworkStatus(draft?.evaluationFramework, objectiveCodes(rows)) })).filter(x => x.status.state !== "complete");
 if (withoutFramework.length) throw new Error(
  `Completa el marco de evaluación antes de validar: ${withoutFramework.map(x => `«${x.title}» (falta ${x.status.missing.join(", ")})`).join("; ")}. Se completa en «Líneas e indicadores», en cada línea, «Marco de evaluación de la línea».`
 );
 const doc = buildPlanDocument(municipalityId,active,date,options);
 if (!doc.paragraphs.length) throw new Error("Incluye objetivos antes de validar.");
 return {...doc,status:"validated",validatedBy:name.trim()};
}
export function latestValidatedPlan(documents: PlanDocument[], municipalityId: string): PlanDocument | undefined {
 return documents.filter(d=>d.schemaVersion===1&&d.municipalityId===municipalityId&&d.status==="validated")
  .reduce<PlanDocument|undefined>((latest,d)=>!latest||d.generatedAt>=latest.generatedAt?d:latest,undefined);
}
type PlanEvaluationReference = Pick<EvaluationRound, "municipalityId" | "planGeneratedAt">;

export function planHasEvaluation(plan: PlanDocument, rounds: readonly PlanEvaluationReference[]): boolean {
 return rounds.some(round => round.municipalityId === plan.municipalityId && round.planGeneratedAt === plan.generatedAt);
}

export function canRemoveValidatedPlan(
 documents: readonly PlanDocument[],
 municipalityId: string,
 target: PlanDocument,
 rounds: readonly PlanEvaluationReference[] = [],
): boolean {
 if (planHasEvaluation(target, rounds)) return false;
 if (target.schemaVersion !== 1 || target.municipalityId !== municipalityId || target.status !== "validated") return false;
 const matches = documents.filter(document => document.schemaVersion===1 &&
  document.status==="validated" && document.municipalityId===municipalityId &&
  document.generatedAt===target.generatedAt && document.validatedBy===target.validatedBy);
 return matches.length===1 && latestValidatedPlan([...documents],municipalityId)!==matches[0];
}

/**
 * Delete only an unambiguous, superseded validated copy. This operation
 * never mutates the current draft, the most recent approved document or
 * immutable RELAS/Firebase history.
 */
export function removeSupersededValidatedPlan(
 documents: readonly PlanDocument[],
 municipalityId: string,
 selected: PlanDocument,
 rounds: readonly PlanEvaluationReference[] = [],
): PlanDocument[] {
 if (planHasEvaluation(selected, rounds)) throw new Error("Conserva esta versión del Plan: una evaluación hace referencia a ella.");
 if (!canRemoveValidatedPlan(documents, municipalityId, selected)) {
  throw new Error("Solo se puede eliminar una versión anterior, identificada inequívocamente y perteneciente a este expediente. La última versión validada está protegida.");
 }
 const match = documents.find(d => d.schemaVersion===1 && d.status==="validated" &&
  d.municipalityId===municipalityId && d.generatedAt===selected.generatedAt &&
  d.validatedBy===selected.validatedBy)!;
 return documents.filter(d=>d!==match);
}

export function validatePlanDocumentForLocalHealthPlan(plan: PlanDocument): PlanDocumentPLSReadinessViolation[] {
 const violations: PlanDocumentPLSReadinessViolation[] = [];
 if (!plan.unaddressedNeeds?.length || plan.unaddressedNeeds.some((need) => !need.justification.trim())) {
  violations.push({
   gate: "G-PLS-7",
   message: "Documenta las necesidades diagnosticadas no priorizadas o declara expresamente que todas han quedado incluidas.",
  });
 }
 if (!hasCompleteEvaluationFramework(plan.evaluationFramework)) {
  violations.push({
   gate: "G-PLS-10",
   message: "Define preguntas, momentos, responsable y nota de línea base para el marco de evaluación del PLS.",
  });
 }
 const lines = plan.lineEvaluationFrameworks ?? [];
 for (const line of lines.length > 1 ? lines : []) {
  if (!line.complete) violations.push({
   gate: "G-PLS-10",
   message: `La línea «${line.moduleTitle}» no tiene completo su marco de evaluación: sin él, la línea quedaría sin evaluar.`,
  });
 }
 return violations;
}

const clause = (t: string) => t.trim().replace(/[.;\s]+$/, "");
/** «Medición en el municipio»: la ficha de medida del indicador, en una frase por dato (§14.6). */
export function municipalMeasureText(m: NonNullable<CatalogIndicatorTemplate["measureReference"]>): string {
  const correspondence = m.correspondence === "directa"
    ? "Mide directamente el indicador de la fuente."
    : `Correspondencia ${m.correspondence} con el indicador de la fuente: ${clause(m.limitation)}.`;
  return `Medición en el municipio · ${clause(m.instrument)}. Población: ${clause(m.population)}. Momento: ${clause(m.timing)}. Recoge el dato: ${clause(m.suggestedCustodian)}. ${correspondence}`;
}
