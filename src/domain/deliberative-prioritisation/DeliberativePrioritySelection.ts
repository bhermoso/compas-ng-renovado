import type { LecturaEstrategicaLocal } from "../strategic-scenario";
import type { ThematicPrioritisation } from "../thematic-prioritisation";

/**
 * Decisión explícita del Grupo Motor entre la lectura estratégica y el PAI.
 * Conserva por separado las candidaturas técnicas, la evidencia ciudadana
 * disponible y la selección humana. El sistema nunca rellena esta entidad.
 */
/**
 * Prioridad que el Grupo Motor adopta sin que proceda de una recomendación del
 * Perfil: por priorización ciudadana o por su propia deliberación. Excepción
 * regulada a I-LHPM-23 (decisión del responsable de 28/11/2026): se registra
 * con su origen y su motivación, y se presenta siempre como «no procede del
 * Perfil».
 */
export interface GroupMotorOwnPriority {
  id: string;
  title: string;
  origin: "citizen-prioritisation" | "group-motor-deliberation";
  /** Temáticas de la priorización ciudadana en las que se apoya (origen ciudadano). */
  citizenTopicIds: string[];
  /** Líneas del catálogo con las que se relaciona (informativo; la adopción va aparte). */
  catalogModuleIds: string[];
  rationale: string;
}

export const OWN_PRIORITY_ORIGIN_LABELS: Record<GroupMotorOwnPriority["origin"], string> = {
  "citizen-prioritisation": "Priorización ciudadana",
  "group-motor-deliberation": "Deliberación del Grupo Motor",
};

/**
 * Quién prioriza: el Grupo Motor solo, o con profesionales y ciudadanía; o,
 * sin decisión del Grupo Motor, la priorización que propone COMPÁS desde la
 * tabla de correspondencias validada y que acepta una persona (12/12/2026).
 */
export type PrioritisationModality = "grupo-motor" | "ampliada" | "compas";

export const PRIORITISATION_MODALITY_LABELS: Record<PrioritisationModality, string> = {
  "grupo-motor": "Priorización soberana del Grupo Motor",
  ampliada: "Priorización ampliada con profesionales y ciudadanía",
  compas: "Propuesta de Plan de Acción de COMPÁS aceptada",
};

/** Modalidades que registra el Grupo Motor en su decisión. La de COMPÁS se acepta con su propio botón. */
export const GROUP_MOTOR_MODALITIES: readonly PrioritisationModality[] = ["grupo-motor", "ampliada"];

export interface DeliberativePrioritySelection {
  id: string;
  municipalityId: string;
  sourceLecturaId: string;
  sourcePSLId: string;
  sourcePSLVersion: string;
  candidateScenarioIds: string[];
  /** Recomendaciones del Perfil citadas como apoyo de alguna línea adoptada. */
  selectedScenarioIds: string[];
  /**
   * Apoyo opcional de una línea en una recomendación del Perfil. Desde el
   * 08/12/2026 el Grupo Motor decide líneas: las recomendaciones son un resumen
   * informativo previo y citarlas como apoyo no es obligatorio. En decisiones
   * anteriores puede incluir relaciones con líneas no adoptadas.
   */
  catalogModuleLinks?: Array<{ scenarioId: string; moduleId: string }>;
  /**
   * Líneas del catálogo que el Grupo Motor adopta para el Plan de Acción. Solo
   * estas pasan al Plan y a «<Municipio> elige». Ausente en las decisiones
   * registradas antes del 08/12/2026, que no distinguían relación y adopción:
   * esas decisiones no tienen líneas adoptadas hasta que se revisen.
   */
  adoptedModuleIds?: string[];
  /** Modalidad de la priorización (desde el 08/12/2026). */
  modality?: PrioritisationModality;
  /** Prioridades soberanas del Grupo Motor que no proceden del Perfil. */
  ownPriorities?: GroupMotorOwnPriority[];
  citizenTopicIds: string[];
  sourceCitizenPrioritisationUpdatedAt?: string;
  deliberationRationale: string;
  citizenInfluenceStatement: string;
  decidedBy: string;
  /** «technical-team»: la persona que acepta la propuesta de Plan de Acción de COMPÁS. */
  decidedByRole: "group-motor" | "technical-team";
  /** Preselección aceptada: tabla de correspondencias aplicada y códigos de línea y objetivos. */
  compasProposal?: { correspondenceId: string; codes: string[] };
  decidedAt: string;
  requiresHumanValidation: true;
}

export type CreateDeliberativePrioritySelectionResult =
  | { ok: true; selection: DeliberativePrioritySelection }
  | { ok: false; violations: readonly string[] };

export interface CreateDeliberativePrioritySelectionInput {
  lectura: LecturaEstrategicaLocal;
  citizenPrioritisation?: ThematicPrioritisation;
  selectedScenarioIds: readonly string[];
  catalogModuleLinks?: readonly { scenarioId: string; moduleId: string }[];
  /** Líneas que adopta el Grupo Motor. */
  adoptedModuleIds?: readonly string[];
  modality?: PrioritisationModality;
  compasProposal?: { correspondenceId: string; codes: readonly string[] };
  ownPriorities?: readonly Omit<GroupMotorOwnPriority, "id">[];
  deliberationRationale: string;
  citizenInfluenceStatement: string;
  decidedBy: string;
  now?: string;
  /** Fecha en que el Grupo Motor adoptó la decisión (AAAA-MM-DD); si falta, la del registro. */
  decisionDate?: string;
}

export function createDeliberativePrioritySelection(
  input: CreateDeliberativePrioritySelectionInput
): CreateDeliberativePrioritySelectionResult {
  const candidateScenarioIds = input.lectura.escenarios.map((scenario) => scenario.id);
  const candidateIds = new Set(candidateScenarioIds);
  const selectedScenarioIds = [...new Set(input.selectedScenarioIds)];
  const catalogModuleLinks = [...new Map(
    (input.catalogModuleLinks ?? []).map((link) => [`${link.scenarioId}:${link.moduleId}`, { ...link }])
  ).values()];
  const violations: string[] = [];
  const citizenSelected = new Set(input.citizenPrioritisation?.selectedTopicIds ?? []);
  const ownPriorities: GroupMotorOwnPriority[] = (input.ownPriorities ?? []).map((own, index) => ({
    id: `propia-${index + 1}`,
    title: own.title.trim(),
    origin: own.origin,
    citizenTopicIds: own.origin === "citizen-prioritisation" ? [...new Set(own.citizenTopicIds)] : [],
    catalogModuleIds: [...new Set(own.catalogModuleIds)],
    rationale: own.rationale.trim(),
  }));

  const adoptedModuleIds = [...new Set(input.adoptedModuleIds ?? [])];
  if (adoptedModuleIds.length === 0) {
    violations.push("G-DPS-2: el Grupo Motor debe adoptar al menos una línea del Plan de Acción");
  }
  if (!input.modality || !(input.modality in PRIORITISATION_MODALITY_LABELS)) {
    violations.push("G-DPS-12: debe indicarse la modalidad de la priorización");
  }
  if (ownPriorities.some((own) => own.title.length === 0 || own.rationale.length === 0)) {
    violations.push("G-DPS-8: cada prioridad propia necesita un título y su motivación");
  }
  if (ownPriorities.some((own) => own.origin === "citizen-prioritisation" &&
    (own.citizenTopicIds.length === 0 || own.citizenTopicIds.some((id) => !citizenSelected.has(id))))) {
    violations.push("G-DPS-9: una prioridad de origen ciudadano debe apoyarse en temáticas registradas en la priorización ciudadana");
  }
  if (selectedScenarioIds.some((id) => !candidateIds.has(id))) {
    violations.push("G-DPS-3: la selección contiene candidaturas ajenas a la Lectura Estratégica");
  }
  if (catalogModuleLinks.some((link) => !selectedScenarioIds.includes(link.scenarioId))) {
    violations.push("G-DPS-7: todo módulo catalogado debe vincularse a una candidatura seleccionada");
  }
  if (catalogModuleLinks.some((link) => !adoptedModuleIds.includes(link.moduleId))) {
    violations.push("G-DPS-11: una recomendación del Perfil solo puede citarse como apoyo de una línea adoptada");
  }
  if (input.deliberationRationale.trim().length === 0) {
    violations.push("G-DPS-4: debe documentarse la motivación de la deliberación");
  }
  if (input.citizenInfluenceStatement.trim().length === 0) {
    violations.push("G-DPS-5: debe documentarse cómo influyó el conocimiento ciudadano, incluida su ausencia");
  }
  if (input.decidedBy.trim().length === 0) {
    violations.push("G-DPS-6: debe identificarse al Grupo Motor que adopta la selección");
  }

  const registeredAt = input.now ?? new Date().toISOString();
  const decisionDate = input.decisionDate?.trim();
  if (decisionDate) {
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(decisionDate)
      && !Number.isNaN(Date.parse(`${decisionDate}T00:00:00Z`))
      && new Date(`${decisionDate}T00:00:00Z`).toISOString().slice(0, 10) === decisionDate;
    if (!valid) {
      violations.push("G-DPS-10: la fecha de la decisión debe ser una fecha válida (AAAA-MM-DD)");
    } else if (decisionDate > registeredAt.slice(0, 10)) {
      violations.push("G-DPS-10: la fecha de la decisión no puede ser posterior a la de su registro");
    }
  }

  if (violations.length > 0) return { ok: false, violations };

  // Mediodía UTC: la fecha se muestra igual en cualquier huso horario español.
  const decidedAt = decisionDate ? `${decisionDate}T12:00:00.000Z` : registeredAt;
  return {
    ok: true,
    selection: {
      // La fecha de sesión puede repetirse en registros distintos.
      id: `priority-selection-${input.lectura.id}-${registeredAt}`,
      municipalityId: input.lectura.municipalityId,
      sourceLecturaId: input.lectura.id,
      sourcePSLId: input.lectura.sourcePSLId,
      sourcePSLVersion: input.lectura.sourcePSLVersion,
      candidateScenarioIds,
      selectedScenarioIds,
      catalogModuleLinks,
      adoptedModuleIds,
      ...(input.modality ? { modality: input.modality } : {}),
      ...(ownPriorities.length > 0 ? { ownPriorities } : {}),
      citizenTopicIds: [...(input.citizenPrioritisation?.selectedTopicIds ?? [])],
      sourceCitizenPrioritisationUpdatedAt: input.citizenPrioritisation?.updatedAt,
      deliberationRationale: input.deliberationRationale.trim(),
      citizenInfluenceStatement: input.citizenInfluenceStatement.trim(),
      decidedBy: input.decidedBy.trim(),
      decidedByRole: input.modality === "compas" ? "technical-team" : "group-motor",
      ...(input.modality === "compas" && input.compasProposal
        ? { compasProposal: { correspondenceId: input.compasProposal.correspondenceId, codes: [...input.compasProposal.codes] } } : {}),
      decidedAt,
      requiresHumanValidation: true,
    },
  };
}

export function isDeliberativePrioritySelectionStale(
  selection: DeliberativePrioritySelection,
  lectura: LecturaEstrategicaLocal,
  citizenPrioritisation?: ThematicPrioritisation
): boolean {
  const currentCandidateIds = lectura.escenarios.map((scenario) => scenario.id);
  return (
    selection.municipalityId !== lectura.municipalityId ||
    selection.sourceLecturaId !== lectura.id ||
    selection.sourcePSLId !== lectura.sourcePSLId ||
    selection.sourcePSLVersion !== lectura.sourcePSLVersion ||
    selection.sourceCitizenPrioritisationUpdatedAt !== citizenPrioritisation?.updatedAt ||
    selection.candidateScenarioIds.length !== currentCandidateIds.length ||
    selection.candidateScenarioIds.some((id, index) => id !== currentCandidateIds[index])
  );
}

export function doesDeliberativePrioritySelectionMatchLectura(
  selection: DeliberativePrioritySelection,
  lectura: LecturaEstrategicaLocal
): boolean {
  const currentCandidateIds = lectura.escenarios.map((scenario) => scenario.id);
  const candidateIds = new Set(currentCandidateIds);
  return (
    selection.municipalityId === lectura.municipalityId &&
    selection.sourceLecturaId === lectura.id &&
    selection.sourcePSLId === lectura.sourcePSLId &&
    selection.sourcePSLVersion === lectura.sourcePSLVersion &&
    selection.candidateScenarioIds.length === currentCandidateIds.length &&
    selection.candidateScenarioIds.every((id, index) => id === currentCandidateIds[index]) &&
    (selection.selectedScenarioIds.length > 0 || (selection.ownPriorities?.length ?? 0) > 0 || (selection.adoptedModuleIds?.length ?? 0) > 0) &&
    selection.selectedScenarioIds.every((id) => candidateIds.has(id))
  );
}

/**
 * La decisión se registró antes de separar relación y adopción de líneas: no
 * tiene líneas adoptadas y el Grupo Motor debe decidirlas en «Priorización».
 */
export function selectionNeedsLineAdoption(selection: DeliberativePrioritySelection): boolean {
  return selection.adoptedModuleIds === undefined;
}
