import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ALHAMA_MANCOMUNIDAD, GRANADA_METROPOLITANO_MUNICIPALITIES } from "../src/domain/territory/granadaMetropolitanoDistrict";
import { GRANADA_MUNICIPALITIES } from "../src/domain/territory/granadaMunicipalities";
import { TerritorialScopesIndex } from "../src/ui/components/TerritorialScopesIndex";

describe("Distrito Sanitario Granada Metropolitano", () => {
  it("reúne 73 municipios y la mancomunidad de Alhama de Granada con 8, todos con código INE del catálogo", () => {
    const ine = new Set(GRANADA_MUNICIPALITIES.map(m => m.ineCode));
    expect(GRANADA_METROPOLITANO_MUNICIPALITIES).toHaveLength(73);
    expect(ALHAMA_MANCOMUNIDAD.members.map(m => m.name)).toEqual(["Alhama de Granada", "Arenas del Rey", "Cacín", "Fornes", "Játar", "Jayena", "Santa Cruz del Comercio", "Zafarraya"]);
    const all = [...GRANADA_METROPOLITANO_MUNICIPALITIES, ...ALHAMA_MANCOMUNIDAD.members];
    expect(all.every(m => ine.has(m.ineCode))).toBe(true);
    expect(new Set(all.map(m => m.ineCode)).size).toBe(81);
    expect(new Set(GRANADA_METROPOLITANO_MUNICIPALITIES.map(m => m.id)).size).toBe(73);
  });
  it("Ventas de Zafarraya y El Turro son ELA, no ámbitos; los expedientes existentes conservan su identificador", () => {
    expect(ALHAMA_MANCOMUNIDAD.members.find(m => m.name === "Alhama de Granada")?.localEntities).toEqual(["Ventas de Zafarraya"]);
    expect(ALHAMA_MANCOMUNIDAD.members.find(m => m.name === "Cacín")?.localEntities).toEqual(["El Turro"]);
    expect(GRANADA_METROPOLITANO_MUNICIPALITIES.some(m => /Ventas de Zafarraya|Turro/.test(m.name))).toBe(false);
    const ids = Object.fromEntries(GRANADA_METROPOLITANO_MUNICIPALITIES.map(m => [m.ineCode, m.id]));
    expect([ids["18062"], ids["18193"], ids["18115"], ids["18079"]]).toEqual(["churriana", "la-zubia", "lachar", "fuente-vaqueros"]);
  });
  it("la portada muestra todos los ámbitos, marca el activo y los adheridos a RELAS", () => {
    const scopes = [{ id: ALHAMA_MANCOMUNIDAD.id, name: ALHAMA_MANCOMUNIDAD.name }, ...GRANADA_METROPOLITANO_MUNICIPALITIES.map(m => ({ id: m.id, name: m.name })), { id: "prueba", name: "Prueba" }];
    const html = renderToStaticMarkup(createElement(TerritorialScopesIndex, { scopes, activeId: "atarfe", onSelect: () => undefined }));
    expect(html.match(/class="tsi__scope/g)).toHaveLength(75);
    expect(html).toContain("74 ámbitos");
    expect(html).toContain("Otros ámbitos");
    expect(html).toMatch(/is-active[^>]*>Atarfe</);
    expect(html).toContain("ELA Ventas de Zafarraya y El Turro");
  });
});
