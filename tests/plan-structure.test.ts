import { describe, expect, it } from "vitest";
import { AGING_FOUR_BLOCKS_BASE as module, type PlanPreparationDraft } from "../src/domain/action-plan-catalog/PlanPreparationDraft";
import { buildDefinitiveActionPlanProjection } from "../src/domain/action-plan-catalog/DefinitiveActionPlanProjection";
import { buildPlanDocument } from "../src/domain/action-plan-catalog/PlanDocument";
import { readPlanStructure } from "../src/application/health-plan/planStructure";

function draft(): PlanPreparationDraft {
  const d: PlanPreparationDraft = { municipalityId: "m", moduleId: module.id, version: module.version, updatedAt: "2026-09-16", decisions: {} };
  const put = (id: string, text: string) => { d.decisions[id] = { status: "included", sourceText: text }; };
  put(module.id, module.strategicObjective);
  for (const g of module.generalObjectives) { put(g.code, g.title); for (const s of g.specificObjectives) { put(s.code, s.title); put(s.indicator.code, s.indicator.title); } }
  return d;
}

describe("estructura del Plan de Acción validado", () => {
  it("reconstruye línea, objetivos generales y específicos e indicadores", () => {
    const doc = buildPlanDocument("m", buildDefinitiveActionPlanProjection("m", [module], [draft()]), "2026-09-17");
    const lines = readPlanStructure(doc);
    expect(lines).toHaveLength(1);
    expect(lines[0].title).toBe(module.title);
    expect(lines[0].strategicObjective).toBe(module.strategicObjective);
    expect(lines[0].generals.map(g => g.title)).toEqual(module.generalObjectives.map(g => g.title));
    const specifics = lines[0].generals.flatMap(g => g.specifics);
    expect(specifics).toHaveLength(module.generalObjectives.flatMap(g => g.specificObjectives).length);
    expect(specifics.every(s => s.indicator?.title)).toBe(true);
    expect(lines[0].generals.every(g => g.block)).toBe(true);
  });
});
