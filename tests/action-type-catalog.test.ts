import { describe, expect, it } from "vitest";
import { catalogByEnvironment } from "../src/application/agenda/actionTypeCatalog";
import { ACTION_TYPE_IDS } from "../src/domain/agenda/actionTypeSelection";
import { ACTION_TYPE_AREAS, ACTION_TYPE_AREA_LIST } from "../src/domain/agenda/actionTypeAreas";
import { THEMATIC_TOPICS } from "../src/domain/thematic-prioritisation/ThematicTopic";

describe("Catálogo de acciones-tipo por entorno y área (15/12/2026)", () => {
  it("cada acción-tipo tiene un área de la lista, que empieza por las categorías de la priorización de Zagra", () => {
    const ids = new Set(ACTION_TYPE_AREA_LIST.map(a => a.id));
    expect([...ACTION_TYPE_IDS].filter(id => !ids.has(ACTION_TYPE_AREAS[id]))).toEqual([]);
    expect(ACTION_TYPE_AREA_LIST.slice(0, THEMATIC_TOPICS.length).map(a => a.id)).toEqual(THEMATIC_TOPICS.map(t => t.id));
  });
  it("reparte las 175 acciones-tipo en los cuatro entornos sin perder ninguna", () => {
    const envs = catalogByEnvironment();
    expect(envs.map(e => e.setting)).toEqual(["sanitario", "comunitario", "educativo", "laboral"]);
    expect(envs.reduce((n, e) => n + e.count, 0)).toBe(ACTION_TYPE_IDS.size);
    for (const e of envs) expect(e.areas.reduce((n, a) => n + a.templates.length, 0)).toBe(e.count);
  });
  it("la búsqueda filtra dentro de los entornos", () => {
    const envs = catalogByEnvironment([], "lactancia");
    expect(envs.every(e => e.areas.every(a => a.id === "alimentacion"))).toBe(true);
    expect(envs.reduce((n, e) => n + e.count, 0)).toBeGreaterThan(0);
  });
});
