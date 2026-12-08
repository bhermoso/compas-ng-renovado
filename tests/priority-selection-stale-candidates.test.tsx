import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createDeliberativePrioritySelection } from "../src/domain/deliberative-prioritisation";
import { DeliberativePrioritySelectionPanel } from "../src/ui/components/DeliberativePrioritySelectionPanel";
import { LECTURA_COMPLEJA } from "./strategic-scenario-fixtures";

const base = { deliberationRationale: "Sesión del Grupo Motor.", citizenInfluenceStatement: "Sin priorización ciudadana.", decidedBy: "Grupo Motor", now: "2026-12-01T10:00:00.000Z" };

describe("decisión del Grupo Motor tras cambiar el Perfil vigente", () => {
  const first = LECTURA_COMPLEJA.escenarios[0];
  const previous = createDeliberativePrioritySelection({ lectura: LECTURA_COMPLEJA, selectedScenarioIds: [first.id], catalogModuleLinks: [{ scenarioId: first.id, moduleId: "envejecimiento-saludable" }], ...base });
  if (!previous.ok) throw new Error("fixture");
  // Revisión nueva del Perfil: las recomendaciones tienen identificadores nuevos.
  const renewed = { ...LECTURA_COMPLEJA, id: "mte-nueva", escenarios: LECTURA_COMPLEJA.escenarios.map(s => ({ ...s, id: `${s.id}-v2` })) };

  it("no precarga recomendaciones que ya no están en el Perfil vigente y lo avisa", () => {
    const html = renderToStaticMarkup(createElement(DeliberativePrioritySelectionPanel, {
      lectura: renewed, selection: previous.selection, isStale: true, onSave: () => [],
    }));
    expect(html).toContain("Una recomendación elegida en la decisión anterior ya no está en el Perfil vigente");
    expect(html).not.toMatch(/checked=""/);
  });

  it("conserva la selección cuando sigue en el Perfil vigente", () => {
    const html = renderToStaticMarkup(createElement(DeliberativePrioritySelectionPanel, {
      lectura: LECTURA_COMPLEJA, selection: previous.selection, isStale: false, onSave: () => [],
    }));
    expect(html).not.toContain("ya no está en el Perfil vigente");
    expect(html).toMatch(/checked=""/);
  });
});
