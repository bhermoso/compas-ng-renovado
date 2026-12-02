// Datos sintéticos declarados como tales (CONTRACT-EVALUATION §12). El padrón es
// el registrado para Atarfe en SAM; las muestras son inventadas.
import { describe, expect, it } from "vitest";
import { compareSamples, createEvaluationRound, nextProfileEvidence, nextProfileEvidenceCsv, parseSampleCells, planForRound, rowToValue } from "../src/application/evaluation";
import type { PlanDocument } from "../src/domain/action-plan-catalog/PlanDocument";
import { createIndicatorWorksheet, type MeasuredValue } from "../src/domain/action-plan-catalog/IndicatorWorksheet";

describe("Composición de la muestra en la ficha", () => {
  it("lee una línea por banda y rechaza el texto mal formado", () => {
    expect(parseSampleCells("20-24; 10; 12\n25-29; 8; 9\n100+; 0; 1")).toEqual([
      { ageBand: "20-24", male: 10, female: 12 }, { ageBand: "25-29", male: 8, female: 9 }, { ageBand: "100+", male: 0, female: 1 }]);
    expect(parseSampleCells("20-24; diez; 12")).toBeUndefined();
    const row = { series: "Total", value: "5", period: "2026", source: "S", n: "", low: "", high: "", sample: "20-24; 10; 12", ageRange: "20-29" };
    expect(rowToValue(row)?.sample).toEqual({ cells: [{ ageBand: "20-24", male: 10, female: 12 }], ageRange: { min: 20, max: 29 } });
    expect(rowToValue({ ...row, ageRange: "29-20" })).toBeUndefined();
  });
});

describe("Comparación de las dos muestras con SAM (§9)", () => {
  const v = (cells: Array<[string, number, number]>): MeasuredValue => ({ series: "Total", value: 1, period: "p", source: "s",
    sample: { cells: cells.map(([ageBand, male, female]) => ({ ageBand, male, female })), ageRange: { min: 20, max: 29 } } });

  it("describe cada muestra frente al padrón y ordena las diferencias entre ellas", () => {
    const sam = compareSamples("atarfe", v([["20-24", 10, 30], ["25-29", 30, 30]]), v([["20-24", 20, 20], ["25-29", 30, 30]]))!;
    expect(sam.baseline.status).toBe("evaluable");
    expect(sam.baselineText).toContain("Mujeres: 60 % en la muestra");
    expect(sam.baselineText).not.toMatch(/representativa\b/);
    expect(sam.differences[0]).toMatchObject({ ageBand: "20-24" });
    expect(Math.abs(sam.differences[0].diffPp)).toBeCloseTo(10, 10);
    expect(sam.sameAgeRange).toBe(true);
  });

  it("sin padrón registrado no es evaluable y lo dice, sin calificar", () => {
    const sam = compareSamples("municipio-sin-padron", v([["20-24", 1, 1]]), v([["20-24", 1, 1]]))!;
    expect(sam.baseline.status).toBe("not-evaluable");
    expect(sam.baselineText.startsWith("No evaluable:")).toBe(true);
  });

  it("sin composición en las dos mediciones no compara", () => {
    expect(compareSamples("atarfe", { series: "Total", value: 1, period: "p", source: "s" }, v([["20-24", 1, 1]]))).toBeUndefined();
  });
});

describe("Cierre del ciclo hacia el Perfil siguiente (§9)", () => {
  const link = { moduleId: "bem-2027-2030", moduleTitle: "B", moduleVersion: "1", strategicObjective: "OE", thematicBlockCode: "B1", thematicBlock: "B",
    generalObjective: "OG1", objectiveCode: "BEM-OE1.1", objectiveTitle: "O", indicatorCode: "BEM-I1.1", indicatorTitle: "Índice medio",
    indicatorRole: "action-plan" as const, indicatorWorksheetKey: "municipio-ensayo/bem-2027-2030/BEM-I1.1", indicatorFichaStatus: "draft" as const,
    actionCards: [], consolidationCount: 1, pendingSummary: [] };
  const plan = { schemaVersion: 1, municipalityId: "municipio-ensayo", generatedAt: "2027-01-10T00:00:00.000Z", status: "validated", paragraphs: [], traceabilityLinks: [link] } as unknown as PlanDocument;
  const sheet = { ...createIndicatorWorksheet({ municipalityId: "municipio-ensayo", moduleId: "bem-2027-2030", moduleVersion: "1", line: "L", generalObjective: "OG1", objective: "BEM-OE1.1", indicatorCode: "BEM-I1.1", indicator: "I", unit: "Puntos", source: "S" }),
    baselineValues: [{ series: "Total", value: 61.04, period: "2026", source: "Encuesta sintética; 2026" }],
    consolidations: [{ id: "c1", status: "reviewed" as const, closedAt: "2030-06-01", values: {}, measuredValues: [{ series: "Total", value: 64.5, period: "2030", source: "Encuesta sintética 2030" }] }] };
  const round = (moment: "intermediate" | "final", status: "draft" | "validated") => ({
    ...createEvaluationRound({ id: `${moment}-${status}`, municipalityId: "municipio-ensayo", moment, label: `Evaluación ${moment}`, cutoffDate: "2030-12-31", responsible: "R", plan, now: "2030-12-01T00:00:00.000Z" }),
    status, ...(status === "validated" ? { validatedBy: "Equipo técnico", validatedAt: "2031-01-15T00:00:00.000Z" } : {}),
  });

  it("conserva la versión exacta y excluye la evidencia de una referencia ausente o ambigua", () => {
    const final = round("final", "validated");
    const newer = { ...plan, generatedAt: "2028-01-10T00:00:00.000Z" };
    expect(planForRound(final, [plan, newer])).toBe(plan);
    expect(planForRound(final, [newer])).toBeUndefined();
    expect(planForRound(final, [plan, { ...plan }])).toBeUndefined();
    expect(nextProfileEvidence([final], [newer], [sheet])).toEqual([]);
  });

  it("solo una evaluación final validada aporta evidencia, con su procedencia", () => {
    expect(nextProfileEvidence([round("final", "draft"), round("intermediate", "validated")], [plan], [sheet])).toEqual([]);
    const final = round("final", "validated");
    final.assessments[0] = { ...final.assessments[0], comparable: true, status: "target-reached" };
    const [item] = nextProfileEvidence([final], [plan], [sheet]);
    expect(item).toMatchObject({ indicatorCode: "BEM-I1.1", series: "Total", baselineValue: 61.04, periodValue: 64.5, status: "Meta alcanzada",
      roundLabel: "Evaluación final", validatedBy: "Equipo técnico" });
    expect(item.change).toBeCloseTo(3.46, 10);
    const csv = nextProfileEvidenceCsv([item]).split("\n");
    expect(csv[0].startsWith("Indicador;Título;Objetivo;Serie")).toBe(true);
    expect(csv[1]).toContain(';61,04;2026;"Encuesta sintética; 2026";64,5;2030;');
    expect(csv[1]).toContain(";Meta alcanzada;Evaluación final;Equipo técnico;2031-01-15");
  });
});
