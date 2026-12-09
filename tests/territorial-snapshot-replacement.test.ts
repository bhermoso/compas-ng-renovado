import { describe, expect, it } from "vitest";
import { replacementLossReason } from "../src/application/territorial-statistics/snapshots";
import type { TerritorialStatisticsSnapshot } from "../src/domain/territorial-statistics/TerritorialStatistics";

const snap = (failures: number, values: number, empty = 0) => ({
  failures: Array.from({ length: failures }, (_, i) => ({ sourceId: `s${i}`, message: "Failed to fetch" })),
  observations: [
    ...Array.from({ length: values }, (_, i) => ({ indicatorId: `i${i}`, value: i + 1 })),
    ...Array.from({ length: empty }, (_, i) => ({ indicatorId: `e${i}`, value: null })),
  ],
}) as unknown as TerritorialStatisticsSnapshot;

describe("Copia única sin pérdida de datos (CONTRACT-TERRITORIAL-STATISTICS §9.5)", () => {
  it("sin descarga guardada, cualquier descarga se puede guardar", () => {
    expect(replacementLossReason(undefined, snap(9, 10))).toBeUndefined();
  });
  it("una descarga igual o más completa sustituye a la guardada", () => {
    expect(replacementLossReason(snap(1, 40), snap(0, 46))).toBeUndefined();
    expect(replacementLossReason(snap(0, 46), snap(0, 46))).toBeUndefined();
  });
  it("una descarga con fuentes caídas no sustituye a una completa", () => {
    const reason = replacementLossReason(snap(0, 46), snap(9, 12, 34));
    expect(reason).toMatch(/menos completa/);
    expect(reason).toMatch(/9 fuentes sin respuesta, frente a 0/);
    expect(reason).toMatch(/12 valores publicados, frente a 46/);
  });
  it("tampoco si pierde valores aunque no falle ninguna fuente", () => {
    expect(replacementLossReason(snap(0, 46), snap(0, 40))).toMatch(/40 valores publicados, frente a 46/);
  });
  it("rechaza perder un indicador aunque se añadan otros y crezca el total", () => {
    const current = snap(0, 3);
    const next = snap(0, 5);
    next.observations[0] = { ...next.observations[0], indicatorId: "otro" };
    expect(replacementLossReason(current, next)).toMatch(/1 series con valor publicado/);
  });
  it("distingue secciones, escalas y fuentes de un mismo indicador", () => {
    const current = snap(0, 1);
    current.observations[0] = {
      ...current.observations[0], level: "seccion", territoryCode: "1801101001", unit: "%", sourceId: "ine",
    };
    for (const change of [
      { territoryCode: "1801101002" },
      { level: "municipio" as const },
      { sourceId: "ieca" },
      { unit: "personas" },
    ]) {
      const next = { ...current, observations: [{ ...current.observations[0], ...change }] };
      expect(replacementLossReason(current, next)).toMatch(/1 series con valor publicado/);
    }
  });
  it("no compensa un dato que pasa a null con otra serie publicada", () => {
    const current = snap(0, 2);
    const next = snap(0, 3);
    next.observations[0].value = null;
    expect(replacementLossReason(current, next)).toMatch(/1 series con valor publicado/);
  });
  it("admite un periodo nuevo y una rectificación del valor de la misma serie", () => {
    const current = snap(0, 1);
    current.observations[0].period = "2024";
    const next = { ...current, observations: [{ ...current.observations[0], period: "2025", value: 8 }] };
    expect(replacementLossReason(current, next)).toBeUndefined();
  });
  it("protege la malla aunque no disminuyan los valores tabulares", () => {
    const grid = { year: "2024", sourceId: "wfs", cellCount: 20, geojson: "{}", totals: [] };
    const current = { ...snap(0, 2), grid };
    expect(replacementLossReason(current, snap(0, 3))).toMatch(/malla de población/);
    expect(replacementLossReason(current, { ...snap(0, 3), grid: { ...grid, cellCount: 19 } })).toMatch(/malla de población/);
    expect(replacementLossReason(current, { ...snap(0, 3), grid: { ...grid, year: "2025", cellCount: 20 } })).toBeUndefined();
  });
});
