import { describe, expect, it } from "vitest";
import { consolidateTerritorialSnapshot, replacementLossReason, sourceDatesNote } from "../src/application/territorial-statistics/snapshots";
import type { TerritorialStatisticsSnapshot } from "../src/domain/territorial-statistics/TerritorialStatistics";

const src = (id: string, provider: "INE" | "IECA", title = id) => ({ id, provider, product: "p", table: id.split("-")[1], title, url: "u" });
const obs = (indicatorId: string, sourceId: string, value: number) => ({ indicatorId, label: indicatorId, territoryCode: "18913", territoryName: "Zagra", level: "municipio" as const, period: "2024", value, literal: String(value), unit: "", sourceId });
const snap = (o: Partial<TerritorialStatisticsSnapshot>): TerritorialStatisticsSnapshot => ({
  schema: "compas-territorial-statistics/v1", id: "s", municipalityId: "zagra", municipalityName: "Zagra", ineCode: "18913",
  retrievedAt: "2026-12-09T19:49:50.000Z", catalogVersion: "2026-11-18", sources: [], observations: [], failures: [], ...o,
});

// Caso Zagra: la guardada (9/12) solo tiene el IECA; hoy el INE responde y el IECA no.
const saved = snap({
  sources: [src("ine-30824", "INE", "Renta"), src("badea-120971", "IECA")],
  observations: [obs("ieca-paro", "badea-120971", 34)],
  failures: [{ scope: "INE · Renta", message: "Failed to fetch" }],
});
const fresh = snap({
  id: "n", retrievedAt: "2026-12-11T16:30:00.000Z",
  sources: [src("ine-30824", "INE", "Renta")],
  observations: [obs("adrh-gini", "ine-30824", 26.9)],
  failures: [{ scope: "IECA · consulta 120971", message: "Failed to fetch" }],
});

describe("descarga actualizada fuente a fuente", () => {
  it("toma de la nueva lo que respondió y conserva lo que falló, con su fecha", () => {
    const { snapshot, carried } = consolidateTerritorialSnapshot(saved, fresh);
    expect(snapshot.observations.map(o => o.indicatorId).sort()).toEqual(["adrh-gini", "ieca-paro"]);
    expect(snapshot.sources.find(s => s.id === "ine-30824")?.retrievedAt).toBe(fresh.retrievedAt);
    expect(snapshot.sources.find(s => s.id === "badea-120971")?.retrievedAt).toBe(saved.retrievedAt);
    expect(snapshot.failures).toEqual([]);
    expect(carried).toEqual([{ sourceId: "badea-120971", title: "IECA · badea-120971", retrievedAt: saved.retrievedAt }]);
  });

  it("la unión no pierde nada frente a la guardada", () => {
    expect(replacementLossReason(saved, consolidateTerritorialSnapshot(saved, fresh).snapshot)).toBeUndefined();
  });

  it("dice las fechas por fuente cuando no coinciden", () => {
    expect(sourceDatesNote(consolidateTerritorialSnapshot(saved, fresh).snapshot)).toBe("INE, 11/12/2026; IECA, 09/12/2026");
    expect(sourceDatesNote(fresh)).toBeUndefined();
  });

  it("lo que falla en las dos sigue constando como incidencia", () => {
    const f2 = { ...fresh, failures: [...fresh.failures, { scope: "IECA · consulta 999", message: "Failed to fetch" }] };
    expect(consolidateTerritorialSnapshot(saved, f2).snapshot.failures).toEqual([{ scope: "IECA · consulta 999", message: "Failed to fetch" }]);
  });

  it("con otro catálogo no arrastra fuentes que ya no se piden", () => {
    const f3 = { ...fresh, catalogVersion: "2027-01-01", failures: [] };
    expect(consolidateTerritorialSnapshot(saved, f3).carried).toEqual([]);
  });

  it("sin descarga guardada, la nueva tal cual, con su fecha en cada fuente", () => {
    const r = consolidateTerritorialSnapshot(undefined, fresh);
    expect(r.carried).toEqual([]);
    expect(r.snapshot.sources.every(s => s.retrievedAt === fresh.retrievedAt)).toBe(true);
  });
});
