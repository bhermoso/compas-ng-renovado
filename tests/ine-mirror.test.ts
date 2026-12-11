import { describe, expect, it } from "vitest";
import { INE_BASE, annotateMirroredSources, ineMirrorKey, retrieveTerritorialStatistics, withIneMirror, type IneMirrorManifest } from "../src/application/territorial-statistics";

const MIRROR = "/compas/data/ine/";

describe("copia publicada del INE", () => {
  it("da a cada petición un nombre de fichero estable y rechaza otras fuentes", () => {
    expect(ineMirrorKey(`${INE_BASE}DATOS_TABLA/31025?nult=1&tip=AM`)).toBe("DATOS_TABLA_31025_nult_1_tip_AM.json");
    expect(() => ineMirrorKey("https://www.ieca.junta-andalucia.es/x")).toThrow();
  });

  it("usa la copia solo cuando la consulta directa falla, y lo anota", async () => {
    const url = `${INE_BASE}GRUPOS_TABLA/31025`;
    const manifest: IneMirrorManifest = { schema: "compas-ine-mirror/v1", retrievedAt: "2026-12-14T05:30:00Z", provinces: ["18"], files: { [ineMirrorKey(url)]: url }, failures: [] };
    const files: Record<string, unknown> = { [MIRROR + "manifest.json"]: manifest, [MIRROR + ineMirrorKey(url)]: [{ Id: 1 }] };
    const read = async (u: string) => { if (u in files) return files[u]; throw new Error("404"); };
    const used = new Map<string, string>();
    const blocked = withIneMirror(async () => { throw new TypeError("Failed to fetch"); }, MIRROR, used, read);
    await expect(blocked(url)).resolves.toEqual([{ Id: 1 }]);
    expect(used.get(url)).toBe("2026-12-14T05:30:00Z");
    // Lo que la copia no tiene sigue fallando con el error original.
    await expect(blocked(`${INE_BASE}GRUPOS_TABLA/99999`)).rejects.toThrow("Failed to fetch");

    const directUsed = new Map<string, string>();
    const open = withIneMirror(async () => ["directo"], MIRROR, directUsed, read);
    await expect(open(url)).resolves.toEqual(["directo"]);
    expect(directUsed.size).toBe(0);
  });

  it("deja constancia en la fuente de la descarga", async () => {
    const snapshot = await retrieveTerritorialStatistics({
      municipalityId: "m", municipalityName: "M", ineCode: "18022", includeGrid: false, indicators: [],
      fetchJson: async () => [],
    });
    const url = `${INE_BASE}DATOS_TABLA/31025?nult=1`;
    const withSource = { ...snapshot, sources: [{ id: "ine-31025", provider: "INE" as const, product: "ADRH", table: "31025", title: "Renta", url }] };
    const out = annotateMirroredSources(withSource, new Map([[url, "2026-12-14T05:30:00Z"]]));
    expect(out.sources[0].notes).toContain("copia de COMPÁS del 2026-12-14");
    expect(annotateMirroredSources(withSource, new Map())).toBe(withSource);
  });
});
