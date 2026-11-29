// Decisión del responsable (29/11/2026): nada que forme parte del Plan de Acción queda sin evaluar.
import { describe, expect, it } from "vitest";
import { mergeLineEvaluationFrameworks, validatePlanDocumentForLocalHealthPlan } from "../src/domain/action-plan-catalog/PlanDocument";
import { roundProblems, createEvaluationRound } from "../src/application/evaluation";
import type { PlanDocument } from "../src/domain/action-plan-catalog/PlanDocument";

const fw = (q: string[], resp: string) => ({ evaluationQuestions: q, evaluationMoments: ["2028", "2030"], evaluationResponsible: resp, baselineNote: `Nota ${resp}` });

describe("Marco de evaluación de todo el Plan", () => {
  it("reúne el de todas las líneas sin descartar ninguno", () => {
    const merged = mergeLineEvaluationFrameworks([
      { title: "Bienestar emocional", framework: fw(["¿Mejora el bienestar?", "¿Se reducen las diferencias?"], "Distrito") },
      { title: "Envejecimiento saludable", framework: fw(["¿Se reduce la soledad?", "¿Mejora el bienestar?"], "Ayuntamiento") },
      { title: "Adicciones" },
    ])!;
    expect(merged.evaluationQuestions).toEqual(["¿Mejora el bienestar?", "¿Se reducen las diferencias?", "¿Se reduce la soledad?"]);
    expect(merged.evaluationMoments).toEqual(["2028", "2030"]);
    expect(merged.evaluationResponsible).toBe("Bienestar emocional: Distrito · Envejecimiento saludable: Ayuntamiento");
    expect(merged.baselineNote).toBe("Bienestar emocional: Nota Distrito · Envejecimiento saludable: Nota Ayuntamiento");
  });

  it("con una sola línea conserva su marco tal cual", () => {
    expect(mergeLineEvaluationFrameworks([{ title: "L", framework: fw(["¿P?"], "R") }])).toEqual(fw(["¿P?"], "R"));
    expect(mergeLineEvaluationFrameworks([{ title: "L" }])).toBeUndefined();
  });

  it("la preparación para el Plan Local de Salud señala cada línea sin marco completo", () => {
    const plan = { schemaVersion: 1, municipalityId: "m", generatedAt: "g", status: "validated", paragraphs: [],
      unaddressedNeeds: [{ id: "n", title: "N", justification: "J" }], evaluationFramework: fw(["¿P?"], "R"),
      lineEvaluationFrameworks: [{ moduleId: "a", moduleTitle: "Bienestar emocional", complete: true }, { moduleId: "b", moduleTitle: "Adicciones", complete: false }] } as unknown as PlanDocument;
    expect(validatePlanDocumentForLocalHealthPlan(plan).map(v => v.message)).toEqual(["La línea «Adicciones» no tiene completo su marco de evaluación: sin él, la línea quedaría sin evaluar."]);
  });
});

describe("Ningún indicador del Plan fuera de la evaluación", () => {
  it("no valida si falta valorar un indicador del Plan validado", () => {
    const plan = { schemaVersion: 1, municipalityId: "m", generatedAt: "g", status: "validated", paragraphs: [], traceabilityLinks: [] } as unknown as PlanDocument;
    const round = createEvaluationRound({ id: "r", municipalityId: "m", moment: "intermediate", label: "E", cutoffDate: "2028-12-31", responsible: "R", plan, now: "n" });
    const messages = roundProblems(round, new Map(), [], [{ worksheetKey: "m/bem/BEM-I2.1", code: "BEM-I2.1" }]).map(p => p.message);
    expect(messages).toContain("BEM-I2.1: el indicador forma parte del Plan de Acción y no está en esta evaluación.");
  });
});

describe("Aviso por línea", () => {
  it("con una sola línea no repite el aviso general", () => {
    const plan = { schemaVersion: 1, municipalityId: "m", generatedAt: "g", status: "validated", paragraphs: [], unaddressedNeeds: [{ id: "n", title: "N", justification: "J" }],
      lineEvaluationFrameworks: [{ moduleId: "a", moduleTitle: "Bienestar emocional", complete: false }] } as unknown as PlanDocument;
    expect(validatePlanDocumentForLocalHealthPlan(plan).map(v => v.gate)).toEqual(["G-PLS-10"]);
  });
});
