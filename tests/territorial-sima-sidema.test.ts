import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TERRITORIAL_INDICATORS, type BadeaSource } from "../src/application/territorial-statistics/catalog";
import { parseBadea } from "../src/application/territorial-statistics/sources";
import { badeaObservations } from "../src/application/territorial-statistics/retrieveTerritorialStatistics";

// Recortes reales de las consultas del IECA (14/12/2026): SIMA municipal y SIDEMA supramunicipal.
const load = (name: string) => JSON.parse(readFileSync(`tests/fixtures/badea/${name}.json`, "utf8"));
const observe = (id: string, file: string) => {
  const ficha = TERRITORIAL_INDICATORS.find(f => f.id === id)!;
  const src = ficha.source as BadeaSource;
  const parsed = parseBadea(load(file), "18022", "18");
  return badeaObservations(ficha, src, parsed.rows, parsed.measures, `badea-${src.consulta}`);
};
const at = (obs: ReturnType<typeof observe>, level: string) => obs.find(o => o.level === level);

describe("SIMA: movimiento natural y estructura de la población del municipio", () => {
  it("nacimientos, defunciones y crecimiento vegetativo de Atarfe, sin comparadores (son recuentos)", () => {
    const n = observe("ieca-nacimientos", "sima-22084");
    expect(n.map(o => o.level)).toEqual(["municipio"]);
    expect(at(n, "municipio")).toMatchObject({ territoryName: "Atarfe", period: "2025", literal: "194" });
    expect(at(observe("ieca-defunciones", "sima-22084"), "municipio")?.literal).toBe("125");
    expect(at(observe("ieca-crecimiento-vegetativo", "sima-22084"), "municipio")?.literal).toBe("69");
  });
  it("índices de envejecimiento y de dependencia, con los códigos de la fuente reparados", () => {
    expect(at(observe("ieca-indice-envejecimiento", "sima-51744"), "municipio")).toMatchObject({ period: "2022", literal: "60,2" });
    expect(at(observe("ieca-indice-dependencia", "sima-51752"), "municipio")?.literal).toBe("48,76");
  });
});

describe("SIDEMA: referencia de la provincia, Andalucía y España", () => {
  it("lee el territorio aunque no sea la primera dimensión y no inventa un valor municipal", () => {
    const ev = observe("sidema-esperanza-vida-nacer", "sidema-28892");
    expect(at(ev, "municipio")).toBeUndefined();
    expect(at(ev, "provincia")?.territoryName).toBe("Granada");
    expect(at(ev, "andalucia")?.territoryName).toBe("Andalucía");
    expect(new Set(ev.map(o => o.period)).size).toBe(1);
    expect(ev.every(o => /^\d{2},\d$/.test(o.literal))).toBe(true);
  });
  it("mortalidad infantil y natalidad: provincia y Andalucía del último año publicado", () => {
    const mi = observe("sidema-mortalidad-infantil", "sidema-105188");
    expect(mi.map(o => o.level).sort()).toEqual(["andalucia", "provincia"]);
    const nat = observe("sidema-natalidad", "sidema-52457");
    expect(nat.some(o => o.level === "provincia")).toBe(true);
  });
  it("las fichas de referencia no tienen escala municipal y lo advierten", () => {
    const refs = TERRITORIAL_INDICATORS.filter(f => f.reference);
    expect(refs.length).toBeGreaterThan(0);
    expect(refs.every(f => f.scales.length === 0 && f.cautions.some(c => /no publica el municipio/.test(c)))).toBe(true);
  });
});

describe("Páginas de datos del Perfil con SIMA y SIDEMA (para todos los expedientes)", () => {
  it("añade el movimiento natural del municipio y una referencia supramunicipal rotulada como tal", async () => {
    const { compileDataPages, COMPILED_CONTEXT_MARK } = await import("../src/application/territorial-statistics/compiledDataPages");
    const observations = [
      ...observe("ieca-nacimientos", "sima-22084"), ...observe("ieca-defunciones", "sima-22084"), ...observe("ieca-crecimiento-vegetativo", "sima-22084"),
      ...observe("ieca-indice-envejecimiento", "sima-51744"), ...observe("ieca-indice-dependencia", "sima-51752"),
      ...observe("sidema-esperanza-vida-nacer", "sidema-28892"), ...observe("sidema-mortalidad-infantil", "sidema-105188"),
    ];
    const sources = [22084, 51744, 51752, 28892, 105188].map(c => ({ id: `badea-${c}`, provider: "IECA" as const, product: "BADEA", table: String(c), title: `Consulta ${c}`, url: `https://example.org/${c}` }));
    const pages = compileDataPages({ schema: "compas-territorial-statistics/v1", id: "s", municipalityId: "atarfe", municipalityName: "Atarfe", ineCode: "18022",
      retrievedAt: "2026-12-14T12:00:00.000Z", catalogVersion: "x", sources, observations, failures: [] });
    const text = pages.contexto.join("\n");
    expect(pages.contexto[0].startsWith(COMPILED_CONTEXT_MARK)).toBe(true);
    expect(text).toContain("se registraron 194 nacimientos de madre residente en Atarfe y 125 defunciones");
    expect(text).toContain("Movimiento natural de la población · 2025 | Atarfe");
    expect(text).toContain("Índice de envejecimiento · por cada 100 | 60,2");
    expect(text).toContain("no publica estos indicadores por municipio");
    expect(text).toMatch(/Referencia supramunicipal · [\d–]+ \| Provincia de Granada \| Andalucía/);
    expect(text).not.toMatch(/Esperanza de vida al nacer · años \| [^|]*Atarfe/);
    expect(pages.references.some(r => r.startsWith("B28892"))).toBe(true);
    expect(text).toContain("Fuentes: IECA, consulta 22084.");
    expect(text).toContain("Fuentes: IECA, consultas 51744, 51752.");
  });
});
