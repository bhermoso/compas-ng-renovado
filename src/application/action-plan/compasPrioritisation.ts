import type { ActionPlanCatalogModule } from "../../domain/action-plan-catalog/ActionPlanCatalog";
import { createIncludedActionPlanDraft, type PlanPreparationDecision, type PlanPreparationDraft } from "../../domain/action-plan-catalog/PlanPreparationDraft";
import type { MunicipalChoiceLine } from "./municipalChoice";
import { proposedMarks, type RecommendationLineCorrespondence } from "./recommendationLineCorrespondence";

/**
 * Propuesta de Plan de Acción de COMPÁS (decisión del responsable, 12/12/2026).
 *
 * Sin decisión vigente del Grupo Motor, Priorización presenta una preselección
 * de líneas y objetivos. COMPÁS no la infiere: aplica la tabla de
 * correspondencias recomendación → línea validada por una persona
 * (CONTRACT-ACTION-PLAN-CATALOG §15 bis) a las recomendaciones del Perfil
 * vigente que el equipo técnico no ha descartado.
 */
const ASSETS_LINE = "bem-2027-2030";
const ASSETS_GENERAL = "BEM-L-OG4";
const ASSETS_SPECIFICS = ["BEM-L-OE4.1", "BEM-L-OE4.2"];

export interface CompasPrioritisationLine {
  moduleId: string;
  title: string;
  /** Recomendaciones del Perfil que justifican la línea. */
  recommendationIds: string[];
  /** Objetivos generales y específicos preseleccionados. Vacío: la línea entera. */
  generals: Array<{
    code: string;
    label: string;
    recommendationIds: string[];
    specifics: Array<{ code: string; label: string; indicator?: string; recommendationIds: string[] }>;
  }>;
  /** La tabla relaciona la línea sin precisar objetivos: entran todos. */
  wholeLine: boolean;
}

export interface CompasPrioritisation {
  correspondenceId: string;
  validatedBy?: string;
  validatedAt?: string;
  lines: CompasPrioritisationLine[];
  /** Códigos preseleccionados (línea, objetivos generales y específicos). */
  codes: string[];
}

export function compasPrioritisation(
  lines: readonly MunicipalChoiceLine[],
  table: RecommendationLineCorrespondence | undefined,
  recommendationIds: readonly string[],
): CompasPrioritisation | undefined {
  if (!table || table.status !== "validated") return undefined;
  const { marked, reasons } = proposedMarks(lines, table, recommendationIds);
  // Mapeo y recomendación de activos, siempre (decisión del responsable, 19/12/2026): la distancia
  // entre recursos y activos de Localiza Salud es trabajo de todo Plan de Acción. Si la línea de
  // Bienestar emocional ya entra entera, ya los incluye.
  const bem = lines.find(line => line.moduleId === ASSETS_LINE);
  const bemWhole = !!bem && marked.has(bem.moduleId) && !bem.generals.some(g => marked.has(g.code));
  if (marked.size > 0 && bem && !bemWhole && bem.generals.some(g => g.code === ASSETS_GENERAL)) {
    for (const code of [bem.moduleId, ASSETS_GENERAL, ...ASSETS_SPECIFICS]) marked.add(code);
  }
  const out: CompasPrioritisationLine[] = [];
  for (const line of lines) {
    if (!marked.has(line.moduleId)) continue;
    const generals = line.generals
      .filter(general => marked.has(general.code))
      .map(general => ({
        code: general.code,
        label: general.label,
        recommendationIds: reasons.get(general.code) ?? [],
        specifics: general.specifics.filter(s => marked.has(s.code)).map(s => ({
          code: s.code, label: s.label, ...(s.indicator ? { indicator: s.indicator } : {}),
          recommendationIds: reasons.get(s.code) ?? [],
        })),
      }));
    out.push({
      moduleId: line.moduleId,
      title: line.title,
      recommendationIds: reasons.get(line.moduleId) ?? [],
      generals,
      wholeLine: generals.length === 0,
    });
  }
  if (out.length === 0) return undefined;
  return {
    correspondenceId: table.id,
    ...(table.validatedBy ? { validatedBy: table.validatedBy } : {}),
    ...(table.validatedAt ? { validatedAt: table.validatedAt } : {}),
    lines: out,
    codes: [...marked].sort(),
  };
}

/**
 * Borrador del Plan de Acción de una línea preseleccionada: entran el objetivo
 * estratégico, los objetivos preseleccionados y el indicador de cada objetivo
 * específico. Lo no preseleccionado queda excluido y se puede volver a incluir.
 * Una línea preseleccionada sin objetivos entra entera.
 */
export function compasPlanDraft(
  module: ActionPlanCatalogModule,
  municipalityId: string,
  codes: ReadonlySet<string>,
  updatedAt: string,
): PlanPreparationDraft {
  const whole = !module.generalObjectives.some(general =>
    codes.has(general.code) || general.specificObjectives.some(s => codes.has(s.code)));
  const draft = createIncludedActionPlanDraft(module, municipalityId, undefined, updatedAt);
  if (whole) return draft;
  const decisions: Record<string, PlanPreparationDecision> = { [module.id]: draft.decisions[module.id] };
  for (const general of module.generalObjectives) {
    const generalIn = codes.has(general.code);
    decisions[general.code] = { status: generalIn ? "included" : "excluded", sourceText: general.title };
    for (const specific of general.specificObjectives) {
      const specificIn = generalIn && codes.has(specific.code);
      decisions[specific.code] = { status: specificIn ? "included" : "excluded", sourceText: specific.title };
      decisions[specific.indicator.code] = { status: specificIn ? "included" : "excluded", sourceText: specific.indicator.title };
    }
  }
  return { ...draft, decisions };
}

export interface CompasPlanDraftsResult {
  drafts: PlanPreparationDraft[];
  /** Borradores de otra versión del catálogo que se sustituyen; van al historial del expediente. */
  archived: { replacedAt: string; replacementVersion: string; draft: PlanPreparationDraft }[];
}

/**
 * Borradores del Plan tras aceptar la propuesta de Plan de Acción de COMPÁS. Un borrador de la
 * misma versión del catálogo es trabajo vigente y se conserva. Uno de otra
 * versión no se puede editar: pasa al historial y lo sustituye el
 * preseleccionado (decisión del responsable, 12/12/2026).
 */
export function compasPlanDrafts(
  drafts: readonly PlanPreparationDraft[],
  moduleIds: readonly string[],
  catalog: readonly ActionPlanCatalogModule[],
  municipalityId: string,
  codes: ReadonlySet<string>,
  now: string,
): CompasPlanDraftsResult {
  const archived: CompasPlanDraftsResult["archived"] = [];
  const replaced = new Set<string>();
  const created: PlanPreparationDraft[] = [];
  for (const moduleId of moduleIds) {
    const module = catalog.find(m => m.id === moduleId);
    if (!module) continue;
    const prior = drafts.find(d => d.municipalityId === municipalityId && d.moduleId === moduleId);
    if (prior && prior.version === module.version) continue;
    if (prior) {
      archived.push({ replacedAt: now, replacementVersion: module.version, draft: JSON.parse(JSON.stringify(prior)) as PlanPreparationDraft });
      replaced.add(moduleId);
    }
    created.push(compasPlanDraft(module, municipalityId, codes, now));
  }
  return {
    drafts: [...drafts.filter(d => d.municipalityId !== municipalityId || !replaced.has(d.moduleId)), ...created],
    archived,
  };
}

/** Herramienta de medición de un indicador: la de su ficha de referencia o, si no hay ficha, su fuente propuesta. */
export function indicatorMeasurementTool(indicator: ActionPlanCatalogModule["generalObjectives"][number]["specificObjectives"][number]["indicator"]): string {
  return indicator.measureReference?.instrument || indicator.suggestedSource;
}
