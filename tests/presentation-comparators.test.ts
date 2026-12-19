import { describe, expect, it } from "vitest";
import { withPublishedComparators, comparableMeasure } from "../src/application/process/presentationComparators";
import { participationSlide } from "../src/application/process/meetingPresentation";
import type { TerritorialStatisticsSnapshot } from "../src/domain/territorial-statistics/TerritorialStatistics";

const obs = (level: string, code: string, name: string, value: number, period = "2025") => ({
  indicatorId: "ieca-pension-media", label: "Pensión media", territoryCode: code, territoryName: name, level, period, value,
  literal: String(value).replace(".", ","), unit: "euros", sourceId: "s1" });
const snapshot = {
  schema: "compas-territorial-statistics/v1", id: "t1", municipalityId: "padul", municipalityName: "Padul", ineCode: "18150",
  retrievedAt: "2026-12-09", catalogVersion: "x", failures: [],
  sources: [{ id: "s1", provider: "IECA", product: "SIMA", table: "1", title: "Pensión", url: "https://x" }],
  observations: [obs("municipio", "18150", "Padul", 1050.3), obs("provincia", "18", "Granada", 1287.6), obs("andalucia", "01", "Andalucía", 1312.4)],
} as unknown as TerritorialStatisticsSnapshot;
const profile = (value: string, period = "2025") => ({
  id: "p", municipalityId: "padul", title: "Perfil", status: "validated", findings: [], areas: [],
  results: [{ id: "pension", title: "Pensión media", value, unit: "euros/mes", scale: "Municipio", period, source: "IECA · SIMA" }],
}) as never;

describe("Comparativas de la provincia y Andalucía en las presentaciones", () => {
  it("añade los comparadores publicados cuando el dato del Perfil coincide con lo descargado", () => {
    const r = withPublishedComparators(profile("1.050,3"), snapshot)!.results[0];
    expect(r.comparisons).toEqual([{ label: "Provincia de Granada", value: 1287.6 }, { label: "Andalucía", value: 1312.4 }]);
  });
  it("no los añade si el valor o el periodo difieren", () => {
    expect(withPublishedComparators(profile("990,0"), snapshot)!.results[0].comparisons).toBeUndefined();
    expect(withPublishedComparators(profile("1.050,3", "2024"), snapshot)!.results[0].comparisons).toBeUndefined();
  });
  it("distingue medidas comparables de recuentos", () => {
    expect(comparableMeasure({ title: "Edad media", unit: "años", value: "42,8" })).toBe(true);
    expect(comparableMeasure({ title: "Mayores de 65 años", unit: "%", value: "17,8" })).toBe(true);
    expect(comparableMeasure({ title: "Defunciones de residentes", unit: "defunciones", value: "73" })).toBe(false);
  });
  it("lleva las respuestas de participantes a una lámina de participación", () => {
    const p = { id: "p", municipalityId: "padul", title: "Perfil", status: "validated", findings: [], areas: [], results: [
      { id: "a", title: "Enfermedades crónicas", value: "71", unit: "menciones", period: "II Plan", source: "Cuestionario del II Plan · Pregunta 8", scale: "Participantes del municipio" },
      { id: "b", title: "Adicciones", value: "40", unit: "menciones", period: "II Plan", source: "Cuestionario del II Plan · Pregunta 8", scale: "Participantes del municipio" },
    ] } as never;
    const [slide] = participationSlide(p, "padul");
    expect(slide.type === "sections" && slide.participation && slide.bars.map(b => b.section)).toEqual(["Enfermedades crónicas", "Adicciones"]);
  });
});
