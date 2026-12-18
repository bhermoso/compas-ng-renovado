import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ALHAMA_MANCOMUNIDAD, GRANADA_METROPOLITANO_MUNICIPALITIES } from "../src/domain/territory/granadaMetropolitanoDistrict";
import { GRANADA_MUNICIPALITIES } from "../src/domain/territory/granadaMunicipalities";
import { TerritorialScopesIndex } from "../src/ui/components/TerritorialScopesIndex";
import { DISTRICT_MAP_MUNICIPALITIES, GRANADA_CITY_DISTRICTS } from "../src/domain/territory/granadaMetropolitanoMap";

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
  it("la portada muestra arriba el mapa pequeño del Distrito, con un punto por municipio, y abre el grande", () => {
    const scopes = [{ id: ALHAMA_MANCOMUNIDAD.id, name: ALHAMA_MANCOMUNIDAD.name }, ...GRANADA_METROPOLITANO_MUNICIPALITIES.map(m => ({ id: m.id, name: m.name })), { id: "prueba", name: "Prueba" }];
    const html = renderToStaticMarkup(createElement(TerritorialScopesIndex, { scopes, activeId: "atarfe", onSelect: () => undefined }));
    expect(html.match(/class="tsi__pin/g)).toHaveLength(81);
    expect(html.match(/is-active"/g)?.length).toBeGreaterThanOrEqual(1);
    expect(html).toContain("<strong>Atarfe</strong>");
    expect(html).toContain("Ver el mapa con todos los municipios");
    expect(html).toMatch(/class="tsi__scope"[^>]*>Prueba</);
    const alhama = renderToStaticMarkup(createElement(TerritorialScopesIndex, { scopes, activeId: ALHAMA_MANCOMUNIDAD.id, onSelect: () => undefined }));
    expect(alhama).toContain("Mancomunidad de Alhama de Granada");
  });
  it("cada rótulo del mapa grande tiene su posición calculada", () => {
    expect(DISTRICT_MAP_MUNICIPALITIES.every(m => Number.isFinite(m.lx) && Number.isFinite(m.ly))).toBe(true);
  });
  it("todo municipio del Distrito tiene contorno en el mapa", () => {
    const codes = new Set(DISTRICT_MAP_MUNICIPALITIES.map(m => m.ineCode));
    expect([...GRANADA_METROPOLITANO_MUNICIPALITIES, ...ALHAMA_MANCOMUNIDAD.members].every(m => codes.has(m.ineCode))).toBe(true);
  });
  it("Granada capital se dibuja con sus 8 distritos municipales", () => {
    expect(GRANADA_CITY_DISTRICTS.map(d => d.name).sort()).toEqual(["Albaicín", "Beiro", "Centro", "Chana", "Genil", "Norte", "Ronda", "Zaidín"]);
  });
});
