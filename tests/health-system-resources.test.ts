/** Recursos sanitarios de orientación comunitaria: GRAFA y GRUSE (CONTRACT-ACTUATION-TEMPLATES §3 ter, 14/12/2026). */
import { describe, it, expect } from "vitest";
import { HEALTH_SYSTEM_RESOURCES } from "../src/domain/agenda/healthSystemResources";
import { agendaIneCodes, healthResourceOffers } from "../src/application/agenda/healthSystemResourceTemplates";
import { epvsaTemplates, instantiateTemplate } from "../src/application/agenda/actuationTemplates";
import { strategicTemplates } from "../src/application/agenda/strategicActionTemplates";
import { GRANADA_MUNICIPALITIES } from "../src/domain/territory/granadaMunicipalities";

describe("recursos sanitarios de orientación comunitaria", () => {
  it("cada respaldo es una medida literal existente y su rótulo coincide con la fuente", () => {
    const epvsa = new Map(epvsaTemplates(true).map((t) => [t.id, t]));
    const strategic = new Map(strategicTemplates(true).map((t) => [t.id, t]));
    for (const r of HEALTH_SYSTEM_RESOURCES) for (const s of r.supports) {
      const t = epvsa.get(s.id) ?? strategic.get(s.id);
      expect(t, s.id).toBeDefined();
      expect(t!.description).toMatch(r.key === "grafa" ? /GRAFA/ : /GRUSE/);
      expect(s.label).toContain(`p. ${t!.sourceLabel.match(/p\. (\d+)/)![1]}`);
    }
  });
  it("cada ficha corresponde a un municipio de Granada con su código INE", () => {
    const byCode = new Map(GRANADA_MUNICIPALITIES.map((m) => [m.ineCode, m.ineName]));
    for (const r of HEALTH_SYSTEM_RESOURCES) for (const s of r.sheets) expect(byCode.get(s.ineCode)).toBe(s.municipio);
  });
  it("ofrece solo las fichas del municipio y nada donde no hay ficha", () => {
    const atarfe = healthResourceOffers(["18022"]);
    expect(atarfe.map((o) => o.templates.map((t) => t.id))).toEqual([["recurso-sanitario:grafa:47600"], ["recurso-sanitario:gruse:61584"]]);
    expect(healthResourceOffers(["18913"]).every((o) => o.templates.length === 0)).toBe(true);
    const loja = healthResourceOffers(["18122"]);
    expect(loja[0].templates).toHaveLength(0);
    expect(loja[1].templates[0].population).toContain("Mujeres");
  });
  it("la actuación creada copia la ficha literal y entra sin asignar", () => {
    const t = healthResourceOffers(["18022"])[1].templates[0];
    const [a] = instantiateTemplate([], t, { id: "x", municipalityId: "prueba", now: "2026-12-14T00:00:00Z" });
    expect(a.setting).toBeNull();
    expect(a.templateRef).toEqual({ id: "recurso-sanitario:gruse:61584", origin: "recurso-sanitario", name: t.name });
    expect(a.identification.description).toBe(HEALTH_SYSTEM_RESOURCES[1].sheets[0].descripcion);
    expect(a.identification.code).toBe("Localiza Salud · ficha 61584");
  });
  it("código INE: el del expediente, los de la mancomunidad o el de la última descarga estadística", () => {
    const snaps = [{ ineCode: "18011", retrievedAt: "2026-11-01T00:00:00Z" }, { ineCode: "18022", retrievedAt: "2026-12-14T00:00:00Z" }];
    expect(agendaIneCodes({ ineCode: "18150" }, snaps)).toEqual(["18150"]);
    expect(agendaIneCodes({ memberMunicipalities: [{ ineCode: "18013" }, { ineCode: "18020" }] }, snaps)).toEqual(["18013", "18020"]);
    expect(agendaIneCodes({}, snaps)).toEqual(["18022"]);
    expect(agendaIneCodes({}, undefined)).toEqual([]);
  });
});
