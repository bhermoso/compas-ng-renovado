/** Validar, retirar y restaurar sin perder nada (decisión del responsable, 11/12/2026). */
import { describe, expect, it } from "vitest";
import {
  openWithdrawals, restoreActionPlan, restorePrioritySelection, validateProfileRevision,
  withdrawActionPlan, withdrawPrioritySelection, withdrawProfileValidation,
} from "../src/application/validation/validationWithdrawals";
import { isExternalProfileLibrary } from "../src/application/health-profile/externalProfiles";
import type { ExternalHealthProfile, ExternalProfileLibrary } from "../src/domain/health-profile/ExternalHealthProfile";
import type { DeliberativePrioritySelection } from "../src/domain/deliberative-prioritisation";
import type { PlanDocument } from "../src/domain/action-plan-catalog/PlanDocument";
import type { MunicipalityWorkspace } from "../src/domain/workspace";

const profile: ExternalHealthProfile = {
  schema: "compas-external-profile/v1", id: "p1", municipalityId: "m", title: "Perfil · revisión 0.11.0", period: "", author: "",
  createdAt: "2026-12-03T10:00:00Z", status: "validated", validatedBy: "Equipo", validatedAt: "2026-12-03T12:00:00Z",
  summary: "", text: "T", results: [], findings: [], limitations: [], areas: [], attachmentIds: [],
  choices: [{ target: "C1", decision: "chosen", by: "Equipo", at: "2026-12-03T11:00:00Z" }],
};
const library: ExternalProfileLibrary = { profiles: [profile], attachments: [], activeId: "p1" };

describe("Perfil", () => {
  it("retira la validación, conserva la elección y deja historial", () => {
    const out = withdrawProfileValidation(library, "p1", "Blas", "2026-12-11T10:00:00Z");
    const p = out.profiles[0];
    expect(p.status).toBe("review");
    expect(p.validatedBy).toBeUndefined();
    expect(p.choices).toEqual(profile.choices);
    expect(p.validationHistory).toEqual([
      { action: "validated", by: "Equipo", at: "2026-12-03T12:00:00Z" },
      { action: "withdrawn", by: "Blas", at: "2026-12-11T10:00:00Z" },
    ]);
    expect(isExternalProfileLibrary(out, "m")).toBe(true);
    const again = validateProfileRevision(out, "p1", "Blas", "2026-12-11T10:05:00Z").profiles[0];
    expect(again.status).toBe("validated");
    expect(again.validationHistory?.map(e => e.action)).toEqual(["validated", "withdrawn", "validated"]);
    expect(library.profiles[0]).toBe(profile);
  });
  it("exige identificar quién lo hace", () => {
    expect(() => withdrawProfileValidation(library, "p1", " ", "2026-12-11T10:00:00Z")).toThrow(/Identifícate/);
  });
});

const selection = { id: "dec1", decidedBy: "Grupo Motor", decidedAt: "2026-11-26T00:00:00Z", adoptedModuleIds: ["a"] } as unknown as DeliberativePrioritySelection;
const plan = (generatedAt: string): PlanDocument => ({ schemaVersion: 1, municipalityId: "m", generatedAt, status: "validated", validatedBy: "Blas", prioritySelectionId: "dec1" } as unknown as PlanDocument);
const ws = { municipality: { identity: { id: "m" } }, updatedAt: "2026-12-01T00:00:00Z", deliberativePrioritySelection: selection,
  validatedActionPlans: [plan("2026-12-01T00:00:00Z"), plan("2026-12-05T00:00:00Z")] } as unknown as MunicipalityWorkspace;

describe("decisión del Grupo Motor", () => {
  it("se retira y se restaura tal como estaba", () => {
    const out = withdrawPrioritySelection(ws, "Blas", "2026-12-11T10:00:00Z");
    expect(out.deliberativePrioritySelection).toBeUndefined();
    const [w] = openWithdrawals(out, "priority-selection");
    expect(w.selection).toBe(selection);
    const back = restorePrioritySelection(out, w.id, "Blas", "2026-12-11T10:10:00Z");
    expect(back.deliberativePrioritySelection).toBe(selection);
    expect(openWithdrawals(back, "priority-selection")).toEqual([]);
    expect(() => restorePrioritySelection(back, w.id, "Blas", "2026-12-11T10:20:00Z")).toThrow(/ya se restauró/);
  });
  it("no pisa una decisión registrada después", () => {
    const out = withdrawPrioritySelection(ws, "Blas", "2026-12-11T10:00:00Z");
    const w = openWithdrawals(out, "priority-selection")[0];
    expect(() => restorePrioritySelection({ ...out, deliberativePrioritySelection: { ...selection, id: "dec2" } }, w.id, "Blas", "2026-12-11T11:00:00Z")).toThrow(/Retírala antes/);
  });
});

describe("versiones validadas del Plan de Acción", () => {
  it("retira también la más reciente y la restaura", () => {
    const latest = plan("2026-12-05T00:00:00Z");
    const out = withdrawActionPlan(ws, latest, "Blas", "2026-12-11T10:00:00Z");
    expect(out.validatedActionPlans).toHaveLength(1);
    const [w] = openWithdrawals(out, "action-plan");
    expect(w.plan.generatedAt).toBe(latest.generatedAt);
    const back = restoreActionPlan(out, w.id, "Blas", "2026-12-11T10:10:00Z");
    expect(back.validatedActionPlans?.map(p => p.generatedAt).sort()).toEqual(["2026-12-01T00:00:00Z", "2026-12-05T00:00:00Z"]);
  });
  it("no retira una versión que una evaluación usa", () => {
    const evaluated = { ...ws, evaluationRounds: [{ municipalityId: "m", planGeneratedAt: "2026-12-05T00:00:00Z" }] } as unknown as MunicipalityWorkspace;
    expect(() => withdrawActionPlan(evaluated, plan("2026-12-05T00:00:00Z"), "Blas", "2026-12-11T10:00:00Z")).toThrow(/evaluación/);
  });
});
