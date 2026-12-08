import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createDeliberativePrioritySelection, selectionNeedsLineAdoption } from "../src/domain/deliberative-prioritisation";
import { getEligibleActionPlanModules } from "../src/domain/action-plan-catalog";
import { DeliberativePrioritySelectionPanel } from "../src/ui/components/DeliberativePrioritySelectionPanel";
import { GroupMotorDecisionSummary } from "../src/ui/components/GroupMotorDecisionSummary";
import { LECTURA_COMPLEJA } from "./strategic-scenario-fixtures";

const base = { deliberationRationale: "Sesión del Grupo Motor.", citizenInfluenceStatement: "Sin priorización ciudadana.", decidedBy: "Grupo Motor", now: "2026-12-08T10:00:00.000Z" };
const first = LECTURA_COMPLEJA.escenarios[0];
// Una recomendación relacionada con tres líneas, como en la decisión de Atarfe del 26/11/2026.
const links = ["env-2027-2030", "adi-2027-2030", "bem-2027-2030"].map((moduleId) => ({ scenarioId: first.id, moduleId }));

describe("relacionar una recomendación con líneas no las adopta", () => {
  it("solo la línea adoptada pasa al Plan y a «elige»", () => {
    const result = createDeliberativePrioritySelection({
      lectura: LECTURA_COMPLEJA, selectedScenarioIds: [first.id], catalogModuleLinks: links, adoptedModuleIds: ["bem-2027-2030"], ...base,
    });
    if (!result.ok) throw new Error(result.violations.join("; "));
    expect(getEligibleActionPlanModules(LECTURA_COMPLEJA, result.selection).map(({ module }) => module.id)).toEqual(["bem-2027-2030"]);
  });

  it("no admite adoptar una línea que no se relaciona con ninguna prioridad elegida", () => {
    const result = createDeliberativePrioritySelection({
      lectura: LECTURA_COMPLEJA, selectedScenarioIds: [first.id], catalogModuleLinks: links.slice(0, 1), adoptedModuleIds: ["bem-2027-2030"], ...base,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.violations.some((v) => v.startsWith("G-DPS-11"))).toBe(true);
  });

  it("una decisión anterior, sin líneas adoptadas, queda pendiente de revisión", () => {
    const result = createDeliberativePrioritySelection({ lectura: LECTURA_COMPLEJA, selectedScenarioIds: [first.id], catalogModuleLinks: links, ...base });
    if (!result.ok) throw new Error("fixture");
    const { adoptedModuleIds: _omitted, ...legacy } = result.selection;
    expect(selectionNeedsLineAdoption(legacy)).toBe(true);
    expect(getEligibleActionPlanModules(LECTURA_COMPLEJA, legacy)).toEqual([]);

    const panel = renderToStaticMarkup(createElement(DeliberativePrioritySelectionPanel, {
      lectura: LECTURA_COMPLEJA, selection: legacy, isStale: false, municipalityName: "Atarfe", onSave: () => [],
    }));
    expect(panel).toContain("Líneas que adopta el Grupo Motor para el Plan de Acción");
    expect(panel).toContain("no distinguía entre relacionar y adoptar líneas");
    expect(panel).toContain("Relacionada con: ");
    expect(panel).toContain("Ninguna línea adoptada. El Plan de Acción no tendrá líneas y «Atarfe elige» no tendrá qué ofrecer.");

    const summary = renderToStaticMarkup(createElement(GroupMotorDecisionSummary, { selection: legacy, lectura: LECTURA_COMPLEJA, isStale: false }));
    expect(summary).toContain("Falta decidir qué líneas adopta el Grupo Motor.");
  });

  it("el formulario dice qué líneas quedan adoptadas", () => {
    const result = createDeliberativePrioritySelection({
      lectura: LECTURA_COMPLEJA, selectedScenarioIds: [first.id], catalogModuleLinks: links, adoptedModuleIds: ["bem-2027-2030"], ...base,
    });
    if (!result.ok) throw new Error("fixture");
    const panel = renderToStaticMarkup(createElement(DeliberativePrioritySelectionPanel, {
      lectura: LECTURA_COMPLEJA, selection: result.selection, isStale: false, municipalityName: "Atarfe", onSave: () => [],
    }));
    expect(panel).toContain("Línea adoptada, con la que trabajarán el Plan de Acción y «Atarfe elige»: Bienestar emocional y salud mental.");
    expect(panel).not.toContain("no distinguía");
  });
});
