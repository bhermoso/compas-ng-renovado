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
});
