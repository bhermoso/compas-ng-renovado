// Datos sintéticos declarados como tales (CONTRACT-EVALUATION §12): ningún
// expediente real tiene todavía indicadores medidos en dos momentos.
import { describe, expect, it } from "vitest";
import { createIndicatorWorksheet, type IndicatorWorksheet } from "../src/domain/action-plan-catalog/IndicatorWorksheet";
import type { EvaluationRound } from "../src/domain/evaluation";
import { allowedStatuses, compareIndicator, editRound, reviseRound, roundProblems, validateRound } from "../src/application/evaluation";

function sheet(over: Partial<IndicatorWorksheet> = {}): IndicatorWorksheet {
  const base = createIndicatorWorksheet({
    municipalityId: "municipio-ensayo", moduleId: "bem", moduleVersion: "1", line: "L", generalObjective: "OG1",
    objective: "OE1.1", indicatorCode: "BEM-I1.1", indicator: "Índice medio", unit: "Puntos", source: "Encuesta sintética",
  });
  return { ...base, ...over };
}

const twoSeries = sheet({
  baselineValues: [
    { series: "16 o más años", value: 61.04, period: "2026", source: "Encuesta sintética", n: 666 },
    { series: "Menores de 16", value: 67.6, period: "2026", source: "Encuesta sintética", n: 145 },
  ],
  targetValues: [{ series: "16 o más años", value: 64, period: "2030", source: "Acuerdo del Grupo Motor" }],
  consolidations: [
    { id: "c1", status: "reviewed", closedAt: "2028-03-01", values: {}, measuredValues: [
      { series: "16 o más años", value: 62.5, period: "2028", source: "Encuesta sintética", n: 640 },
      { series: "Menores de 16", value: 66.1, period: "2028", source: "Encuesta sintética", n: 120 },
    ] },
    { id: "c2", status: "reviewed", closedAt: "2029-03-01", values: {}, measuredValues: [
      { series: "16 o más años", value: 65.0, period: "2029", source: "Encuesta sintética", n: 600 },
    ] },
    { id: "c3", status: "provisional", values: {}, measuredValues: [{ series: "16 o más años", value: 70, period: "2030", source: "x" }] },
  ],
});

describe("Comparación de un indicador (CONTRACT-EVALUATION §3)", () => {
  it("compara cada serie por separado con la última consolidación revisada hasta la fecha de corte", () => {
    const [plus16, under16] = compareIndicator(twoSeries, "2028-12-31");
    expect(plus16.series).toBe("16 o más años");
    expect(plus16.period).toMatchObject({ value: 62.5, consolidationId: "c1" });
    expect(plus16.change).toBeCloseTo(1.46, 10);
    expect(plus16.distanceToTarget).toBeCloseTo(1.5, 10);
    expect(plus16.targetReachedByValue).toBe(false);
    expect(under16.change).toBeCloseTo(-1.5, 10);
    expect(under16.target).toBeUndefined();
    expect(under16.targetReachedByValue).toBeUndefined();
  });

  it("no usa consolidaciones cerradas después del corte ni las provisionales, pero avisa de que hay datos sin cerrar", () => {
    const later = compareIndicator(twoSeries, "2029-12-31")[0];
    expect(later.period?.consolidationId).toBe("c2");
    expect(later.targetReachedByValue).toBe(true);
    expect(later.hasUnclosedData).toBe(true);
  });

  it("declara sin tiempo cero y sin dato cerrado, sin reconstruir nada (I-EVAL-2)", () => {
    const none = compareIndicator(sheet(), "2030-12-31");
    expect(none).toHaveLength(1);
    expect(none[0]).toMatchObject({ series: "Total", notEvaluable: ["no-baseline", "no-closed-data"] });
    expect(none[0].change).toBeUndefined();
  });

  it("respeta el sentido descendente al comparar con la meta", () => {
    const desc = sheet({
      baselineValues: [{ series: "Total", value: 20, period: "2026", source: "s" }],
      targetValues: [{ series: "Total", value: 15, period: "2030", source: "s" }],
      consolidations: [{ id: "c", status: "reviewed", closedAt: "2029-01-01", values: {}, measuredValues: [{ series: "Total", value: 14, period: "2029", source: "s" }] }],
    });
    expect(compareIndicator(desc, "2030-01-01", "descending")[0].targetReachedByValue).toBe(true);
    expect(compareIndicator(desc, "2030-01-01", "ascending")[0].targetReachedByValue).toBe(false);
  });
});

function round(over: Partial<EvaluationRound> = {}): EvaluationRound {
  return {
    id: "r1", municipalityId: "municipio-ensayo", moment: "intermediate", label: "Evaluación intermedia 2028", cutoffDate: "2028-12-31",
    responsible: "Responsable sintético", planGeneratedAt: "2027-01-10T00:00:00.000Z", status: "draft",
    assessments: [{ worksheetKey: "k1", indicatorCode: "BEM-I1.1", objectiveCode: "OE1.1", level: "result" }],
    objectiveReadings: [], createdAt: "2028-12-01T00:00:00.000Z", updatedAt: "2028-12-01T00:00:00.000Z", ...over,
  };
}

describe("Reglas de la ronda de evaluación", () => {
  const evaluable = compareIndicator(twoSeries, "2028-12-31");
  const notEvaluable = compareIndicator(sheet(), "2028-12-31");

  it("COMPÁS no elige el estado: lo restringe solo cuando un hecho lo impone", () => {
    expect(allowedStatuses(round(), { level: "result" }, evaluable)).toHaveLength(5);
    expect(allowedStatuses(round(), { level: "result", comparable: false }, evaluable)).toEqual(["not-evaluable"]);
    expect(allowedStatuses(round(), { level: "result" }, notEvaluable)).toEqual(["not-evaluable"]);
    expect(allowedStatuses(round(), { level: "impact" }, evaluable)).toEqual([]);
    expect(allowedStatuses(round({ moment: "final" }), { level: "impact" }, evaluable)).toHaveLength(5);
  });

  it("no valida sin estado, sin declarar la comparabilidad ni sin la lectura del objetivo", () => {
    const map = new Map([["k1", evaluable]]);
    const messages = roundProblems(round(), map).map(p => p.message);
    expect(messages).toEqual(expect.arrayContaining([
      "BEM-I1.1: falta declarar si la medición es comparable con la línea base.",
      "BEM-I1.1: falta el estado.",
      "OE1.1: falta la lectura del objetivo (lo que muestran los datos y lo que no se puede decir).",
    ]));
    expect(validateRound(round(), map, "Equipo técnico", "2029-01-15T00:00:00.000Z").ok).toBe(false);
  });

  it("rechaza un estado que los hechos no admiten y un impacto con estado en una intermedia", () => {
    const map = new Map([["k1", notEvaluable]]);
    const bad = round({ assessments: [{ worksheetKey: "k1", indicatorCode: "BEM-I1.1", objectiveCode: "OE1.1", level: "result", status: "progress" }] });
    expect(roundProblems(bad, map).map(p => p.message)).toContain("BEM-I1.1: «Avance hacia la meta» no cabe; solo «No evaluable».");
    const impact = round({ assessments: [{ worksheetKey: "k1", indicatorCode: "BEM-I0", objectiveCode: "OG1", level: "impact", status: "progress" }] });
    expect(roundProblems(impact, new Map([["k1", evaluable]])).map(p => p.message)).toContain("BEM-I0: un indicador de impacto no recibe estado en una evaluación intermedia.");
  });

  it("valida con autoría y fecha, y una ronda validada no se edita: se revisa (I-EVAL-6)", () => {
    const map = new Map([["k1", evaluable]]);
    const complete = round({
      assessments: [{ worksheetKey: "k1", indicatorCode: "BEM-I1.1", objectiveCode: "OE1.1", level: "result", comparable: true, status: "progress", statusBy: "Equipo técnico" }],
      objectiveReadings: [{ objectiveCode: "OE1.1", dataShows: "Sube en 16 o más y baja en menores de 16.", interpretation: "", cannotSay: "Muestra voluntaria." }],
    });
    const validated = validateRound(complete, map, "Equipo técnico", "2029-01-15T00:00:00.000Z");
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    expect(validated.round).toMatchObject({ status: "validated", validatedBy: "Equipo técnico", validatedAt: "2029-01-15T00:00:00.000Z" });
    expect(editRound(validated.round, r => r, "2029-02-01T00:00:00.000Z").ok).toBe(false);
    const revision = reviseRound(validated.round, "r2", "2029-02-01T00:00:00.000Z");
    expect(revision).toMatchObject({ id: "r2", status: "draft" });
    expect(revision.validatedBy).toBeUndefined();
    expect(validated.round.status).toBe("validated");
  });
});
