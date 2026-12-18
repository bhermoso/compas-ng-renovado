import type { ActionPlanCatalogModule, CatalogIndicatorTemplate } from "./ActionPlanCatalog";
import { ZAGRA_PROPOSAL_LINES, ZAGRA_STRATEGIC_NOTE, ZAGRA_STRATEGIC_OBJECTIVE, type ZagraApprovedPair } from "./ZagraApprovedPlanDefinition";
import { createIncludedActionPlanDraft } from "./PlanPreparationDraft";
import { buildDefinitiveActionPlanProjection } from "./DefinitiveActionPlanProjection";
import { PLAN_STRATEGIC_HEADING, validatePlanDocument, type PlanDocument, type PlanDocumentOptions } from "./PlanDocument";
import type { PLSEvaluationFramework } from "../health-plan";
import type { WorksheetContext } from "./IndicatorWorksheet";

export const ZAGRA_APPROVED_PLAN_VERSION = "zagra-acuerdo-2026-12-17-v1";
const MODULE_IDS = ["env-2027-2030", "bem-2027-2030"] as const;
export const ZAGRA_APPROVED_MODULE_IDS: readonly string[] = MODULE_IDS;

function approvedIndicator(pair: ZagraApprovedPair, code: string, direction: "ascending" | "descending"): CatalogIndicatorTemplate {
  const { indicator, localScope } = pair;
  return {
    code, title: indicator.title, unit: "%", direction, periodicity: "Anual",
    suggestedSource: indicator.comparison,
    operationalDefinition: localScope,
    calculationMethod: indicator.comparison,
    disaggregation: "Por edad y sexo cuando proceda y la fuente lo permita; misma definición y ámbito en cada comparación.",
    baseline: "Pendiente de primera medición comparable; no se asigna un valor basal.",
    target: "Sin meta numérica acordada.",
    dataOwner: "Por acordar con la entidad que custodia la fuente primaria.",
    qualityCriterion: "Comparar definiciones, poblaciones y periodos equivalentes.",
    limitation: indicator.caution,
    provenance: { kind: "literal", source: indicator.source, repertoire: indicator.repertoireId },
    measureReference: { correspondence: "parcial", measureUnit: "%", instrument: indicator.comparison,
      population: localScope, calculation: indicator.comparison, timing: "Antes de la implantación y según el marco de evaluación revisado",
      suggestedCustodian: "Por confirmar con la entidad responsable de la fuente", limitation: indicator.caution },
  };
}

/** No se reutiliza el catálogo histórico ni se asignan valores de base o metas. */
export const ZAGRA_APPROVED_MODULES: ActionPlanCatalogModule[] = ZAGRA_PROPOSAL_LINES.map(({line, blocks}, li) => ({
  id: MODULE_IDS[li], title: line, version: ZAGRA_APPROVED_PLAN_VERSION,
  strategicObjective: "", // las dos líneas son encabezados, no objetivos estratégicos adicionales
  sourceLabel: "Plan aprobado por el Grupo Motor de Zagra · sesión del 17/12/2026", sourceDate: "2026-12-17",
  cautions: ["Enunciados literales; aplicación local en Zagra. Las fuentes y cautelas de comparabilidad se mantienen; no se inventan valores basales, metas ni compromisos de terceros."],
  generalObjectives: blocks.map((block, gi) => ({
    code: `ZAGRA-OG${li+1}.${gi+1}`, thematicBlockName: block.title, title: block.generalObjective,
    provenance: { kind: "literal", source: `${block.generalSource} · Fundamento local: ${block.basis}`, repertoire: block.generalId },
    specificObjectives: block.objectives.map((pair, si) => ({
      code: `ZAGRA-OE${li+1}.${gi+1}.${si+1}`, title: pair.title,
      provenance: { kind: "literal", source: `${pair.source} · Ámbito: ${pair.localScope}`, repertoire: pair.objectiveId },
      indicator: approvedIndicator(pair, `ZAGRA-I${li+1}.${gi+1}.${si+1}`,
        (li === 0 && gi === 0 && si === 0) || (li === 1 && gi === 0 && si === 0) ? "descending" : "ascending"),
    })),
  })),
}));

export const zagraApprovedRows = ZAGRA_APPROVED_MODULES.flatMap(module => module.generalObjectives.flatMap(general => general.specificObjectives.map(specific => ({module,general,specific}))));

export function zagraWorksheetContext(row: typeof zagraApprovedRows[number]): WorksheetContext {
  const {module,general,specific} = row;
  return { municipalityId: "zagra", moduleId: module.id, moduleVersion: module.version, line: module.title,
    generalObjective: `${general.code} · ${general.title}`, objective: `${specific.code} · ${specific.title}`,
    indicatorCode: specific.indicator.code, indicator: specific.indicator.title, unit: specific.indicator.unit,
    source: specific.indicator.provenance!.source };
}

export function isZagraApprovedPlan(plan: PlanDocument | undefined, decisionId?: string): boolean {
  return !!plan && plan.municipalityId === "zagra" && plan.status === "validated" && !!decisionId && plan.prioritySelectionId === decisionId &&
    plan.moduleVersions?.length === 2 && ZAGRA_APPROVED_MODULES.every(m => plan.moduleVersions?.some(v => v.moduleId === m.id && v.version === m.version)) &&
    plan.traceabilityLinks?.length === 8 && zagraApprovedRows.every(({module,specific}) => plan.traceabilityLinks?.some(l => l.moduleId === module.id && l.objectiveId === specific.code && l.objectiveTitle === specific.title && l.indicatorCode === specific.indicator.code && l.indicatorTitle === specific.indicator.title));
}

export function validateZagraApprovedPlan(decisionId: string, author: string, at: string,
  frameworks: Record<string, PLSEvaluationFramework | undefined>, options: PlanDocumentOptions = {}): PlanDocument {
  if (!decisionId.trim()) throw new Error("Hace falta la decisión vigente del Grupo Motor de Zagra.");
  const drafts = ZAGRA_APPROVED_MODULES.map(module => ({...createIncludedActionPlanDraft(module,"zagra",undefined,at), evaluationFramework: frameworks[module.id]}));
  const projection = buildDefinitiveActionPlanProjection("zagra", ZAGRA_APPROVED_MODULES, drafts);
  return withZagraStrategicObjective({...validatePlanDocument("zagra", projection, author, at, options), prioritySelectionId: decisionId});
}

/** Encabeza el documento con el objetivo estratégico; también el Plan ya registrado al descargarlo. No altera la estructura validada. */
export function withZagraStrategicObjective(plan: PlanDocument): PlanDocument {
  if (plan.municipalityId !== "zagra" || plan.paragraphs.some(p => p.heading && p.text === PLAN_STRATEGIC_HEADING)) return plan;
  return {...plan, paragraphs: [{text: PLAN_STRATEGIC_HEADING, heading: true}, {text: ZAGRA_STRATEGIC_OBJECTIVE}, {text: ZAGRA_STRATEGIC_NOTE}, ...plan.paragraphs]};
}
