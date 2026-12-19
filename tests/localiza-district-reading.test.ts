import { describe, expect, it } from "vitest";
import { parseDistrictReading } from "../src/application/localiza-assets/localizaDistrictReading";

describe("Lectura de Localiza Salud para todos los expedientes", () => {
  const base = { schema: "compas-localiza-distrito/v1", fallos: [], municipios: [{ ineCode: "18150", name: "Padul", searchedAt: "2026-12-19T09:00:00Z", registros: [
    { id: "2826", url: "https://localizasalud.sanidad.gob.es/maparecursos/main/ResourcesSearchDetail.action?id=2826", nombre: "Ayuntamiento de Padul", consultado_en: "2026-12-19T09:00:00Z", p: "si", act: [] },
  ] }] };
  it("acepta una lectura con identidad y casilla reconocibles", () => {
    expect(parseDistrictReading(base).municipios[0].registros[0].p).toBe("si");
  });
  it("rechaza una ficha cuyo enlace no corresponde a su identificador", () => {
    const bad = structuredClone(base); bad.municipios[0].registros[0].id = "9999";
    expect(() => parseDistrictReading(bad)).toThrow();
  });
});
