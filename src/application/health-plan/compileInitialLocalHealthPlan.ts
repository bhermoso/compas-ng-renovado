import { selectExternalProfile } from '../health-profile/selectExternalProfile';
import { externalProfileDocument } from '../health-profile/externalProfileDocument';
import type { MunicipalityWorkspace } from "../../domain/workspace";
import { latestValidatedPlan } from "../../domain/action-plan-catalog/PlanDocument";
import { traceabilityHasLinkedActionFichas } from "../../domain/action-plan-catalog/ActionPlanTraceability";
import { computePSLHash } from "../health-profile-compiler/LocalHealthProfileCompiler";
import { readSealedCanonicalDocument } from "../psl-c-canonical";
import { buildPSLCDocumentModel, type PSLCDocumentModel, type PSLCDocumentSection } from "../psl-c-export";
import { assessProfileValidation, type ProfileValidationCriterion } from "../../domain/quality/ProfileValidationCriterion";
import { planActionParagraphs, planActuationParagraphs } from "../action-plan/exportPlanDocument";
import type { LecturaEstrategicaLocal } from "../../domain/strategic-scenario";
import { OWN_PRIORITY_ORIGIN_LABELS, PRIORITISATION_MODALITY_LABELS } from "../../domain/deliberative-prioritisation";
import { ACTION_PLAN_CATALOG } from "../../domain/action-plan-catalog";
import { THEMATIC_TOPICS } from "../../domain/thematic-prioritisation";

/** Lectura con la que se registró la decisión y si ha quedado desfasada respecto al Perfil vigente. */
export interface GroupMotorDecisionContext { lectura?: LecturaEstrategicaLocal; isStale: boolean }

const esDate = (iso: string) => {
 const d = new Date(iso);
 return Number.isNaN(d.getTime()) ? iso : `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
};

/**
 * Título de una recomendación adoptada tal como lo encabeza el Perfil
 * («R1. Bienestar emocional»). Si el texto no sigue esa forma, se devuelve entero.
 */
export function recommendationTitle(text: string): string {
 return /^([CR]\d+\.\s+[^.]+)\./.exec(text.trim())?.[1] ?? text;
}

/** Prioridades del Grupo Motor en forma de lista, para el esbozo del Plan. */
export function groupMotorPriorityTitles(workspace: MunicipalityWorkspace, lectura?: LecturaEstrategicaLocal): string[] | undefined {
 const selection = workspace.deliberativePrioritySelection;
 if (!selection || selection.municipalityId !== workspace.municipality.identity.id) return undefined;
 if (selection.adoptedModuleIds !== undefined) {
  return ACTION_PLAN_CATALOG.filter(m => selection.adoptedModuleIds!.includes(m.id)).map(m => `${m.title} (línea adoptada)`);
 }
 return [
  ...selection.selectedScenarioIds.map(id => `${recommendationTitle(lectura?.escenarios.find(e => e.id === id)?.tema ?? id)} (recomendación del Perfil)`),
  ...(selection.ownPriorities ?? []).map(own => `${own.title} (prioridad propia · ${OWN_PRIORITY_ORIGIN_LABELS[own.origin]})`),
 ];
}

/**
 * Decisión del Grupo Motor tal como está registrada en «Priorización» (Art. 16 bis):
 * recomendaciones del Perfil adoptadas, prioridades propias con su origen y su
 * motivación, y líneas del Plan de Acción. No interpreta ni completa.
 */
export function groupMotorDecisionParagraphs(workspace: MunicipalityWorkspace, context: GroupMotorDecisionContext = { isStale: false }): string[] {
 const selection = workspace.deliberativePrioritySelection;
 if (!selection || selection.municipalityId !== workspace.municipality.identity.id) {
  return ["El Grupo Motor no ha registrado su decisión en «Priorización»."];
 }
 const moduleTitle = (id: string) => ACTION_PLAN_CATALOG.find(m => m.id === id)?.title ?? id;
 const recommendation = (id: string) => recommendationTitle(context.lectura?.escenarios.find(e => e.id === id)?.tema ?? id);
 const out = [`Decisión registrada por ${selection.decidedBy} el ${esDate(selection.decidedAt)}${selection.modality ? `. ${PRIORITISATION_MODALITY_LABELS[selection.modality]}` : ""}.`];
 if (context.isStale) out.push("La decisión es anterior al Perfil vigente, a sus recomendaciones elegidas o a la priorización ciudadana actual: el Grupo Motor debe renovarla.");
 if (selection.adoptedModuleIds !== undefined) {
  for (const module of ACTION_PLAN_CATALOG.filter(m => selection.adoptedModuleIds!.includes(m.id))) {
   const supports = (selection.catalogModuleLinks ?? []).filter(l => l.moduleId === module.id).map(l => recommendation(l.scenarioId));
   out.push(`Línea del Plan de Acción adoptada: ${module.title}${supports.length ? `. Se apoya en: ${supports.join("; ")}` : ""}.`);
  }
 } else {
  // Decisión anterior al 08/12/2026: se reproduce tal como se registró.
  out.push("La decisión no indica qué líneas del Plan de Acción adopta el Grupo Motor: debe completarse en «Priorización».");
  for (const id of selection.selectedScenarioIds) {
   const lines = (selection.catalogModuleLinks ?? []).filter(l => l.scenarioId === id).map(l => moduleTitle(l.moduleId));
   out.push(`Recomendación del Perfil elegida: ${recommendation(id)}${lines.length ? `. Relacionada con: ${lines.join(", ")}` : ""}.`);
  }
  for (const own of selection.ownPriorities ?? []) {
   const topics = own.citizenTopicIds.map(t => THEMATIC_TOPICS.find(x => x.id === t)?.label ?? t);
   out.push([
    `Prioridad propia del Grupo Motor, que no procede del Perfil: ${own.title}. Origen: ${OWN_PRIORITY_ORIGIN_LABELS[own.origin]}${topics.length ? ` (${topics.join(", ")})` : ""}.`,
    own.catalogModuleIds.length ? `Relacionada con: ${own.catalogModuleIds.map(moduleTitle).join(", ")}.` : "",
    own.rationale ? `Motivación: ${own.rationale}` : "",
   ].filter(Boolean).join(" "));
  }
 }
 // El registro de recuperación de diciembre es una anotación de custodia, no el acuerdo.
 const zagraOctober = selection.municipalityId === "zagra" && selection.decidedAt.slice(0, 10) === "2026-10-28";
 if (selection.deliberationRationale) out.push(zagraOctober && /registro restablecido|texto original se perdió/i.test(selection.deliberationRationale)
  ? "No consta el texto literal de la motivación del acuerdo de priorización. El fundamento diagnóstico de las líneas y objetivos se recoge en el Plan de Acción."
  : `Motivación de la decisión: ${selection.deliberationRationale}`);
 if (selection.citizenInfluenceStatement) out.push(zagraOctober && /texto original.*perdió/i.test(selection.citizenInfluenceStatement)
  ? "Consta la priorización ciudadana de 2026. No consta una declaración específica sobre su influencia en el acuerdo del Grupo Motor."
  : `Influencia de profesionales y ciudadanía: ${selection.citizenInfluenceStatement}`);
 return out;
}

export type InitialPlanCompilation =
 | { ok: true; document: PSLCDocumentModel; profileValidation: ProfileValidationCriterion }
 | { ok: false; issues: string[] };

function actionImplementationParagraphs(plan: NonNullable<ReturnType<typeof latestValidatedPlan>>): string[] {
 const links = plan.traceabilityLinks ?? [];
 if (!traceabilityHasLinkedActionFichas(links)) {
  return [
   "Pendiente de registrar en la agenda las actuaciones, con el indicador al que contribuyen, su responsable, su calendario y sus recursos, y de validar después el Plan de Acción."
  ];
 }
 const actionCount = links.reduce((total, link) => total + link.actionCards.length, 0);
 const activityCount = links.reduce((total, link) => total + link.actionCards.reduce((sum, action) => sum + action.activities.length, 0), 0);
 const paragraphs = [
  `La versión validada del Plan de Acción reúne ${actionCount === 1 ? "1 actuación de la agenda vinculada" : `${actionCount} actuaciones de la agenda vinculadas`} a indicadores y ${activityCount === 1 ? "1 actividad, hito o producto verificable" : `${activityCount} actividades, hitos o productos verificables`}.`,
 ];
 for (const link of links.filter((item) => item.actionCards.length > 0)) {
  paragraphs.push(`${link.objectiveCode} → ${link.indicatorDisplayCode ?? link.indicatorCode}: ${link.actionCards.map((action) => action.name).join("; ")}.`);
  const pending = link.pendingSummary.filter((item) => !item.includes("ficha de indicador pendiente"));
  if (pending.length) paragraphs.push(`Pendiente de cierre en ${link.indicatorDisplayCode ?? link.indicatorCode}: ${pending.join("; ")}.`);
 }
 const missing = links.filter((link) => link.actionCards.length === 0).map((link) => link.indicatorDisplayCode ?? link.indicatorCode);
 if (missing.length) paragraphs.push(`Indicadores todavía sin actuaciones de la agenda vinculadas: ${missing.join(", ")}.`);
 paragraphs.push("Estas actuaciones documentan el estado de preparación; no sustituyen la aprobación institucional.");
 return paragraphs;
}

/** Initial working document only. Never changes or approves the source snapshots. */
export function compileInitialLocalHealthPlan(
 workspace: MunicipalityWorkspace,
 pslIsStale: boolean,
 generatedAt = new Date().toISOString(),
 groupMotor: GroupMotorDecisionContext = { isStale: false }
): InitialPlanCompilation {
 const municipalityId = workspace.municipality.identity.id;
 const external = workspace.externalProfileLibrary?.profiles.find(p => p.id === workspace.externalProfileLibrary?.activeId && p.municipalityId === municipalityId);
 const psl = external ? selectExternalProfile(workspace) : workspace.validatedPSL;
 const issues: string[] = [];
 // La validación del Perfil no es requisito: se informa como criterio de calidad.
 const ownPsl = psl && psl.municipalityId === municipalityId ? psl : undefined;
 const profileValidation = assessProfileValidation(ownPsl?.status, ownPsl ? pslIsStale : false);
 // Approval may follow compilation without changing the validated diagnostic content.
 const hashes = psl ? [computePSLHash(psl), ...(psl.status === "approved" ? [computePSLHash({...psl, status: "validated"})] : [])] : [];
 const profile = (workspace.compiledProfiles ?? [])
  .filter(p => p.municipalityId === municipalityId && p.sourcePSLId === psl?.id
   && p.sourcePSLVersion === psl?.version && p.sourcePSLEvidenceStoreVersion === psl?.evidenceStoreVersion
   && hashes.includes(p.sourceHash))
  .reduce<(NonNullable<MunicipalityWorkspace["compiledProfiles"]>)[number] | undefined>(
   (latest, p) => !latest || p.compiledAt >= latest.compiledAt ? p : latest, undefined);
 if (!external && profile && (!profile.canonicalDocument || !readSealedCanonicalDocument(profile.canonicalDocument))) {
  issues.push("Vuelve a compilar el Perfil para incorporar su documento completo y sellado.");
 }
 const plan = latestValidatedPlan(workspace.validatedActionPlans ?? [], municipalityId);
 if (!plan?.paragraphs.length) issues.push("Valida y guarda la versión actual del Plan de Acción.");
 if (issues.length || !plan) return {ok: false, issues};

 const profileModel = external ? externalProfileDocument(external,workspace.municipality.identity.name) : profile ? buildPSLCDocumentModel(profile) : undefined;
 const actionSections: PSLCDocumentSection[] = [];
 for (const paragraph of planActionParagraphs(plan)) {
  if (paragraph.heading || !actionSections.length) {
   actionSections.push({title: paragraph.heading ? paragraph.text : "Versión del Plan de Acción", level: 2, paragraphs: paragraph.heading ? [] : [paragraph.text]});
  } else actionSections[actionSections.length - 1].paragraphs.push(paragraph.text);
 }
 const name = workspace.municipality.identity.name;
 const sections: PSLCDocumentSection[] = [
  {title: "1. Identidad y alcance", level: 1, paragraphs: [
   "Compilación inicial del Plan Local de Salud de " + name + ".",
   "Documento de trabajo para revisión por el grupo. Integra el Perfil vigente, si existe, la decisión del Grupo Motor registrada en «Priorización» y la última versión validada del Plan de Acción.",
   "Criterio de calidad «Perfil validado»: " + (profileValidation.met ? "cumplido" : "no cumplido") + ". " + profileValidation.detail + (profileModel ? "" : " El Perfil no está incorporado en esta versión."),
   "Las fichas de actuaciones, responsables, calendario, recursos y aprobación institucional se incorporarán en una fase posterior."
  ]},
  {title: "2. Perfil de Salud Local", level: 1, paragraphs: profileModel ? profileModel.portada : ["Perfil de Salud Local no compilado en esta versión. Esta sección se completará cuando el Perfil esté compilado."]},
  ...(profileModel ? profileModel.sections : []),
  {title: "3. Prioridades del Grupo Motor", level: 1, paragraphs: groupMotorDecisionParagraphs(workspace, groupMotor)},
  {title: "4. Plan de Acción validado", level: 1, paragraphs: []},
  ...actionSections,
  {title: "5. Actuaciones y agenda de implementación", level: 1, paragraphs: [
   ...actionImplementationParagraphs(plan),
   ...planActuationParagraphs(plan, { heading: false }).map((paragraph) => paragraph.text)
  ]},
  {title: "6. Seguimiento, evaluación y aprobación", level: 1, paragraphs: [
   plan.evaluationFramework
    ? "El marco de evaluación disponible se recoge en el Plan de Acción. Queda pendiente completar su aplicación a las actuaciones y a la agenda."
    : "Pendiente de definir el marco de seguimiento y evaluación.",
   ...(!plan.unaddressedNeeds?.length ? ["Pendiente de documentar las necesidades no priorizadas o declarar que todas están incluidas."] : []),
   "Pendiente de cierre y aprobación institucional. Esta compilación no acredita la aprobación del Plan Local de Salud."
  ]},
  {title: "7. Versiones utilizadas", level: 1, paragraphs: [
   "Fecha de compilación inicial: " + generatedAt,
   external ? "Perfil externo: " + external.id + " · incorporado: " + external.createdAt : profile ? "Perfil: " + profile.artifactVersion + " · " + profile.id + " · compilado: " + profile.compiledAt : "Perfil: sin compilar en esta versión.",
   ...(profile ? ["Huella del Perfil: " + profile.sourceHash] : []),
   "Criterio de calidad «Perfil validado»: " + profileValidation.label + ".",
   "Plan de Acción: " + plan.generatedAt + " · validación técnica: " + (plan.validatedBy ?? "no registrada"),
   "Los cambios posteriores sin validar no se incorporan. Para actualizar el documento, valida las nuevas versiones y genera otra compilación."
  ]}
 ];
 return {ok: true, profileValidation, document: JSON.parse(JSON.stringify({
  title: "Plan Local de Salud de " + name,
  subtitle: "BORRADOR · Compilación inicial",
  portada: [
   "Generado el " + generatedAt.slice(0, 10) + ".",
   "Pendiente de completar actuaciones y aprobación institucional.",
   (external ? "Perfil externo " + external.id : profile ? "Perfil " + profile.artifactVersion : "Perfil sin incorporar") + " · " + profileValidation.label + " · Plan de Acción validado el " + plan.generatedAt.slice(0, 10)
  ],
  producto: "Plan Local de Salud",
  ambito: name,
  sections,
  fileName: "plan-local-salud-" + municipalityId.replace(/[^a-z0-9-]/gi, "-") + "-borrador-" + generatedAt.slice(0,10) + ".docx"
 })) as PSLCDocumentModel};
}
