import type { ActionPlanCatalogModule } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import { buildDefinitiveActionPlanProjection } from "../../domain/action-plan-catalog/DefinitiveActionPlanProjection";
import { acceptPreselectedChoices, evaluationChoiceOptions } from "../../domain/action-plan-catalog/evaluationChoices";
import type { PlanPreparationDraft } from "../../domain/action-plan-catalog/PlanPreparationDraft";
import { evaluationFrameworkStatus } from "../../domain/action-plan-catalog/PlanPreparationDraft";
import { createDeliberativePrioritySelection } from "../../domain/deliberative-prioritisation";
import type { LecturaEstrategicaLocal } from "../../domain/strategic-scenario/LecturaEstrategicaLocal";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import { compasPlanDrafts, compasPrioritisation } from "./compasPrioritisation";
import { proposeUnaddressedNeeds } from "./correspondenceProposal";

/** Justificación tal como la redacta proposeUnaddressedNeeds. */
const GENERATED_NEED = /^El Perfil vigente formula la recomendación R\d+\. (La (?:priorización COMPÁS|propuesta de Plan de Acción de COMPÁS) aceptada el|El Grupo Motor, en su decisión del) [\d/]+,? adoptó .+(no está entre ellas|con ninguna línea del catálogo)\.$/;
import type { MunicipalChoiceLine } from "./municipalChoice";
import { appliedCorrespondence, latestCorrespondence } from "./recommendationLineCorrespondence";
import { effectiveCorrespondences } from "./compasCorrespondence";
import { activeExternalProfile } from "../health-profile/selectExternalProfile";

/**
 * Asistente de propuestas de COMPÁS (decisión del responsable, 12/12/2026;
 * CONTRACT-ACTION-PLAN-CATALOG §18). Calcula de una vez, sobre el expediente,
 * todas las propuestas pendientes del Perfil vigente al Plan de Acción y las
 * devuelve como un expediente nuevo, para guardarlo en una sola escritura:
 *
 * 1. tabla de correspondencias: no la propone; sin tabla validada por el
 *    responsable, el asistente se detiene aquí;
 * 2. propuesta de Plan de Acción de COMPÁS aceptada, solo si no hay ninguna decisión registrada;
 * 3. objetivos preseleccionados en las líneas adoptadas sin decisiones;
 * 4. marco de evaluación preseleccionado donde falte;
 * 5. necesidades no priorizadas propuestas, si no están documentadas.
 *
 * Nunca sustituye una decisión del Grupo Motor ni lo ya elegido; no valida el
 * Perfil ni el Plan. Cada paso queda con autoría y fecha y se deshace por su
 * procedimiento ordinario.
 */
export interface AutopilotContext {
  workspace: MunicipalityWorkspace;
  municipalityId: string;
  profileId?: string;
  /** Recomendaciones del Perfil vigente no descartadas. */
  recommendations: readonly { id: string; text: string }[];
  catalog: readonly ActionPlanCatalogModule[];
  lines: readonly MunicipalChoiceLine[];
  lectura?: LecturaEstrategicaLocal;
  /** La decisión registrada se tomó sobre otra revisión del Perfil o no adopta líneas. */
  decisionStale: boolean;
  author: string;
  now: string;
}

/** Qué resuelve un paso bloqueado: lo usa Inicio para ofrecer cómo avanzar (§21). */
export type AutopilotResolution = "perfil" | "eleccion" | "tabla" | "grupo-motor" | "lectura" | "priorizacion";

export interface AutopilotStep { id: string; label: string; done: boolean; blocked?: string; resolve?: AutopilotResolution }

export interface AutopilotResult {
  next: MunicipalityWorkspace;
  applied: string[];
  steps: AutopilotStep[];
}

export function runCompasAutopilot(ctx: AutopilotContext): AutopilotResult {
  let ws = ctx.workspace;
  const applied: string[] = [];
  const steps: AutopilotStep[] = [];
  const author = ctx.author.trim();

  if (!ctx.profileId || ctx.recommendations.length === 0) {
    steps.push({ id: "tabla", label: "Tabla de correspondencias", done: false, blocked: !ctx.profileId ? "Hace falta un Perfil vigente." : "El Perfil vigente no tiene recomendaciones sin descartar: revisa la elección del equipo técnico.", resolve: !ctx.profileId ? "perfil" : "eleccion" });
    return { next: ws, applied, steps };
  }

  // 1. Tabla de correspondencias: la declara y valida el responsable en Priorización (13/12/2026).
  // La declara COMPÁS si la revisión no tiene otra (19/12/2026, §22).
  const profileForTable = activeExternalProfile(ws);
  const tables = profileForTable?.id === ctx.profileId ? effectiveCorrespondences(ws.recommendationLineCorrespondences, ctx.municipalityId, profileForTable) : ws.recommendationLineCorrespondences;
  const table = appliedCorrespondence(tables, ctx.municipalityId, ctx.profileId);
  if (table?.status !== "validated") {
    const draft = latestCorrespondence(tables, ctx.municipalityId, ctx.profileId);
    steps.push({ id: "tabla", label: "Tabla de correspondencias", done: false, blocked: draft
      ? "La tabla de correspondencias de este Perfil está en borrador: revísala y valídala."
      : "Falta la tabla de correspondencias: declárala y valídala, recomendación por recomendación.", resolve: "tabla" });
    return { next: ws, applied, steps };
  }
  steps.push({ id: "tabla", label: "Tabla de correspondencias validada", done: true });

  // 2. Priorización.
  const existing = ws.deliberativePrioritySelection;
  if (existing && existing.modality !== "compas" && ctx.decisionStale) {
    steps.push({ id: "priorizacion", label: "Decisión del Grupo Motor", done: false, blocked: "El Grupo Motor decidió sobre otra revisión del Perfil: registra en Priorización la decisión con la que la confirma o la cambia (el formulario trae ya sus líneas; indica la fecha de la sesión). COMPÁS no la sustituye.", resolve: "grupo-motor" });
    return { next: ws, applied, steps };
  }
  if (!existing) {
    const proposal = compasPrioritisation(ctx.lines, table, ctx.recommendations.map(r => r.id));
    if (!proposal || !ctx.lectura) {
      steps.push({ id: "priorizacion", label: "Priorización", done: false, blocked: !ctx.lectura ? "El Perfil vigente todavía no se ha leído en el expediente." : "La tabla no relaciona ninguna recomendación con líneas del catálogo.", resolve: !ctx.lectura ? "lectura" : "tabla" });
      return { next: ws, applied, steps };
    }
    const result = createDeliberativePrioritySelection({
      lectura: ctx.lectura, citizenPrioritisation: ws.thematicPrioritisation, selectedScenarioIds: [], catalogModuleLinks: [],
      adoptedModuleIds: proposal.lines.map(l => l.moduleId), modality: "compas",
      compasProposal: { correspondenceId: proposal.correspondenceId, codes: proposal.codes },
      deliberationRationale: `Propuesta de Plan de Acción de COMPÁS aceptada sin decisión del Grupo Motor: tabla de correspondencias validada aplicada a las recomendaciones ${ctx.recommendations.map(r => r.id).join(", ")} del Perfil vigente.`,
      citizenInfluenceStatement: "La propuesta de Plan de Acción de COMPÁS no incorpora aportaciones de profesionales ni de la ciudadanía.",
      decidedBy: author, decisionDate: ctx.now.slice(0, 10), now: ctx.now,
    });
    if (!result.ok) {
      steps.push({ id: "priorizacion", label: "Priorización", done: false, blocked: result.violations.join(" "), resolve: "priorizacion" });
      return { next: ws, applied, steps };
    }
    ws = { ...ws, deliberativePrioritySelection: result.selection };
    applied.push(`Propuesta de Plan de Acción de COMPÁS aceptada: ${proposal.lines.map(l => l.title).join(" · ")}.`);
  }
  steps.push({ id: "priorizacion", label: ws.deliberativePrioritySelection!.modality === "compas" ? "Propuesta de Plan de Acción de COMPÁS" : "Decisión del Grupo Motor", done: true });
  const selection = ws.deliberativePrioritySelection!;
  const adopted = selection.adoptedModuleIds ?? [];

  // 3. Objetivos de las líneas adoptadas sin decisiones.
  const codes = new Set(compasPrioritisation(ctx.lines, table, ctx.recommendations.map(r => r.id))?.codes ?? []);
  const drafts = ws.planPreparationDrafts ?? [];
  const untouched = adopted.filter(id => {
    const d = drafts.find(x => x.municipalityId === ctx.municipalityId && x.moduleId === id);
    const module = ctx.catalog.find(m => m.id === id);
    return module && (!d || (d.version === module.version && Object.values(d.decisions).every(x => x.status === "pending")) || d.version !== module.version);
  }).filter(id => codes.has(id));
  if (untouched.length) {
    const kept = drafts.filter(d => !(d.municipalityId === ctx.municipalityId && untouched.includes(d.moduleId) &&
      Object.values(d.decisions).every(x => x.status === "pending") && d.version === ctx.catalog.find(m => m.id === d.moduleId)?.version));
    const plan = compasPlanDrafts(kept, untouched, ctx.catalog, ctx.municipalityId, codes, ctx.now);
    // Conserva el marco y las necesidades de un borrador vacío sustituido.
    const merged = plan.drafts.map(d => {
      const before = drafts.find(x => x.municipalityId === d.municipalityId && x.moduleId === d.moduleId && x.version === d.version);
      return before && before !== d ? { ...d, evaluationFramework: d.evaluationFramework ?? before.evaluationFramework, unaddressedNeeds: d.unaddressedNeeds ?? before.unaddressedNeeds } : d;
    });
    ws = { ...ws, planPreparationDrafts: merged, ...(plan.archived.length ? { planPreparationDraftHistory: [...(ws.planPreparationDraftHistory ?? []), ...plan.archived] } : {}) };
    applied.push(`Objetivos preseleccionados en ${untouched.length} línea${untouched.length === 1 ? "" : "s"}.`);
  }
  steps.push({ id: "objetivos", label: "Objetivos de las líneas adoptadas", done: true });

  // 4. Marco de evaluación.
  const modules = ctx.catalog.filter(m => adopted.includes(m.id));
  const projection = buildDefinitiveActionPlanProjection(ctx.municipalityId, [...modules], ws.planPreparationDrafts ?? []);
  let frameworks = 0;
  const withFramework = (ws.planPreparationDrafts ?? []).map(d => {
    const line = projection.find(p => p.module.id === d.moduleId && d.municipalityId === ctx.municipalityId);
    if (!line || !line.rows.length) return d;
    const required = line.rows.map(r => r.specific.code);
    if (evaluationFrameworkStatus(d.evaluationFramework, required).state === "complete") return d;
    const options = line.rows.map(r => {
      const sheet = ws.indicatorWorksheets?.find(s => s.context.municipalityId === ctx.municipalityId && s.context.moduleId === line.module.id &&
        s.context.moduleVersion === line.module.version && s.context.indicatorCode === r.specific.indicator.code);
      const baseline = sheet?.baselineValues?.map(v => `${v.series}: ${typeof v.value === "number" ? v.value.toLocaleString("es-ES") : v.value} (${v.period}, ${v.source})`).join(" · ");
      return evaluationChoiceOptions(line.module, r.specific, baseline || undefined);
    });
    frameworks += 1;
    return { ...d, updatedAt: ctx.now, evaluationFramework: acceptPreselectedChoices(options, d.evaluationFramework) } as PlanPreparationDraft;
  });
  if (frameworks) {
    ws = { ...ws, planPreparationDrafts: withFramework };
    applied.push(`Marco de evaluación preseleccionado en ${frameworks} línea${frameworks === 1 ? "" : "s"}.`);
  }
  steps.push({ id: "marco", label: "Marco de evaluación", done: true });

  // 5. Necesidades no priorizadas.
  const target = (ws.planPreparationDrafts ?? []).find(d => d.municipalityId === ctx.municipalityId && adopted.includes(d.moduleId));
  const proposedNeeds = target && proposeUnaddressedNeeds({ recommendations: ctx.recommendations, rows: table.rows, lines: ctx.lines, adoptedModuleIds: adopted,
    decision: { decidedAt: selection.decidedAt, compas: selection.modality === "compas" } });
  // Una propuesta de COMPÁS que nadie ha editado se renueva con la decisión vigente; lo que una
  // persona escribió se conserva (15/12/2026).
  const generated = (n: { justification: string }) => GENERATED_NEED.test(n.justification);
  const outdated = !!target?.unaddressedNeeds?.length && target.unaddressedNeeds.every(generated) &&
    JSON.stringify(target.unaddressedNeeds.map(n => [n.id, n.title, n.justification])) !== JSON.stringify(proposedNeeds!.map(n => [n.id, n.title, n.justification]));
  if (target && proposedNeeds && (target.unaddressedNeeds === undefined || outdated)) {
    const needs = proposedNeeds;
    ws = { ...ws, planPreparationDrafts: (ws.planPreparationDrafts ?? []).map(d => d === target ? { ...d, unaddressedNeeds: needs, updatedAt: ctx.now } : d) };
    if (outdated) applied.push(`Necesidades no priorizadas renovadas con la decisión vigente (${needs.length}).`);
    else applied.push(needs.length ? `${needs.length} necesidad${needs.length === 1 ? "" : "es"} no priorizada${needs.length === 1 ? "" : "s"} propuesta${needs.length === 1 ? "" : "s"}.` : "Registrado que ninguna recomendación quedó sin línea adoptada.");
  }
  steps.push({ id: "necesidades", label: "Necesidades no priorizadas", done: true });

  if (applied.length) ws = { ...ws, updatedAt: ctx.now };
  return { next: ws, applied, steps };
}
