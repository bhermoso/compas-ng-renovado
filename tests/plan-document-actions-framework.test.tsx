import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PlanDocumentActions } from "../src/ui/components/PlanDocumentActions";
import { buildDefinitiveActionPlanProjection } from "../src/domain/action-plan-catalog/DefinitiveActionPlanProjection";
import { AGING_FOUR_BLOCKS_BASE, evaluationFrameworkStatus, type PlanPreparationDraft } from "../src/domain/action-plan-catalog/PlanPreparationDraft";

const draft = (framework?: PlanPreparationDraft["evaluationFramework"]): PlanPreparationDraft => {
  const d: PlanPreparationDraft = { municipalityId: "municipio-ensayo", moduleId: AGING_FOUR_BLOCKS_BASE.id, version: AGING_FOUR_BLOCKS_BASE.version, updatedAt: "", decisions: {},
    ...(framework ? { evaluationFramework: framework } : {}) };
  const put = (id: string, text: string) => { d.decisions[id] = { status: "included", sourceText: text }; };
  put(AGING_FOUR_BLOCKS_BASE.id, AGING_FOUR_BLOCKS_BASE.strategicObjective);
  for (const g of AGING_FOUR_BLOCKS_BASE.generalObjectives) { put(g.code, g.title); for (const s of g.specificObjectives) { put(s.code, s.title); put(s.indicator.code, s.indicator.title); } }
  return d;
};
const render = (d: PlanPreparationDraft) => renderToStaticMarkup(<PlanDocumentActions municipalityId="municipio-ensayo" onValidate={() => true}
  active={buildDefinitiveActionPlanProjection("municipio-ensayo", [AGING_FOUR_BLOCKS_BASE], [d])} />);

describe("Marco de evaluación exigible para validar el Plan de Acción", () => {
  it("estado por línea: sin definir, incompleto con lo que falta, completo", () => {
    expect(evaluationFrameworkStatus(undefined).state).toBe("missing");
    expect(evaluationFrameworkStatus({ evaluationQuestions: ["  "], evaluationMoments: [], evaluationResponsible: "", baselineNote: "" }).state).toBe("missing");
    expect(evaluationFrameworkStatus({ evaluationQuestions: ["¿P?"], evaluationMoments: [""], evaluationResponsible: "R", baselineNote: "" }))
      .toEqual({ state: "incomplete", missing: ["momentos de medición", "nota sobre línea base"] });
  });

  it("sin marco, el botón no valida y dice dónde se completa", () => {
    const html = render(draft());
    expect(html).toContain(`${AGING_FOUR_BLOCKS_BASE.title}: sin definir`);
    expect(html).toContain("No se puede validar hasta completar el marco de la línea");
    expect(html).toContain("«Aceptar preselección COMPÁS del marco»");
    expect(html).toMatch(/<button class="accion accion--decision" type="button" disabled="">Validar y guardar versión actual<\/button>/);
  });

  it("con el marco completo, el botón queda disponible", () => {
    const objectiveChoices = Object.fromEntries(AGING_FOUR_BLOCKS_BASE.generalObjectives.flatMap(g => g.specificObjectives).map(s => [s.code, { question: "¿P?", moment: "2030", baseline: "N" }]));
    const html = render(draft({ evaluationQuestions: ["¿P?"], evaluationMoments: ["2030"], evaluationResponsible: "R", baselineNote: "N", objectiveChoices }));
    expect(html).toContain(`${AGING_FOUR_BLOCKS_BASE.title}: completo`);
    expect(html).not.toContain("No se puede validar hasta completar");
    expect(html).toMatch(/<button class="accion accion--decision" type="button">Validar y guardar versión actual<\/button>/);
  });
});

describe("Armonía entre expedientes (13/12/2026)", () => {
  it("un marco en texto libre no permite validar: se eligen los menús", () => {
    const html = render(draft({ evaluationQuestions: ["¿P?"], evaluationMoments: ["2030"], evaluationResponsible: "R", baselineNote: "N" }));
    expect(html).toContain("el marco anterior está en texto libre");
    expect(html).toMatch(/<button class="accion accion--decision" type="button" disabled="">Validar y guardar versión actual<\/button>/);
  });
});
