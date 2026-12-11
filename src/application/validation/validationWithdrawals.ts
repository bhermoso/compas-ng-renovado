/**
 * Validar, retirar y restaurar (decisión del responsable, 11/12/2026).
 *
 * Perfil: la revisión vuelve a «en revisión» y su elección se puede cambiar de
 * nuevo; el historial de validación queda en la propia revisión.
 * Decisión del Grupo Motor y versiones validadas del Plan de Acción: el registro
 * retirado sale del expediente activo y se conserva en `validationWithdrawals`,
 * desde donde se restaura tal como estaba. Funciones puras.
 */
import type { ExternalProfileLibrary, ExternalHealthProfile } from "../../domain/health-profile/ExternalHealthProfile";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { PlanDocument } from "../../domain/action-plan-catalog/PlanDocument";
import { planHasEvaluation } from "../../domain/action-plan-catalog/PlanDocument";
import type { ValidationWithdrawal } from "../../domain/validation/ValidationWithdrawal";

const need = (by: string) => { if (!by.trim()) throw new Error("Identifícate para registrar el cambio."); };

/** Historial de una revisión validada antes de que existiera el historial. */
function historyOf(p: ExternalHealthProfile) {
  if (p.validationHistory?.length) return p.validationHistory;
  return p.status === "validated" && p.validatedBy && p.validatedAt ? [{ action: "validated" as const, by: p.validatedBy, at: p.validatedAt }] : [];
}

export function validateProfileRevision(library: ExternalProfileLibrary, id: string, by: string, at: string): ExternalProfileLibrary {
  need(by);
  const p = library.profiles.find(x => x.id === id);
  if (!p) throw new Error("La revisión ya no existe.");
  if (p.status === "validated") return library;
  return { ...library, profiles: library.profiles.map(x => x.id !== id ? x : {
    ...x, status: "validated", validatedBy: by, validatedAt: at,
    validationHistory: [...historyOf(x), { action: "validated", by, at }],
  }) };
}

export function withdrawProfileValidation(library: ExternalProfileLibrary, id: string, by: string, at: string): ExternalProfileLibrary {
  need(by);
  const p = library.profiles.find(x => x.id === id);
  if (!p) throw new Error("La revisión ya no existe.");
  if (p.status !== "validated") return library;
  return { ...library, profiles: library.profiles.map(x => {
    if (x.id !== id) return x;
    const next: ExternalHealthProfile = { ...x, status: "review", validationHistory: [...historyOf(x), { action: "withdrawn", by, at }] };
    delete next.validatedBy; delete next.validatedAt;
    return next;
  }) };
}

const withdrawalId = (at: string) => `retirada-${at}-${Math.random().toString(36).slice(2, 8)}`;

export function withdrawPrioritySelection(ws: MunicipalityWorkspace, by: string, at: string): MunicipalityWorkspace {
  need(by);
  const selection = ws.deliberativePrioritySelection;
  if (!selection) throw new Error("No hay decisión del Grupo Motor registrada.");
  const next: MunicipalityWorkspace = { ...ws, updatedAt: at,
    validationWithdrawals: [...(ws.validationWithdrawals ?? []), { kind: "priority-selection", id: withdrawalId(at), selection, withdrawnBy: by, withdrawnAt: at }] };
  delete next.deliberativePrioritySelection;
  return next;
}

/** Restaura una decisión retirada si no hay otra registrada después. */
export function restorePrioritySelection(ws: MunicipalityWorkspace, withdrawalId: string, by: string, at: string): MunicipalityWorkspace {
  need(by);
  const w = ws.validationWithdrawals?.find(x => x.id === withdrawalId);
  if (!w || w.kind !== "priority-selection") throw new Error("La decisión retirada ya no existe.");
  if (w.restoredAt) throw new Error("Esta decisión ya se restauró.");
  if (ws.deliberativePrioritySelection) throw new Error("Hay otra decisión del Grupo Motor registrada. Retírala antes de restaurar esta.");
  return { ...ws, updatedAt: at, deliberativePrioritySelection: w.selection,
    validationWithdrawals: ws.validationWithdrawals!.map(x => x.id === withdrawalId ? { ...x, restoredBy: by, restoredAt: at } : x) };
}

const samePlan = (a: PlanDocument, b: PlanDocument) =>
  a.schemaVersion === b.schemaVersion && a.municipalityId === b.municipalityId && a.status === b.status && a.generatedAt === b.generatedAt && a.validatedBy === b.validatedBy;

export function canWithdrawActionPlan(ws: MunicipalityWorkspace, plan: PlanDocument): string | true {
  const matches = (ws.validatedActionPlans ?? []).filter(d => samePlan(d, plan));
  if (matches.length !== 1) return "Versión duplicada o ambigua: requiere revisión.";
  if (planHasEvaluation(plan, ws.evaluationRounds ?? [])) return "Una evaluación hace referencia a esta versión: retira antes la evaluación.";
  return true;
}

export function withdrawActionPlan(ws: MunicipalityWorkspace, plan: PlanDocument, by: string, at: string): MunicipalityWorkspace {
  need(by);
  const ok = canWithdrawActionPlan(ws, plan);
  if (ok !== true) throw new Error(ok);
  const match = ws.validatedActionPlans!.find(d => samePlan(d, plan))!;
  return { ...ws, updatedAt: at, validatedActionPlans: ws.validatedActionPlans!.filter(d => d !== match),
    validationWithdrawals: [...(ws.validationWithdrawals ?? []), { kind: "action-plan", id: withdrawalId(at), plan: match, withdrawnBy: by, withdrawnAt: at }] };
}

export function restoreActionPlan(ws: MunicipalityWorkspace, withdrawalId: string, by: string, at: string): MunicipalityWorkspace {
  need(by);
  const w = ws.validationWithdrawals?.find(x => x.id === withdrawalId);
  if (!w || w.kind !== "action-plan") throw new Error("La versión retirada ya no existe.");
  if (w.restoredAt) throw new Error("Esta versión ya se restauró.");
  if ((ws.validatedActionPlans ?? []).some(d => samePlan(d, w.plan))) throw new Error("Esta versión ya está entre las validadas.");
  return { ...ws, updatedAt: at, validatedActionPlans: [...(ws.validatedActionPlans ?? []), w.plan],
    validationWithdrawals: ws.validationWithdrawals!.map(x => x.id === withdrawalId ? { ...x, restoredBy: by, restoredAt: at } : x) };
}

/** Retiradas pendientes de restaurar, de la más reciente a la más antigua. */
export function openWithdrawals<K extends ValidationWithdrawal["kind"]>(ws: Pick<MunicipalityWorkspace, "validationWithdrawals">, kind: K): Extract<ValidationWithdrawal, { kind: K }>[] {
  return (ws.validationWithdrawals ?? []).filter((w): w is Extract<ValidationWithdrawal, { kind: K }> => w.kind === kind && !w.restoredAt)
    .sort((a, b) => b.withdrawnAt.localeCompare(a.withdrawnAt));
}
