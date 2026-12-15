import { describe, expect, it } from "vitest";
import { runCompasAutopilot } from "../src/application/action-plan/compasAutopilot";
import { municipalChoiceLine } from "../src/application/action-plan/municipalChoice";
import { createCompleteMunicipalityWorkspace } from "../src/application/workspace";
import { ACTION_PLAN_CATALOG } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { evaluationFrameworkStatus } from "../src/domain/action-plan-catalog/PlanPreparationDraft";
import { buildDefinitiveActionPlanProjection } from "../src/domain/action-plan-catalog/DefinitiveActionPlanProjection";
import type { LecturaEstrategicaLocal } from "../src/domain/strategic-scenario";
import { LECTURA_COMPLEJA } from "./strategic-scenario-fixtures";
import { createCorrespondence } from "../src/application/action-plan/recommendationLineCorrespondence";

const LECTURA: LecturaEstrategicaLocal = { ...LECTURA_COMPLEJA, escenarios: [], hasTranslatableContent: false };
const lines = ACTION_PLAN_CATALOG.map(municipalChoiceLine);
const recommendations = [
  { id: "R1", text: "Contrastar. Bienestar emocional y relaciones. Comprobar la soledad y los apoyos mutuos que existen." },
  { id: "R2", text: "Participación de quienes no estuvieron. Comprobar las preferencias." },
  { id: "R3", text: "Tabaco, alcohol, otras drogas y pantallas. Conocer el consumo." },
];
const NOW = "2026-12-12T18:00:00.000Z";
const lineId = (re: RegExp) => lines.find(l => re.test(l.title))!;
// Tabla declarada por el responsable: COMPÁS no la propone (13/12/2026).
const declared = (validate: boolean) => createCorrespondence({ municipalityId: "m", profileId: "p1", lines, recordedBy: "Blas", validate, now: "2026-12-12T17:00:00.000Z", rows: [
  { recommendationId: "R1", moduleId: lineId(/bienestar emocional/i).moduleId, specificCodes: lineId(/bienestar emocional/i).generals[0].specifics.slice(0, 2).map(s => s.code) },
  { recommendationId: "R3", moduleId: lineId(/adicciones/i).moduleId, specificCodes: [] },
] });
const base = () => ({ workspace: { ...createCompleteMunicipalityWorkspace({ id: "m", name: "Ensayo" }), recommendationLineCorrespondences: [declared(true)] }, municipalityId: "m", profileId: "p1",
  recommendations, catalog: ACTION_PLAN_CATALOG, lines, lectura: LECTURA, decisionStale: false, author: "Blas", now: NOW });

describe("Asistente de propuestas de COMPÁS", () => {
  it("lleva un expediente sin decisiones del Perfil al Plan completo en una pasada", () => {
    const r = runCompasAutopilot(base());
    expect(r.applied.length).toBeGreaterThanOrEqual(4);
    const ws = r.next;
    expect(ws.recommendationLineCorrespondences?.[0].status).toBe("validated");
    expect(ws.deliberativePrioritySelection?.modality).toBe("compas");
    const adopted = ws.deliberativePrioritySelection!.adoptedModuleIds!;
    const modules = ACTION_PLAN_CATALOG.filter(m => adopted.includes(m.id));
    const projection = buildDefinitiveActionPlanProjection("m", modules, ws.planPreparationDrafts);
    expect(projection.length).toBe(adopted.length);
    for (const line of projection) {
      const draft = ws.planPreparationDrafts!.find(d => d.moduleId === line.module.id)!;
      expect(evaluationFrameworkStatus(draft.evaluationFramework, line.rows.map(x => x.specific.code)).state).toBe("complete");
    }
    expect(ws.planPreparationDrafts!.some(d => d.unaddressedNeeds?.some(n => n.sourceAreaId === "R2"))).toBe(true);
    // Una segunda pasada no tiene nada que hacer.
    expect(runCompasAutopilot({ ...base(), workspace: ws }).applied).toEqual([]);
  });
  it("no sustituye una decisión del Grupo Motor tomada sobre otra revisión del Perfil", () => {
    const first = runCompasAutopilot(base()).next;
    const gm = { ...first, deliberativePrioritySelection: { ...first.deliberativePrioritySelection!, modality: "grupo-motor" as const } };
    const r = runCompasAutopilot({ ...base(), workspace: gm, decisionStale: true });
    expect(r.steps.find(s => s.blocked)?.blocked).toContain("COMPÁS no la sustituye");
    expect(r.next.deliberativePrioritySelection).toBe(gm.deliberativePrioritySelection);
  });
  it("renueva las necesidades propuestas por COMPÁS cuando cambia la decisión, y conserva las redactadas por una persona (15/12/2026)", () => {
    const first = runCompasAutopilot(base()).next;
    const later = { ...first, deliberativePrioritySelection: { ...first.deliberativePrioritySelection!, decidedAt: "2026-12-15T10:00:00.000Z" } };
    const r = runCompasAutopilot({ ...base(), workspace: later });
    expect(r.applied.some(a => a.startsWith("Necesidades no priorizadas renovadas"))).toBe(true);
    const needs = r.next.planPreparationDrafts!.flatMap(d => d.unaddressedNeeds ?? []);
    expect(needs.every(n => n.justification.includes("15/12/2026"))).toBe(true);
    const edited = { ...later, planPreparationDrafts: later.planPreparationDrafts!.map(d => d.unaddressedNeeds?.length ? { ...d, unaddressedNeeds: d.unaddressedNeeds.map(n => ({ ...n, justification: "El Grupo Motor lo deja para el ciclo siguiente." })) } : d) };
    expect(runCompasAutopilot({ ...base(), workspace: edited }).applied).toEqual([]);
  });
  it("sin Perfil no propone nada", () => {
    const r = runCompasAutopilot({ ...base(), profileId: undefined });
    expect(r.applied).toEqual([]);
    expect(r.steps[0].blocked).toBeTruthy();
  });
});

import { runCompasAutopilot as runEmpty } from "../src/application/action-plan/compasAutopilot";
import { ACTION_PLAN_CATALOG as CATALOG_EMPTY } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { municipalChoiceLine as lineEmpty } from "../src/application/action-plan/municipalChoice";
describe("Sin tabla declarada por el responsable", () => {
  it("se detiene en la tabla y no la propone", () => {
    const result = runEmpty({ workspace: {} as never, municipalityId: "m", profileId: "p",
      recommendations: [{ id: "R1", text: "Conocer. Salud sexual. Conocer la situación." }],
      catalog: CATALOG_EMPTY, lines: CATALOG_EMPTY.map(lineEmpty), decisionStale: false, author: "Blas", now: "2026-12-13T07:00:00Z" });
    expect(result.steps[0].blocked).toContain("Falta la tabla de correspondencias");
    expect(result.applied).toEqual([]);
  });
});
describe("Tabla en borrador", () => {
  it("pide validarla y no avanza", () => {
    const r = runCompasAutopilot({ ...base(), workspace: { ...base().workspace, recommendationLineCorrespondences: [declared(false)] } });
    expect(r.steps[0].blocked).toContain("borrador");
    expect(r.applied).toEqual([]);
  });
});
