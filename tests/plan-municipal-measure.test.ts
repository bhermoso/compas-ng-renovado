import { describe, expect, it } from "vitest";
import { ACTION_PLAN_CATALOG } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { municipalMeasureText } from "../src/domain/action-plan-catalog/PlanDocument";

describe("Medición en el municipio de cada indicador del Plan (15/12/2026)", () => {
  it("todos los indicadores del catálogo tienen ficha de medida y se leen en una frase completa", () => {
    for (const m of ACTION_PLAN_CATALOG) for (const g of m.generalObjectives) for (const s of g.specificObjectives) {
      const r = s.indicator.measureReference;
      expect(r, s.indicator.code).toBeTruthy();
      const text = municipalMeasureText(r!);
      expect(text).toMatch(/^Medición en el municipio · .+\. Población: .+\. Momento: .+\. Recoge el dato: .+\. /);
      expect(text).not.toMatch(/\.\./);
      if (r!.correspondence !== "directa") expect(text).toContain(`Correspondencia ${r!.correspondence}`);
    }
  });
});
