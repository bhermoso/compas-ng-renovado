// Datos sintéticos declarados como tales (CONTRACT-EVALUATION §12).
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { EvaluationPanel } from "../src/ui/components/EvaluationPanel";
import { createEvaluationRound } from "../src/application/evaluation";
import type { PlanDocument } from "../src/domain/action-plan-catalog/PlanDocument";
import { createIndicatorWorksheet } from "../src/domain/action-plan-catalog/IndicatorWorksheet";

const link = {
  moduleId: "bem-2027-2030", moduleTitle: "Bienestar emocional", moduleVersion: "1", strategicObjective: "OE", thematicBlockCode: "B1", thematicBlock: "B",
  generalObjective: "OG1", objectiveCode: "BEM-OE1.1", objectiveTitle: "Mejorar el bienestar emocional", indicatorCode: "BEM-I1.1", indicatorTitle: "Índice medio de bienestar",
  indicatorRole: "action-plan" as const, indicatorWorksheetKey: "municipio-ensayo/bem-2027-2030/BEM-I1.1", indicatorFichaStatus: "draft" as const,
  actionCards: [], consolidationCount: 1, pendingSummary: [],
};
const plan = { schemaVersion: 1, municipalityId: "municipio-ensayo", generatedAt: "2027-01-10T00:00:00.000Z", status: "validated", paragraphs: [], traceabilityLinks: [link] } as unknown as PlanDocument;
const sheet = {
  ...createIndicatorWorksheet({ municipalityId: "municipio-ensayo", moduleId: "bem-2027-2030", moduleVersion: "1", line: "L", generalObjective: "OG1", objective: "BEM-OE1.1", indicatorCode: "BEM-I1.1", indicator: "Índice", unit: "Puntos", source: "S" }),
  baselineValues: [{ series: "16 o más años", value: 61.04, period: "2026", source: "Encuesta sintética", n: 666 }],
  consolidations: [{ id: "c1", status: "reviewed" as const, closedAt: "2028-03-01", values: {}, measuredValues: [{ series: "16 o más años", value: 62.5, period: "2028", source: "Encuesta sintética", n: 640 }] }],
};
const props = { municipalityId: "municipio-ensayo", municipalityName: "Municipio de ensayo", onRoundsChange: () => undefined };

describe("Vista Evaluación", () => {
  it("sin Plan de Acción validado no permite evaluar y dice dónde se valida", () => {
    const html = renderToStaticMarkup(<EvaluationPanel {...props} validatedPlans={[]} />);
    expect(html).toContain("Para evaluar hace falta una versión validada del Plan de Acción.");
    expect(html).not.toContain("Nueva evaluación");
  });

  it("muestra la comparación por serie y deja el estado al equipo técnico", () => {
    const round = createEvaluationRound({ id: "r1", municipalityId: "municipio-ensayo", moment: "intermediate", label: "Evaluación intermedia 2028",
      cutoffDate: "2028-12-31", responsible: "Responsable sintético", plan, now: "2028-12-01T00:00:00.000Z" });
    const html = renderToStaticMarkup(<EvaluationPanel {...props} validatedPlans={[plan]} worksheets={[sheet]} rounds={[round]} />);
    expect(html).toContain("BEM-OE1.1 · Mejorar el bienestar emocional");
    expect(html).toContain("61,04 (2026) n = 666");
    expect(html).toContain("62,5 (2028) n = 640");
    expect(html).toContain("cerrada el 01/03/2028");
    expect(html).toContain("+1,46");
    expect(html).toContain("Sin elegir");
    expect(html).toContain("Avance hacia la meta");
    expect(html).toContain("falta declarar si la medición es comparable");
    expect(html).toContain("Validar la evaluación");
  });

  it("sin ficha, el indicador solo admite «No evaluable» y lo explica", () => {
    const round = createEvaluationRound({ id: "r1", municipalityId: "municipio-ensayo", moment: "intermediate", label: "E",
      cutoffDate: "2028-12-31", responsible: "R", plan, now: "2028-12-01T00:00:00.000Z" });
    const html = renderToStaticMarkup(<EvaluationPanel {...props} validatedPlans={[plan]} rounds={[round]} />);
    expect(html).toContain("El indicador no tiene ficha: no hay valores que comparar.");
    expect(html).toContain("Sin tiempo cero");
    expect(html).not.toContain("Avance hacia la meta");
    expect(html).toContain("No evaluable");
  });
});
