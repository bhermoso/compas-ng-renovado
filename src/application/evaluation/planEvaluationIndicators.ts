/**
 * Indicadores que se evalúan: los de la versión validada del Plan de Acción,
 * cada uno con su ficha y el sentido que le da el catálogo.
 */
import { ZAGRA_APPROVED_MODULES } from "../../domain/action-plan-catalog/ZagraApprovedPlan";
import type { IndicatorWorksheet } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import type { ActionPlanTraceabilityLink } from "../../domain/action-plan-catalog/ActionPlanTraceability";
import type { PlanDocument } from "../../domain/action-plan-catalog/PlanDocument";
import { ACTION_PLAN_CATALOG, HEALTHY_AGING_MODULE, ADDICTIONS_MODULE } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import { COMMON_AGING_FOUR_BLOCKS, ZAGRA_AGING_PROPOSAL, municipalActionPlanModule } from "../../domain/action-plan-catalog/MunicipalActionPlanModule";
import type { EvaluationRound, IndicatorAssessment } from "../../domain/evaluation";

export interface PlanEvaluationIndicator {
  link: ActionPlanTraceabilityLink;
  worksheet?: IndicatorWorksheet;
  direction: "ascending" | "descending";
  unit: string;
}

function catalogIndicator(municipalityId: string, moduleId: string, version: string, code: string) {
  const original = ACTION_PLAN_CATALOG.find(m => m.id === moduleId);
  if (!original) return undefined;
  const current = municipalActionPlanModule(municipalityId, original);
  const versions = [...(municipalityId === "zagra" ? ZAGRA_APPROVED_MODULES : []), current, HEALTHY_AGING_MODULE, COMMON_AGING_FOUR_BLOCKS, ZAGRA_AGING_PROPOSAL, ADDICTIONS_MODULE];
  const matched = versions.find(module => module.id === moduleId && module.version === version);
  const module = matched ?? current;
  for (const og of module.generalObjectives) for (const oe of og.specificObjectives) if (oe.indicator.code === code) return oe.indicator;
  return undefined;
}

export function planEvaluationIndicators(
  plan: PlanDocument,
  worksheets: readonly IndicatorWorksheet[] = [],
): PlanEvaluationIndicator[] {
  const bySheet = new Map(worksheets.map(w => [`${w.context.municipalityId}/${w.context.moduleId}/${w.context.indicatorCode}`, w]));
  return (plan.traceabilityLinks ?? []).map((link) => {
    const template = catalogIndicator(plan.municipalityId, link.moduleId, link.moduleVersion, link.indicatorCode);
    const worksheet = bySheet.get(link.indicatorWorksheetKey);
    return {
      link,
      ...(worksheet ? { worksheet } : {}),
      direction: template?.direction ?? "ascending",
      unit: worksheet?.context.unit ?? template?.unit ?? "",
    };
  });
}

/** La referencia fechada debe identificar una única versión validada del municipio. */
export function planForRound(round: Pick<EvaluationRound, "municipalityId" | "planGeneratedAt">, validated: readonly PlanDocument[]): PlanDocument | undefined {
  const matches = validated.filter(plan => plan.municipalityId === round.municipalityId &&
    plan.status === "validated" && plan.generatedAt === round.planGeneratedAt);
  return matches.length === 1 ? matches[0] : undefined;
}

/**
 * Ronda nueva en borrador con una valoración vacía por indicador. Los
 * indicadores del catálogo están asociados a objetivos específicos: son de
 * resultado (§2.3).
 */
export function createEvaluationRound(input: {
  id: string; municipalityId: string; moment: EvaluationRound["moment"]; label: string; cutoffDate: string; responsible: string;
  plan: PlanDocument; now: string;
}): EvaluationRound {
  const assessments: IndicatorAssessment[] = (input.plan.traceabilityLinks ?? []).map(link => ({
    worksheetKey: link.indicatorWorksheetKey,
    indicatorCode: link.indicatorDisplayCode ?? link.indicatorCode,
    objectiveCode: link.objectiveCode,
    level: "result",
  }));
  return {
    id: input.id, municipalityId: input.municipalityId, moment: input.moment, label: input.label, cutoffDate: input.cutoffDate,
    responsible: input.responsible, planGeneratedAt: input.plan.generatedAt, status: "draft",
    assessments, objectiveReadings: [], createdAt: input.now, updatedAt: input.now,
  };
}
