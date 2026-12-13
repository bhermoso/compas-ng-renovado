import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ACTION_PLAN_CATALOG, EMOTIONAL_WELLBEING_MODULE } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { municipalChoiceLine } from "../src/application/action-plan/municipalChoice";
import { proposeUnaddressedNeeds } from "../src/application/action-plan/correspondenceProposal";
import { acceptPreselectedChoices, evaluationChoiceOptions, PRESELECTED_RESPONSIBLE } from "../src/domain/action-plan-catalog/evaluationChoices";
import { evaluationFrameworkStatus } from "../src/domain/action-plan-catalog/PlanPreparationDraft";
import { createIncludedActionPlanDraft } from "../src/domain/action-plan-catalog/PlanPreparationDraft";
import { PlanPreparationPanel } from "../src/ui/components/PlanPreparationPanel";
import { CorrespondenceTablePanel } from "../src/ui/components/CorrespondenceTablePanel";

const lines = ACTION_PLAN_CATALOG.map(municipalChoiceLine);
const recs = [
  { id: "R1", text: "Contrastar. Bienestar emocional y relaciones. Comprobar qué hay detrás de la preferencia, partiendo de la soledad y de los apoyos que existen." },
  { id: "R5", text: "Participación de quienes no estuvieron en la consulta. Comprobar las preferencias con vecinas y vecinos." },
  { id: "R9", text: "Tabaco, alcohol, otras drogas y pantallas. Conocer el consumo." },
];
const lineOf = (re: RegExp) => lines.find(l => re.test(l.title))!.moduleId;

describe("Propuestas de COMPÁS en cada paso", () => {
  it("la tabla de correspondencias llega vacía: la declara el responsable", () => {
    const html = renderToStaticMarkup(createElement(CorrespondenceTablePanel, { municipalityId: "m", profileId: "p", profileValidated: true, recommendations: recs, lines, authorName: "Blas", onSave: () => {} }));
    expect(html).not.toContain("Propuesta de COMPÁS");
    expect(html).not.toContain("checked");
    expect(html).toContain("Validar la tabla");
    expect(html).toContain("Comprobar qué hay detrás de la preferencia");
  });
  it("propone como necesidades no priorizadas las recomendaciones sin línea adoptada en la tabla declarada", () => {
    const rows = [
      { recommendationId: "R1", moduleId: lineOf(/bienestar emocional/i), specificCodes: [] },
      { recommendationId: "R9", moduleId: lineOf(/adicciones/i), specificCodes: [] },
    ];
    const needs = proposeUnaddressedNeeds({ recommendations: recs, rows, lines, adoptedModuleIds: [lineOf(/bienestar emocional/i)], decision: { decidedAt: "2026-10-28T00:00:00Z", compas: false } });
    expect(needs.map(n => n.sourceAreaId)).toEqual(["R5", "R9"]);
    expect(needs[1].justification).toContain("Prevención y abordaje de las adicciones");
    expect(needs[0].justification).toContain("no la relaciona con ninguna línea");
    expect(needs[0].title).toBe("Participación de quienes no estuvieron en la consulta (R5)");
  });
  it("el marco llega preseleccionado y se acepta en un clic", () => {
    const specifics = EMOTIONAL_WELLBEING_MODULE.generalObjectives.flatMap(g => g.specificObjectives).slice(0, 2);
    const options = specifics.map(s => evaluationChoiceOptions(EMOTIONAL_WELLBEING_MODULE, s));
    const accepted = acceptPreselectedChoices(options, undefined)!;
    expect(accepted.evaluationResponsible).toBe(PRESELECTED_RESPONSIBLE);
    expect(evaluationFrameworkStatus(accepted, options.map(o => o.code)).state).toBe("complete");
    const kept = acceptPreselectedChoices(options, { ...accepted, objectiveChoices: { [options[0].code]: { moment: "Evaluación final" } } })!;
    expect(kept.objectiveChoices![options[0].code].moment).toBe("Evaluación final");
  });
  it("una línea adoptada sin decisiones ofrece la preselección de objetivos de la tabla", () => {
    const module = EMOTIONAL_WELLBEING_MODULE;
    const specific = module.generalObjectives[0].specificObjectives[0];
    const html = renderToStaticMarkup(createElement(PlanPreparationPanel, { module: ACTION_PLAN_CATALOG.find(m => m.id === module.id)!, municipalityId: "m", adoption: "adopted", compasObjectiveCodes: [module.id, specific.code], onChange: () => {}, renderWorksheet: () => null }));
    expect(html).toContain("Preselección COMPÁS");
    const done = renderToStaticMarkup(createElement(PlanPreparationPanel, { module: ACTION_PLAN_CATALOG.find(m => m.id === module.id)!, municipalityId: "m", adoption: "adopted", draft: createIncludedActionPlanDraft(ACTION_PLAN_CATALOG.find(m => m.id === module.id)!, "m", undefined, "2026-12-12"), compasObjectiveCodes: [module.id, specific.code], onChange: () => {}, renderWorksheet: () => null }));
    expect(done).not.toContain("La tabla de correspondencias validada relaciona esta línea");
  });
});

import { CompasAssistantPanel } from "../src/ui/components/CompasAssistantPanel";
describe("Asistente de propuestas en Inicio", () => {
  it("muestra cada paso con su propuesta y oculta los botones sin permiso de escritura", () => {
    const props = { municipalityName: "Loja", profile: { title: "Perfil", pending: 18, total: 18, validated: false },
      planPreview: { applied: ["Tabla de correspondencias propuesta y validada (5 relaciones)."] }, planValidated: 0, onOpen: () => {} };
    const html = renderToStaticMarkup(createElement(CompasAssistantPanel, { ...props, onAcceptProfileChoices: async () => {}, onApplyPlan: async () => {} }));
    expect(html).toContain("18 de 18 propuestas sin resolver");
    expect(html).toContain("Aceptar las propuestas de COMPÁS");
    const readOnly = renderToStaticMarkup(createElement(CompasAssistantPanel, props));
    expect(readOnly).not.toContain("Aceptar las propuestas de COMPÁS");
  });
  it("ofrece en Inicio la elección una a una hasta que el Perfil se valida (13/12/2026)", () => {
    const props = { municipalityName: "Alfacar", planPreview: { applied: [] }, planValidated: 0, onOpen: () => {},
      choiceTool: createElement("p", null, "MENÚ DE ELECCIÓN") };
    const pending = renderToStaticMarkup(createElement(CompasAssistantPanel, { ...props, profile: { title: "Perfil", pending: 21, total: 21, validated: false } }));
    expect(pending).toContain("Elegir o descartar una a una");
    expect(pending).toContain("MENÚ DE ELECCIÓN");
    expect(pending).toContain("<details class=\"compas-assistant__tool\" open");
    const done = renderToStaticMarkup(createElement(CompasAssistantPanel, { ...props, profile: { title: "Perfil", pending: 0, total: 21, validated: false } }));
    expect(done).toContain("Elegir o descartar una a una");
    expect(done).not.toContain("compas-assistant__tool\" open");
    const validated = renderToStaticMarkup(createElement(CompasAssistantPanel, { ...props, profile: { title: "Perfil", pending: 0, total: 21, validated: true } }));
    expect(validated).not.toContain("MENÚ DE ELECCIÓN");
  });
});

describe("Marco pendiente visible sin abrir la línea (13/12/2026)", () => {
  it("ofrece aceptar la preselección del marco en la cabecera de la línea", () => {
    const module = ACTION_PLAN_CATALOG.find(m => m.id === EMOTIONAL_WELLBEING_MODULE.id)!;
    const draft = createIncludedActionPlanDraft(module, "m", undefined, "2026-12-13");
    const html = renderToStaticMarkup(createElement(PlanPreparationPanel, { module, municipalityId: "m", adoption: "adopted", draft, onChange: () => {}, renderWorksheet: () => null }));
    expect(html.indexOf("Aceptar preselección COMPÁS del marco")).toBeLessThan(html.indexOf("pcm-line-fold"));
  });
});

describe("Asistente: revisión nueva del Perfil (13/12/2026)", () => {
  it("propone hacer vigente la revisión nueva y muestra lo marcado", () => {
    const html = renderToStaticMarkup(createElement(CompasAssistantPanel, {
      municipalityName: "Zagra", profile: { title: "0.9.0", pending: 0, total: 19, validated: true },
      planPreview: { applied: [] }, planValidated: 1, newerRevision: { title: "Perfil · revisión 0.10.0", flagged: ["R3"] },
      onAdoptRevision: async () => {}, onOpen: () => {},
    }));
    expect(html).toContain("Revisión nueva del Perfil");
    expect(html).toContain(">Establecer como vigente</button>");
    expect(html).toContain("la elección de sus propuestas se hace después");
    expect(html).toContain("Marcadas para revisar: R3");
  });
});
