import { describe, expect, it } from "vitest";
import { ACTION_TYPE_IDS } from "../src/domain/agenda/actionTypeSelection";
import { ACTION_TYPE_SETTINGS } from "../src/domain/agenda/actionTypeSettings";
import { epvsaTemplates, instantiateTemplate } from "../src/application/agenda/actuationTemplates";
import { strategicTemplates } from "../src/application/agenda/strategicActionTemplates";

describe("Entorno de las acciones-tipo, consolidado en Prueba (15/12/2026)", () => {
  it("cada acción-tipo del catálogo tiene su entorno", () => {
    expect([...ACTION_TYPE_IDS].filter(id => !ACTION_TYPE_SETTINGS[id])).toEqual([]);
    expect(Object.keys(ACTION_TYPE_SETTINGS).filter(id => !ACTION_TYPE_IDS.has(id))).toEqual([]);
  });
  it("en la EPVSA el entorno sigue al programa", () => {
    const t = epvsaTemplates();
    expect(t.filter(x => /^epvsa:P0[345]-/.test(x.id)).every(x => x.suggestedSetting === "sanitario")).toBe(true);
    expect(t.filter(x => /^epvsa:P0[67]-/.test(x.id)).every(x => x.suggestedSetting === "educativo")).toBe(true);
    expect(t.filter(x => /^epvsa:P1[23]-/.test(x.id)).every(x => x.suggestedSetting === "laboral")).toBe(true);
    expect(strategicTemplates().every(x => !!x.suggestedSetting)).toBe(true);
  });
  it("la acción entra en el entorno que elige la persona, o sin asignar", () => {
    const t = epvsaTemplates().find(x => x.suggestedSetting === "sanitario")!;
    expect(instantiateTemplate([], t, { id: "a", municipalityId: "m", now: "2026-12-15", setting: t.suggestedSetting })[0].setting).toBe("sanitario");
    expect(instantiateTemplate([], t, { id: "b", municipalityId: "m", now: "2026-12-15" })[0].setting).toBeNull();
  });
});
