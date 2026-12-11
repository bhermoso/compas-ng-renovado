import { describe, expect, it } from "vitest";
import { incompleteDownloadNotice } from "../src/application/territorial-statistics/snapshots";
import { shouldSaveDownload } from "../src/application/health-profile/profileAutoUpdate";

const snap = (failures: Array<{ scope: string; message: string }>) => ({ failures }) as never;

describe("aviso al guardar una descarga incompleta", () => {
  it("sin incidencias no avisa", () => expect(incompleteDownloadNotice(snap([]))).toBeUndefined());
  it("cuenta las consultas fallidas por fuente (caso Zagra, 9/12)", () => {
    const n = incompleteDownloadNotice(snap([
      ...Array.from({ length: 9 }, (_, i) => ({ scope: `INE · tabla ${i}`, message: "Failed to fetch" })),
      { scope: "BADEA 1", message: "Failed to fetch" },
      { scope: "BADEA 2", message: "La consulta no publica el municipio ni sus secciones." },
    ]));
    expect(n).toMatch(/^La descarga llega incompleta: no respondieron 9 consultas del INE y 1 consulta del IECA\./);
  });
});

describe("ausencias estructurales: la fuente no publica el municipio", () => {
  it("no cuentan como incidencia ni piden confirmación", () => {
    expect(incompleteDownloadNotice(snap([{ scope: "BADEA 1", message: "La consulta no publica el municipio ni sus secciones." }, { scope: "INE 2", message: "La tabla no publica el municipio." }]))).toBeUndefined();
  });
});

describe("la vigilancia guarda una descarga con solo ausencias estructurales", () => {
  const structural = [{ scope: "BADEA 1", message: "La consulta no publica el municipio ni sus secciones." }, { scope: "BADEA 2", message: "La consulta no publica el municipio ni sus secciones." }];
  const base = { municipalityId: "zagra", ineCode: "18913", catalogVersion: "2026-11-18", sources: [] };
  it("caso Zagra: sustituye a la del 9/12, que no traía el INE", () => {
    const saved = { ...base, retrievedAt: "2026-12-09T19:49:50Z", failures: [...Array.from({ length: 9 }, (_, i) => ({ scope: `INE ${i}`, message: "Failed to fetch" })), ...structural], observations: [{ indicatorId: "ieca-x", level: "municipio", territoryCode: "18913", period: "2025", value: 1, literal: "1" }] } as never;
    const fresh = { ...base, retrievedAt: "2026-12-11T16:40:00Z", failures: structural, observations: [{ indicatorId: "ieca-x", level: "municipio", territoryCode: "18913", period: "2025", value: 1, literal: "1" }, { indicatorId: "adrh-gini", level: "municipio", territoryCode: "18913", period: "2024", value: 26.9, literal: "26,9" }] } as never;
    expect(shouldSaveDownload(saved, fresh, "18913", "zagra")).toBe(true);
  });
  it("sin descarga guardada, una con incidencias se guarda: lo que falta se completa después fuente a fuente", () => {
    const fresh = { ...base, retrievedAt: "2026-12-11T16:40:00Z", failures: [{ scope: "INE 1", message: "Failed to fetch" }], observations: [{ indicatorId: "a", level: "municipio", territoryCode: "18913", period: "2024", value: 1, literal: "1" }] } as never;
    expect(shouldSaveDownload(undefined, fresh, "18913", "zagra")).toBe(true);
  });
});
