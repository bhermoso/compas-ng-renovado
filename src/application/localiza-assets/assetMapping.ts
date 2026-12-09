import type { MunicipalityWorkspace } from "../../domain/workspace";
import { latestValidatedPlan } from "../../domain/action-plan-catalog/PlanDocument";
import { profileAssetCapacity } from "./profileAssetCapacity";
import { createCandidates, type CandidateRow } from "./assetCandidates";

export interface MappingLine { moduleId: string; version: string; title: string }
export interface AssetMapping {
  id: string;
  municipalityId: string;
  planGeneratedAt: string;
  prioritySelectionId: string;
  line: MappingLine;
  sessionDate: string;
  instrument: string;
  origin: { documentId: string; documentTitle: string; locator: string };
  recordedBy: string;
  recordedAt: string;
  resources: { atomId: string; nombre: string }[];
  reviewedCandidates: { id: string; name: string }[];
  identifiedCandidates: { id: string; name: string }[];
  note: string;
}

/** Only an actual line in the latest validated Plan with the current decision. */
export function mappingPlan(workspace: MunicipalityWorkspace, decisionCurrent: boolean) {
  const municipalityId = workspace.municipality.identity.id;
  const decision = workspace.deliberativePrioritySelection;
  const plan = latestValidatedPlan(workspace.validatedActionPlans ?? [], municipalityId);
  if (!decisionCurrent || !decision || decision.municipalityId !== municipalityId ||
      !plan || plan.prioritySelectionId !== decision.id) return undefined;
  const lines: MappingLine[] = (plan.moduleVersions ?? []).flatMap(m => {
    const title = plan.lineEvaluationFrameworks?.find(l => l.moduleId === m.moduleId)?.moduleTitle;
    return title && decision.adoptedModuleIds?.includes(m.moduleId) &&
      plan.paragraphs.some(p => p.heading && p.text === title) ? [{ ...m, title }] : [];
  });
  return lines.length ? { plan, lines } : undefined;
}

export interface MappingInput {
  planGeneratedAt: string;
  moduleId: string;
  sessionDate: string;
  instrument: string;
  documentId: string;
  locator: string;
  recordedBy: string;
  resourceIds: string[];
  reviewedCandidateIds: string[];
  identified: CandidateRow[];
  note: string;
}

/** One atomic update to the expediente, preserving the Plan and the prior maps.
 * The instrument is declared by the operator; no survey format is prescribed.
 */
export function recordAssetMapping(workspace: MunicipalityWorkspace, decisionCurrent: boolean,
  input: MappingInput, now = new Date().toISOString(), id = crypto.randomUUID()): MunicipalityWorkspace {
  const basis = mappingPlan(workspace, decisionCurrent);
  const line = basis?.lines.find(l => l.moduleId === input.moduleId);
  if (!basis || !line || basis.plan.generatedAt !== input.planGeneratedAt)
    throw new Error("Revisa el Plan de Acción vigente y sus líneas adoptadas antes de registrar el mapeo.");
  const day = input.sessionDate.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(Date.parse(day)) ||
      new Date(day).toISOString().slice(0, 10) !== day || day > now.slice(0, 10) ||
      day < basis.plan.generatedAt.slice(0, 10))
    throw new Error("Indica la fecha real del mapeo, desde la validación del Plan y no posterior a hoy.");
  const instrument = input.instrument.trim(), recordedBy = input.recordedBy.trim(), locator = input.locator.trim();
  if (!instrument || !recordedBy || !locator) throw new Error("Identifica la sesión o instrumento, el autor y el localizador documental.");
  const municipalityId = workspace.municipality.identity.id;
  const document = workspace.repository.documents.find(d => d.id === input.documentId && d.municipalityId === municipalityId &&
    d.status !== "archived" && d.status !== "rejected" && d.kind !== "localiza-salud");
  if (!document) throw new Error("Selecciona el documento del expediente que acredita la sesión.");
  const capacity = profileAssetCapacity(workspace);
  const resources = [...new Set(input.resourceIds)].map(atomId => {
    const r = capacity.records.find(a => a.atomId === atomId);
    if (!r) throw new Error("Un recurso seleccionado ya no figura en Localiza Salud. Coteja el listado.");
    return { atomId, nombre: r.nombre };
  });
  const reviewedCandidates = [...new Set(input.reviewedCandidateIds)].map(candidateId => {
    const c = capacity.pendingCandidates.find(a => a.id === candidateId);
    if (!c) throw new Error("Un candidato seleccionado ya no está pendiente. Coteja el registro.");
    return { id: c.id, name: c.name };
  });
  if (input.identified.some(r => !r.name.trim() || !r.locator?.trim()))
    throw new Error("Cada recurso identificado necesita nombre y localizador en el documento de la sesión.");
  const origin = { documentId: document.id, documentTitle: document.title };
  const existing = workspace.assetCandidates ?? [];
  const created = createCandidates({ municipalityId, origin, rows: input.identified,
    existing, by: recordedBy, now });
  if (created.skipped) throw new Error("Hay candidatos duplicados en la sesión o el expediente; revisa las filas y selecciona los ya registrados.");
  const newCandidates = created.created.map((c, i) => ({ ...c, id: "candidato-mapeo-" + id + "-" + i }));
  if (!resources.length && !reviewedCandidates.length && !newCandidates.length && !input.note.trim())
    throw new Error("Registra el resultado de la sesión, incluso si no identificó recursos.");
  const mapping: AssetMapping = {
    id, municipalityId, planGeneratedAt: basis.plan.generatedAt, prioritySelectionId: basis.plan.prioritySelectionId!,
    line, sessionDate: day, instrument, origin: { ...origin, locator }, recordedBy, recordedAt: now,
    resources, reviewedCandidates, identifiedCandidates: newCandidates.map(c => ({ id: c.id, name: c.name })), note: input.note.trim(),
  };
  if ((workspace.assetMappings ?? []).some(m => m.id === id)) throw new Error("El mapeo ya está registrado.");
  return { ...workspace, assetMappings: [...(workspace.assetMappings ?? []), mapping],
    assetCandidates: [...existing, ...newCandidates], updatedAt: now };
}

/** Compare recorded mentions, not the actual existence or effectiveness of resources. */
export function compareAssetMappings(previous: AssetMapping, next: AssetMapping) {
  if (previous.municipalityId !== next.municipalityId || previous.line.moduleId !== next.line.moduleId)
    throw new Error("Solo se comparan mapeos del mismo expediente y línea.");
  return {
    added: next.resources.filter(r => !previous.resources.some(p => p.atomId === r.atomId)),
    noLongerMentioned: previous.resources.filter(r => !next.resources.some(n => n.atomId === r.atomId)),
    retained: next.resources.filter(r => previous.resources.some(p => p.atomId === r.atomId)),
    previousCandidates: previous.identifiedCandidates.length,
    nextCandidates: next.identifiedCandidates.length,
  };
}
