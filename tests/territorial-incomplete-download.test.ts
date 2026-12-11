import { describe, expect, it } from "vitest";
import { incompleteDownloadNotice } from "../src/application/territorial-statistics/snapshots";

const snap = (failures: Array<{ scope: string; message: string }>) => ({ failures }) as never;

describe("aviso al guardar una descarga incompleta", () => {
  it("sin incidencias no avisa", () => expect(incompleteDownloadNotice(snap([]))).toBeUndefined());
  it("cuenta las consultas fallidas por fuente (caso Zagra, 9/12)", () => {
    const n = incompleteDownloadNotice(snap([
      ...Array.from({ length: 9 }, (_, i) => ({ scope: `INE · tabla ${i}`, message: "Failed to fetch" })),
      { scope: "BADEA 1", message: "La consulta no publica el municipio ni sus secciones." },
    ]));
    expect(n).toMatch(/^La descarga llega incompleta: no respondieron 9 consultas del INE y 1 consulta del IECA\./);
  });
});
