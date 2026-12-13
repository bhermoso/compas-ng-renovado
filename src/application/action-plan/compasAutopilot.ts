import type { ActionPlanCatalogModule } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import { buildDefinitiveActionPlanProjection } from "../../domain/action-plan-catalog/DefinitiveActionPlanProjection";
import { acceptPreselectedChoices, evaluationChoiceOptions } from "../../domain/action-plan-catalog/evaluationChoices";
import type { PlanPreparationDraft } from "../../domain/action-plan-catalog/PlanPreparationDraft";
import { evaluationFrameworkStatus } from "../../domain/action-plan-catalog/PlanPreparationDraft";
import { createDeliberativePrioritySelection } from "../../domain/deliberative-prioritisation";
import type { LecturaEstrategicaLocal } from "../../domain/strategic-scenario/LecturaEstrategicaLocal";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import { compasPlanDrafts, compasPrioritisation } from "./compasPrioritisation";
import type { ProposalAsset } from "./lineProposalSources";
import { correspondenceFromGeneral, proposeCorrespondenceRows, proposeUnaddressedNeeds } from "./correspondenceProposal";
import type { MunicipalChoiceLine } from "./municipalChoice";
import { appliedCorrespondence, createCorrespondence, latestCorrespondence } from "./recommendationLineCorrespondence";

/**
 * Asistente de propuestas de COMPÁS (decisión del responsable, 12/12/2026;
 * CONTRACT-ACTION-PLAN-CATALOG §18). Calcula de una vez, sobre el expediente,
 * todas las propuestas pendientes del Perfil vigente al Plan de Acción y las
 * devuelve como un expediente nuevo, para guardarlo en una sola escritura:
 *
 * 1. tabla de correspondencias propuesta y validada, si no hay tabla validada;
 * 2. priorización COMPÁS aceptada, solo si no hay ninguna decisión registrada;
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
  /** Activos validados de Localiza Salud (§19). */
  assets?: readonly ProposalAsset[];
}

export interface AutopilotStep { id: string; label: string; done: boolean; blocked?: string }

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
    steps.push({ id: "tabla", label: "Tabla de correspondencias", done: false, blocked: "Hace falta un Perfil vigente con recomendaciones elegidas." });
    return { next: ws, applied, steps };
  }

  // 1. Tabla de correspondencias.
  let table = appliedCorrespondence(ws.recommendationLineCorrespondences, ctx.municipalityId, ctx.profileId);
  if (table?.status === "validated") steps.push({ id: "tabla", label: "Tabla de correspondencias validada", done: true });
  else if (!latestCorrespondence(ws.recommendationLineCorrespondences, ctx.municipalityId, ctx.profileId) &&
    (table = correspondenceFromGeneral({ municipalityId: ctx.municipalityId, profileId: ctx.profileId, recommendations: ctx.recommendations, lines: ctx.lines, assets: ctx.assets ?? [] }))) {
    ws = { ...ws, recommendationLineCorrespondences: [...(ws.recommendationLineCorrespondences ?? []), table] };
    applied.push(`Tabla general de correspondencias aplicada (${table.rows.length} relaciones).`);
    steps.push({ id: "tabla", label: "Tabla general de correspondencias", done: true });
  } else {
    const rows = proposeCorrespondenceRows(ctx.recommendations, ctx.lines, ctx.assets ?? []);
    if (!rows.length) {
      steps.push({ id: "tabla", label: "Tabla de correspondencias", done: false, blocked: "Ninguna recomendación del Perfil vigente nombra una línea del catálogo: la tabla se declara a mano en Priorización." });
      return { next: ws, applied, steps };
    }
    table = createCorrespondence({ municipalityId: ctx.municipalityId, profileId: ctx.profileId, rows, lines: ctx.lines, recordedBy: author, validate: true, now: ctx.now });
    ws = { ...ws, recommendationLineCorrespondences: [...(ws.recommendationLineCorrespondences ?? []), table] };
    applied.push(`Tabla de correspondencias propuesta y validada (${table.rows.length} relaciones).`);
    steps.push({ id: "tabla", label: "Tabla de correspondencias", done: true });
  }

  // 2. Priorización.
  const existing = ws.deliberativePrioritySelection;
  if (existing && existing.modality !== "compas" && ctx.decisionStale) {
    steps.push({ id: "priorizacion", label: "Decisión del Grupo Motor", done: false, blocked: "El Grupo Motor decidió sobre otra revisión del Perfil: hay que confirmar o actualizar su decisión en Priorización. COMPÁS no la sustituye." });
    return { next: ws, applied, steps };
  }
  if (!existing) {
    const proposal = compasPrioritisation(ctx.lines, table, ctx.recommendations.map(r => r.id));
    if (!proposal || !ctx.lectura) {
      steps.push({ id: "priorizacion", label: "Priorización", done: false, blocked: !ctx.lectura ? "El Perfil vigente todavía no se ha leído en el expediente." : "La tabla no relaciona ninguna recomendación con líneas del catálogo." });
      return { next: ws, applied, steps };
    }
    const result = createDeliberativePrioritySelection({
      lectura: ctx.lectura, citizenPrioritisation: ws.thematicPrioritisation, selectedScenarioIds: [], catalogModuleLinks: [],
      adoptedModuleIds: proposal.lines.map(l => l.moduleId), modality: "compas",
      compasProposal: { correspondenceId: proposal.correspondenceId, codes: proposal.codes },
      deliberationRationale: `Priorización COMPÁS aceptada sin decisión del Grupo Motor: tabla de correspondencias validada aplicada a las recomendaciones ${ctx.recommendations.map(r => r.id).join(", ")} del Perfil vigente.`,
      citizenInfluenceStatement: "La priorización COMPÁS no incorpora aportaciones de profesionales ni de la ciudadanía.",
      decidedBy: author, decisionDate: ctx.now.slice(0, 10), now: ctx.now,
    });
    if (!result.ok) {
      steps.push({ id: "priorizacion", label: "Priorización", done: false, blocked: result.violations.join(" ") });
      return { next: ws, applied, steps };
    }
    ws = { ...ws, deliberativePrioritySelection: result.selection };
    applied.push(`Priorización COMPÁS aceptada: ${proposal.lines.map(l => l.title).join(" · ")}.`);
  }
  steps.push({ id: "priorizacion", label: ws.deliberativePrioritySelection!.modality === "compas" ? "Priorización COMPÁS" : "Decisión del Grupo Motor", done: true });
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
      const baseline = sheet?.baselineValues?.map(v => `${v.series}: ${v.value} (${v.period}, ${v.source})`).join(" · ");
      return evaluationChoiceOptions(line.module, r.specific, baseline || undefined);
    });
    frameworks += 1;
    return { ...d, updatedAt: ctx.now, evaluationFramework: acceptPreselectedChoices(options, d.evaluationFramework?.objectiveChoices ? d.evaluationFramework : undefined) } as PlanPreparationDraft;
  });
  if (frameworks) {
    ws = { ...ws, planPreparationDrafts: withFramework };
    applied.push(`Marco de evaluación preseleccionado en ${frameworks} línea${frameworks === 1 ? "" : "s"}.`);
  }
  steps.push({ id: "marco", label: "Marco de evaluación", done: true });

  // 5. Necesidades no priorizadas.
  const target = (ws.planPreparationDrafts ?? []).find(d => d.municipalityId === ctx.municipalityId && adopted.includes(d.moduleId));
  if (target && target.unaddressedNeeds === undefined) {
    const needs = proposeUnaddressedNeeds({ recommendations: ctx.recommendations, rows: table.rows, lines: ctx.lines, adoptedModuleIds: adopted,
      decision: { decidedAt: selection.decidedAt, compas: selection.modality === "compas" } });
    ws = { ...ws, planPreparationDrafts: (ws.planPreparationDrafts ?? []).map(d => d === target ? { ...d, unaddressedNeeds: needs, updatedAt: ctx.now } : d) };
    applied.push(needs.length ? `${needs.length} necesidad${needs.length === 1 ? "" : "es"} no priorizada${needs.length === 1 ? "" : "s"} propuesta${needs.length === 1 ? "" : "s"}.` : "Registrado que ninguna recomendación quedó sin línea adoptada.");
  }
  steps.push({ id: "necesidades", label: "Necesidades no priorizadas", done: true });

  if (applied.length) ws = { ...ws, updatedAt: ctx.now };
  return { next: ws, applied, steps };
}
