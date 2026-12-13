import { HEALTHY_AGING_MODULE, type ActionPlanCatalogModule } from "./ActionPlanCatalog";
import type { PLSEvaluationFramework, UnaddressedNeed } from "../health-plan";
/**
 * Plantilla estructural de envejecimiento saludable en cuatro bloques
 * (edadismo, soledad no deseada, autonomía y participación). Es común a todos
 * los expedientes: cada territorio la selecciona, adapta y valida con sus
 * fuentes. Sus textos se redactan para «el territorio» y no nombran ninguno.
 */
export const AGING_FOUR_BLOCKS_BASE_VERSION = "envejecimiento-cuatro-bloques-base-2026-09-25";

export function cleanObsoleteActionPlanProgramLabels(text: string): string {
 const obsoleteProgramLabel = /\s*\([^)]*(?:MANY AGES|MAY AGES|ONE LIFE|[A-ZÁÉÍÓÚ]+ SENIOR FEST)[^)]*\)\.?/giu;
 if (!obsoleteProgramLabel.test(text)) return text;
 return text
  .replace(/\s*\([^)]*(?:MANY AGES|MAY AGES|ONE LIFE|[A-ZÁÉÍÓÚ]+ SENIOR FEST)[^)]*\)\.?/giu, ".")
  .replace(/\s+\./g, ".")
  .replace(/\.{2,}/g, ".")
  .trim();
}

export function cleanActionPlanProposalText(text: string): string {
 return cleanObsoleteActionPlanProgramLabels(text)
  .replace(/\s{2,}/g, " ")
  .trim();
}

export const plainProposalText = (text: string) => cleanActionPlanProposalText(text.replaceAll("**", ""));
export const proposalStrategicText = "**Favorecer** el **envejecimiento saludable** de las personas mayores del territorio mediante la **reducción del edadismo**, la **prevención y el abordaje de la soledad no deseada**, el **mantenimiento de la autonomía** y el **fortalecimiento de la participación comunitaria**.";
export const proposalObjectiveTexts: Record<string, string> = {
  "ENV-OE5.1": "Reducir las actitudes edadistas entre las personas participantes en intervenciones comunitarias.",
  "ENV-OE5.2": "Incrementar la visibilidad de las personas mayores como personas capaces, diversas y socialmente activas en las iniciativas comunitarias.",
  "ENV-OE2.1": "Aumentar la detección de situaciones de soledad o riesgo de soledad entre las personas mayores contactadas por los recursos y agentes participantes.",
  "ENV-OE2.2": "Reducir la soledad percibida entre las personas mayores incorporadas a una intervención por situación de soledad.",
  "ENV-OE3.1": "Mejorar los contactos sociales de las personas mayores.",
  "ENV-OE3.2": "Mejorar el apoyo social percibido por las personas mayores.",
  "ENV-OE6.1": "Aumentar la capacidad de las personas agentes del territorio para identificar y canalizar situaciones de soledad o riesgo de aislamiento social.",
  "ENV-OE6.2": "Incrementar el aprovechamiento de los activos comunitarios en actuaciones orientadas a favorecer relaciones sociales y prevenir la soledad.",
  "ENV-OE7.2": "Mejorar la continuidad entre la detección comunitaria, la valoración y la respuesta ante situaciones de soledad o aislamiento.",
  "ENV-OE1.1": "Mantener y fortalecer la autonomía de las personas mayores que participan en actuaciones de promoción de la salud.",
  "ENV-OE1.2": "Mejorar el bienestar emocional de las personas mayores que participan en actuaciones de promoción de la salud.",
  "ENV-OE9.1": "Mejorar las competencias digitales funcionales de las personas mayores con dificultades para utilizar servicios digitales.",
  "ENV-OE9.2": "Aumentar la autonomía de las personas mayores para realizar gestiones digitales esenciales.",
  "ENV-OE4.1": "Aumentar la participación de las personas mayores en actividades comunitarias significativas para ellas.",
  "ENV-OE4.2": "Incrementar el protagonismo y la influencia de la población mayor del territorio.",
  "ENV-OE8.1": "Reducir las barreras de accesibilidad identificadas como prioritarias en los espacios y equipamientos comunitarios.",
  "ENV-OE8.2": "Mejorar la accesibilidad a los recursos y actividades comunitarias que se dirigen a las personas mayores del territorio.",
  "ENV-OE7.1": "Consolidar la participación estable de los recursos sanitarios, sociales, municipales y comunitarios en la coordinación de la línea de envejecimiento saludable."
};
export const proposalBlocks = [
  {code:"ENV-OG1",name:"Edadismo",text:"Reducir las actitudes edadistas entre las personas participantes y promover una imagen social positiva de las personas mayores.",objectives:["ENV-OE5.1","ENV-OE5.2"]},
  {code:"ENV-OG2",name:"Soledad no deseada",text:"Prevenir y reducir la soledad no deseada y el aislamiento social, fortaleciendo las relaciones, el apoyo social y la respuesta comunitaria.",objectives:["ENV-OE2.1","ENV-OE2.2","ENV-OE3.1","ENV-OE3.2","ENV-OE6.1","ENV-OE6.2","ENV-OE7.2"]},
  {code:"ENV-OG3",name:"Autonomía",text:"Preservar y fortalecer la autonomía de las personas mayores para decidir y desarrollar su vida cotidiana, sus relaciones y su participación en la comunidad, contando con los apoyos que necesiten, y promover su bienestar emocional.",objectives:["ENV-OE1.1","ENV-OE1.2","ENV-OE9.1","ENV-OE9.2"]},
  {code:"ENV-OG4",name:"Participación",text:"Incrementar la participación significativa y el protagonismo de las personas mayores en la comunidad, reduciendo las barreras de accesibilidad a los recursos, servicios y actividades comunitarias y la brecha digital, y fortaleciendo la coordinación comunitaria.",objectives:["ENV-OE4.1","ENV-OE4.2","ENV-OE8.1","ENV-OE8.2","ENV-OE7.1"]}
];

export function thematicBlockNameFor(code: string, module: ActionPlanCatalogModule): string | undefined {
 return module.generalObjectives.find(general => general.code === code)?.thematicBlockName;
}

export function compareActionPlanNotation(left: string, right: string): number {
 const leftNumbers = [...left.matchAll(/\d+/g)].map(match => Number(match[0]));
 const rightNumbers = [...right.matchAll(/\d+/g)].map(match => Number(match[0]));
 const width = Math.max(leftNumbers.length, rightNumbers.length);
 for (let index = 0; index < width; index += 1) {
  const diff = (leftNumbers[index] ?? -1) - (rightNumbers[index] ?? -1);
  if (diff !== 0) return diff;
 }
 const typeOrder = (code: string) => code.includes("-OG") ? 0 : code.includes("-OE") ? 1 : code.includes("-I") ? 2 : 3;
 const typeDiff = typeOrder(left) - typeOrder(right);
 return typeDiff !== 0 ? typeDiff : left.localeCompare(right, "es");
}

export const AGING_FOUR_BLOCKS_BASE: ActionPlanCatalogModule = {
 ...HEALTHY_AGING_MODULE, version: AGING_FOUR_BLOCKS_BASE_VERSION,
 sourceLabel: "Plantilla estructural de envejecimiento saludable en cuatro bloques", sourceDate: "2026-09-25",
 strategicObjective: plainProposalText(proposalStrategicText),
 strategicObjectiveDisplayCode: "ENV-OEST",
 generalObjectives: proposalBlocks.map((block, blockIndex) => ({code: block.code, displayCode: `ENV-OG${blockIndex + 1}`, thematicBlockName: block.name, title: plainProposalText(block.text),
 specificObjectives: block.objectives.map((code, objectiveIndex) => {
 const original = HEALTHY_AGING_MODULE.generalObjectives.flatMap(g => g.specificObjectives).find(o => o.code === code);
 if (!original) throw new Error(`Objetivo original ausente: ${code}`);
 return {...original, displayCode: `ENV-OE${blockIndex + 1}.${objectiveIndex + 1}`, title: plainProposalText(proposalObjectiveTexts[code]),
   indicator: {...original.indicator, displayCode: `ENV-I${blockIndex + 1}.${objectiveIndex + 1}`}};
 })}))
};

/** Borrador con todos los elementos del módulo incluidos con su redacción de origen. */
export function createIncludedActionPlanDraft(
 module: ActionPlanCatalogModule,
 municipalityId: string,
 previous?: PlanPreparationDraft,
 updatedAt = new Date().toISOString()
): PlanPreparationDraft {
 const decisions: Record<string, PlanPreparationDecision> = {
  [module.id]: {status:"included",sourceText:module.strategicObjective},
 };
 for (const general of module.generalObjectives) {
  decisions[general.code] = {status:"included",sourceText:general.title};
  for (const specific of general.specificObjectives) {
   decisions[specific.code] = {status:"included",sourceText:specific.title};
   decisions[specific.indicator.code] = {status:"included",sourceText:specific.indicator.title};
  }
 }
 return {
  municipalityId,
  moduleId: module.id,
  version: module.version,
  updatedAt,
  decisions,
  unaddressedNeeds: previous?.unaddressedNeeds,
  evaluationFramework: previous?.evaluationFramework,
 };
}

export interface PlanPreparationDecision {
 /** Decision hidden by an inherited exclusion; restored only by explicit inclusion. */
 excludedDecision?: { status: "pending" | "included" | "modified"; text?: string; sourceText: string };
 status: "pending" | "included" | "excluded" | "modified";
 /** Territorial text persisted as current wording for this municipality workspace. */
 text?: string;
 sourceText: string;
}
export interface PlanPreparationDraft {
 /** Complete pre-migration draft, persisted atomically with the replacement. */
 migration?: { replacedAt: string; replacementVersion: string; draft: PlanPreparationDraft };
 municipalityId: string;
 moduleId: string;
 version: string;
 updatedAt: string;
 decisions: Record<string, PlanPreparationDecision>;
 /** Necesidades diagnosticadas que quedan fuera de este ciclo y su justificación. Gate G-PLS-7. */
 unaddressedNeeds?: UnaddressedNeed[];
 /** Marco mínimo que hará evaluable el futuro PLS. Gate G-PLS-10. */
 evaluationFramework?: PLSEvaluationFramework;
}

export const ALL_DIAGNOSTIC_NEEDS_ADDRESSED: UnaddressedNeed = {
 id: "all-diagnostic-needs-addressed",
 title: "Sin necesidades diagnosticadas fuera del Plan de Acción",
 justification: "Todas las necesidades identificadas para este ciclo han quedado incorporadas al Plan de Acción.",
};

export function normaliseUnaddressedNeedsForPlan(needs: UnaddressedNeed[] | undefined): UnaddressedNeed[] | undefined {
 if (needs === undefined) return undefined;
 if (needs.length === 0) return [{ ...ALL_DIAGNOSTIC_NEEDS_ADDRESSED }];
 const clean = needs
  .map((need) => ({
   ...need,
   id: need.id.trim(),
   title: cleanActionPlanProposalText(need.title),
   sourceAreaId: need.sourceAreaId?.trim(),
   justification: cleanActionPlanProposalText(need.justification),
  }))
  .filter((need) => need.id && need.title && need.justification);
 return clean;
}

export function normaliseEvaluationFramework(framework: PLSEvaluationFramework | undefined): PLSEvaluationFramework | undefined {
 if (!framework) return undefined;
 const choices = framework.objectiveChoices && Object.keys(framework.objectiveChoices).length ? framework.objectiveChoices : undefined;
 const evaluationQuestions = framework.evaluationQuestions
  .map(cleanActionPlanProposalText)
  .filter(Boolean);
 const evaluationMoments = framework.evaluationMoments
  .map(cleanActionPlanProposalText)
  .filter(Boolean);
 const evaluationResponsible = cleanActionPlanProposalText(framework.evaluationResponsible);
 const baselineNote = cleanActionPlanProposalText(framework.baselineNote);
 if (!evaluationQuestions.length && !evaluationMoments.length && !evaluationResponsible && !baselineNote && !choices) return undefined;
 return { evaluationQuestions, evaluationMoments, evaluationResponsible, baselineNote, ...(choices ? { objectiveChoices: choices } : {}),
  ...(framework.previousNarrative ? { previousNarrative: framework.previousNarrative } : {}) };
}

export type EvaluationFrameworkState = "missing" | "incomplete" | "complete";

/** Las cuatro piezas del marco de evaluación de una línea, en el orden del formulario. */
export const EVALUATION_FRAMEWORK_PARTS = [
 "preguntas de evaluación", "momentos de medición", "responsable de evaluación", "nota sobre línea base",
] as const;

/**
 * Estado del marco de evaluación de una línea y lo que le falta. Desde el
 * 29/11/2026 el marco completo es exigible para validar el Plan de Acción.
 */
export function evaluationFrameworkStatus(framework: PLSEvaluationFramework | undefined, requiredObjectives?: readonly string[]): { state: EvaluationFrameworkState; missing: string[] } {
 const clean = normaliseEvaluationFramework(framework);
 if (!clean) return { state: "missing", missing: [...EVALUATION_FRAMEWORK_PARTS] };
 // Marco por menús (12/12/2026): completo si cada objetivo incluido tiene sus tres elecciones y hay responsable.
 if (clean.objectiveChoices && requiredObjectives) {
  const pending = requiredObjectives.filter(code => {
   const c = clean.objectiveChoices?.[code];
   return !c?.question || !c.moment || !c.baseline;
  });
  const missing = [
   pending.length ? `elecciones de ${pending.length} objetivo${pending.length === 1 ? "" : "s"}` : "",
   clean.evaluationResponsible ? "" : EVALUATION_FRAMEWORK_PARTS[2],
  ].filter(Boolean);
  const anything = Object.values(clean.objectiveChoices).some(c => c.question || c.moment || c.baseline) || !!clean.evaluationResponsible;
  return { state: missing.length ? (anything ? "incomplete" : "missing") : "complete", missing };
 }
 // Armonía entre expedientes (13/12/2026): con objetivos incluidos, el marco se elige en los menús;
 // un marco anterior en texto libre no cuenta como completo.
 if (requiredObjectives?.length) return { state: "incomplete", missing: [`elecciones en los menús de ${requiredObjectives.length} objetivo${requiredObjectives.length === 1 ? "" : "s"} (el marco anterior está en texto libre)`] };
 const missing = [
  clean.evaluationQuestions.length === 0 ? EVALUATION_FRAMEWORK_PARTS[0] : "",
  clean.evaluationMoments.length === 0 ? EVALUATION_FRAMEWORK_PARTS[1] : "",
  clean.evaluationResponsible ? "" : EVALUATION_FRAMEWORK_PARTS[2],
  clean.baselineNote ? "" : EVALUATION_FRAMEWORK_PARTS[3],
 ].filter(Boolean);
 return { state: missing.length ? "incomplete" : "complete", missing };
}

export function hasCompleteEvaluationFramework(framework: PLSEvaluationFramework | undefined, requiredObjectives?: readonly string[]): boolean {
 if (requiredObjectives?.length || (framework?.objectiveChoices && requiredObjectives)) return evaluationFrameworkStatus(framework, requiredObjectives).state === "complete";
 const clean = normaliseEvaluationFramework(framework);
 return !!clean &&
  clean.evaluationQuestions.length > 0 &&
  clean.evaluationMoments.length > 0 &&
  clean.evaluationResponsible.length > 0 &&
  clean.baselineNote.length > 0;
}

export type PlanPreparationReviewStatus = "accepted" | "rejected" | "reformulated";
export interface PlanPreparationReviewDecision {
 status: PlanPreparationReviewStatus;
 sourceText: string;
 proposedText?: string;
 /** Required when the administrator reformulates the territorial proposal. */
 consolidatedText?: string;
 reviewedAt: string;
}
export interface PlanPreparationReview {
 municipalityId: string;
 moduleId: string;
 sourceVersion: string;
 /** Server version of the territorial draft reviewed by the administrator. */
 sourceDraftVersion: number;
 updatedAt: string;
 decisions: Record<string, PlanPreparationReviewDecision>;
}

export function proposedTextFor(decision: PlanPreparationDecision | undefined, sourceText: string): string {
 return cleanActionPlanProposalText(decision?.status === "modified" && decision.text?.trim() ? decision.text.trim() : sourceText);
}
export function consolidatedTextFor(sourceText: string, proposal: PlanPreparationDecision | undefined, review: PlanPreparationReviewDecision | undefined): string {
 if (!review) return cleanActionPlanProposalText(sourceText);
 if (review.status === "accepted") return proposedTextFor(proposal, sourceText);
 if (review.status === "reformulated" && review.consolidatedText?.trim()) return cleanActionPlanProposalText(review.consolidatedText.trim());
 return cleanActionPlanProposalText(sourceText);
}
export function planDecisionWithStatus(previous: PlanPreparationDecision | undefined, sourceText: string, status: PlanPreparationDecision["status"], textOverride?: string): PlanPreparationDecision {
 const restored = status === "included" ? previous?.excludedDecision : undefined;
 const effectiveStatus = restored?.status === "modified" ? "modified" : status;
 const text = textOverride ?? restored?.text ?? previous?.text;
 return {
  status: effectiveStatus,
  sourceText,
  ...(text !== undefined ? {text: cleanObsoleteActionPlanProgramLabels(text)} : {}),
  ...(status === "excluded" ? {excludedDecision: previous?.excludedDecision ?? (previous && previous.status !== "excluded"
    ? {status: previous.status, sourceText: previous.sourceText, ...(previous.text !== undefined ? {text: previous.text} : {})}
    : {status: "pending", sourceText})} : {}),
 };
}

export function excludedByAncestor(draft: PlanPreparationDraft | undefined, ancestors: string[]): boolean {
 return ancestors.some(id => draft?.decisions[id]?.status === "excluded");
}
