import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createDeliberativePrioritySelection, selectionNeedsLineAdoption } from "../src/domain/deliberative-prioritisation";
import { getEligibleActionPlanModules } from "../src/domain/action-plan-catalog";
import { DeliberativePrioritySelectionPanel } from "../src/ui/components/DeliberativePrioritySelectionPanel";
import { GroupMotorDecisionSummary } from "../src/ui/components/GroupMotorDecisionSummary";
import { LECTURA_COMPLEJA } from "./strategic-scenario-fixtures";

const base = { deliberationRationale: "Sesión del Grupo Motor.", citizenInfluenceStatement: "Sin aportaciones externas.", decidedBy: "Grupo Motor", now: "2026-12-08T10:00:00.000Z" };
const first = LECTURA_COMPLEJA.escenarios[0];
const render = (props: Partial<Parameters<typeof DeliberativePrioritySelectionPanel>[0]>) => renderToStaticMarkup(createElement(DeliberativePrioritySelectionPanel, {
  lectura: LECTURA_COMPLEJA, isStale: false, municipalityName: "Atarfe", onSave: () => [], ...props,
}));

describe("el Grupo Motor adopta líneas; las recomendaciones son un resumen previo", () => {
  it("adopta una línea sin citar recomendaciones, y solo esa pasa al Plan y a «elige»", () => {
    const result = createDeliberativePrioritySelection({
      lectura: LECTURA_COMPLEJA, selectedScenarioIds: [], adoptedModuleIds: ["bem-2027-2030"], modality: "grupo-motor", ...base,
    });
    if (!result.ok) throw new Error(result.violations.join("; "));
    expect(getEligibleActionPlanModules(LECTURA_COMPLEJA, result.selection))
      .toEqual([{ module: expect.objectContaining({ id: "bem-2027-2030" }), sourceScenarioIds: [] }]);
  });

  it("exige al menos una línea y la modalidad, y solo admite apoyos en líneas adoptadas", () => {
    const empty = createDeliberativePrioritySelection({ lectura: LECTURA_COMPLEJA, selectedScenarioIds: [], ...base });
    expect(!empty.ok && empty.violations.map((v) => v.slice(0, 9))).toEqual(expect.arrayContaining(["G-DPS-2: ", "G-DPS-12:"]));
    const stray = createDeliberativePrioritySelection({
      lectura: LECTURA_COMPLEJA, selectedScenarioIds: [first.id], catalogModuleLinks: [{ scenarioId: first.id, moduleId: "env-2027-2030" }],
      adoptedModuleIds: ["bem-2027-2030"], modality: "ampliada", ...base,
    });
    expect(!stray.ok && stray.violations.some((v) => v.startsWith("G-DPS-11"))).toBe(true);
  });

  it("el formulario muestra las recomendaciones como resumen, la modalidad, las líneas y lo que se registra", () => {
    const result = createDeliberativePrioritySelection({
      lectura: LECTURA_COMPLEJA, selectedScenarioIds: [first.id], catalogModuleLinks: [{ scenarioId: first.id, moduleId: "bem-2027-2030" }],
      adoptedModuleIds: ["bem-2027-2030"], modality: "ampliada", ...base,
    });
    if (!result.ok) throw new Error(result.violations.join("; "));
    const html = render({ selection: result.selection });
    expect(html).not.toContain("deliberative-selection__summary");
    expect(html).toContain("Priorización ampliada con profesionales y ciudadanía");
    expect(html).toContain("Recomendaciones del Perfil en las que se apoya (opcional) · 1 citada");
    expect(html).toContain("Línea adoptada, con la que trabajarán el Plan de Acción y «Atarfe elige»: Bienestar emocional y salud mental.");
    const summary = renderToStaticMarkup(createElement(GroupMotorDecisionSummary, { selection: result.selection, lectura: LECTURA_COMPLEJA, isStale: false }));
    expect(summary).toContain("Bienestar emocional y salud mental</strong> · se apoya en: ");
  });

  it("tras cambiar el Perfil, conserva las líneas y no precarga apoyos en recomendaciones que ya no están", () => {
    const result = createDeliberativePrioritySelection({
      lectura: LECTURA_COMPLEJA, selectedScenarioIds: [first.id], catalogModuleLinks: [{ scenarioId: first.id, moduleId: "bem-2027-2030" }],
      adoptedModuleIds: ["bem-2027-2030"], modality: "grupo-motor", ...base,
    });
    if (!result.ok) throw new Error("fixture");
    const renewed = { ...LECTURA_COMPLEJA, id: "mte-nueva", escenarios: LECTURA_COMPLEJA.escenarios.map((s) => ({ ...s, id: `${s.id}-v2` })) };
    const html = render({ lectura: renewed, selection: result.selection, isStale: true });
    expect(html.match(/checked=""/g)).toHaveLength(2); // la línea adoptada y la modalidad
    expect(html).not.toContain("citada");
  });

  it("una decisión anterior, que elegía recomendaciones y las vinculaba a líneas, queda pendiente", () => {
    const links = ["env-2027-2030", "adi-2027-2030", "bem-2027-2030"].map((moduleId) => ({ scenarioId: first.id, moduleId }));
    const result = createDeliberativePrioritySelection({
      lectura: LECTURA_COMPLEJA, selectedScenarioIds: [first.id], catalogModuleLinks: links,
      adoptedModuleIds: links.map((l) => l.moduleId), modality: "grupo-motor", ...base,
    });
    if (!result.ok) throw new Error("fixture");
    const { adoptedModuleIds: _a, modality: _m, ...legacy } = result.selection;
    expect(selectionNeedsLineAdoption(legacy)).toBe(true);
    expect(getEligibleActionPlanModules(LECTURA_COMPLEJA, legacy)).toEqual([]);
    const html = render({ selection: legacy });
    expect(html).toContain("se registró eligiendo recomendaciones y vinculándolas a líneas");
    expect(html).not.toMatch(/checked=""/);
    expect(html).toContain("Ninguna línea adoptada.");
    const summary = renderToStaticMarkup(createElement(GroupMotorDecisionSummary, { selection: legacy, lectura: LECTURA_COMPLEJA, isStale: false }));
    expect(summary).toContain("Falta decidir qué líneas adopta el Grupo Motor.");
    expect(summary).toContain("Recomendaciones elegidas en la decisión anterior");
  });
});

describe("recomendaciones con la disposición de las conclusiones", () => {
  it("separa el título de la recomendación sin cambiar el texto", async () => {
    const { recommendationParts } = await import("../src/application/health-profile/profileStructure");
    expect(recommendationParts({ text: "Bienestar emocional. Tratar el bienestar emocional como asunto del Plan." }))
      .toEqual({ title: "Bienestar emocional", body: "Tratar el bienestar emocional como asunto del Plan." });
    expect(recommendationParts({ text: "Estimar la soledad no deseada con el Gestor de Encuestas" }))
      .toEqual({ body: "Estimar la soledad no deseada con el Gestor de Encuestas" });
  });
});

describe("«elige»: recomendaciones por su clave y título", () => {
  it("recommendationLabel reduce una recomendación citada a su clave y título", async () => {
    const { recommendationLabel } = await import("../src/application/health-profile/profileStructure");
    expect(recommendationLabel("R1. Bienestar emocional. Tratar el bienestar emocional como asunto del Plan."))
      .toBe("R1. Bienestar emocional");
    expect(recommendationLabel("Prioridad propia: Soledad")).toBe("Prioridad propia: Soledad");
  });

  it("el resumen y la infografía muestran el título de cada recomendación", async () => {
    const { municipalChoiceInfographicHtml } = await import("../src/application/action-plan/municipalChoiceInfographic");
    const html = municipalChoiceInfographicHtml("Atarfe", {
      id: "p", title: "Perfil", validated: true, figures: [], overallReading: [], conclusions: [],
      recommendations: [{ id: "R1", type: "Abordar", text: "Bienestar emocional. Tratar el bienestar emocional como asunto del Plan." }],
    });
    expect(html).toContain("Bienestar emocional");
    expect(html).not.toContain("Tratar el bienestar emocional");
  });
});
