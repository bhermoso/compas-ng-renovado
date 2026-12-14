import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STRATEGIC_ACTIONS, STRATEGIC_INSTRUMENTS } from "../src/domain/agenda/strategicActions";
import { literalChunks } from "./literalChunks";

const FILES: Record<string, string> = {
  "esa-2030": "esa-2030.txt", esca: "esca.txt", "pesma-a": "pesma-a.txt", "plan-mayores": "mayores.txt",
  "plan-infancia": "plan-infancia-andalucia.txt", soledades: "marco-soledades.txt",
  "plan-salud-mental": "plan-salud-mental-2025-2027.txt", "plan-suicidio": "plan-suicidio-2025-2027.txt",
};
// Solo letras y signos: sin espacios, viñetas ni cortes de palabra; en el Plan de mayores, los dígitos no codificados del PDF valen por cualquier dígito.
const squash = (s: string) => s.normalize("NFKC").replace(/\n\f?\[\d+\]\n/g, "\n").replace(/-\s*\n/g, "").replace(/[\s·•*◦-]+/g, "");
const sources = Object.fromEntries(Object.entries(FILES).map(([id, f]) => [id, squash(readFileSync(`docs/source-material/strategic-frameworks/texto/${f}`, "utf8"))]));

describe("Acciones-tipo de los instrumentos estratégicos, literales", () => {
  it("cada instrumento tiene acciones y cada acción pertenece a un instrumento", () => {
    for (const i of STRATEGIC_INSTRUMENTS) expect(STRATEGIC_ACTIONS.some(a => a.instrument === i.id), i.id).toBe(true);
    for (const a of STRATEGIC_ACTIONS) expect(FILES[a.instrument]).toBeDefined();
  });
  it("cada acción empieza y termina como en su fuente", () => {
    const fails: string[] = [];
    for (const a of STRATEGIC_ACTIONS) {
      const src = sources[a.instrument];
      const t = squash(a.text);
      const probe = (part: string) => a.instrument === "plan-mayores" ? src.includes(part.replace(/\d/g, "�")) || src.includes(part) : src.includes(part);
      if (!probe(t.slice(0, 40)) || !probe(t.slice(-30))) fails.push(`${a.instrument} ${a.code ?? ""} ${a.text.slice(0, 60)}`);
    }
    expect(fails).toEqual([]);
  });
  it("cada acción está entera en su fuente, partida como mucho por saltos de página (13/12/2026)", () => {
    const fails: string[] = [];
    for (const a of STRATEGIC_ACTIONS) {
      const t = squash(a.text);
      const ok = literalChunks(sources[a.instrument], t) ?? (a.instrument === "plan-mayores" ? literalChunks(sources[a.instrument], t.replace(/\d/g, "�")) : null);
      if (ok === null) fails.push(`${a.instrument} ${a.code ?? ""} ${a.text.slice(0, 60)}`);
    }
    expect(fails).toEqual([]);
  });
  it("ninguna acción arrastra el enlace «índice» del pie de página", () => {
    expect(STRATEGIC_ACTIONS.filter(a => /índice\s*$/.test(a.text)).map(a => a.text.slice(0, 50))).toEqual([]);
  });
});

import { strategicTemplateGroups, strategicTemplates } from "../src/application/agenda/strategicActionTemplates";
import { instantiateTemplate } from "../src/application/agenda/actuationTemplates";
describe("Acciones-tipo estratégicas en el repositorio", () => {
  it("se agrupan por instrumento, se buscan y se añaden a la agenda con su procedencia", () => {
    const all = strategicTemplates(true);
    expect(all).toHaveLength(STRATEGIC_ACTIONS.length);
    // Solo se ofrecen las acciones-tipo de la selección (13/12/2026).
    expect(strategicTemplates().length).toBeLessThan(80);
    expect(strategicTemplates().some(t => t.description?.startsWith("Generación de espacios y actividades"))).toBe(false);
    expect(new Set(all.map(t => t.id)).size).toBe(all.length);
    const found = strategicTemplateGroups({ query: "Ciudades ante las Adicciones", instrument: "pesma-a" });
    expect(found[0].templates.length).toBeGreaterThan(0);
    const t = all.find(x => x.id.startsWith("estrategico:esca:2.1.1"))!;
    expect(t.description).toContain("Planes Locales de Salud");
    const a = instantiateTemplate([], t, { id: "a1", municipalityId: "m", now: "2026-12-13T00:00:00Z" })[0];
    expect(a.templateRef?.origin).toBe("estrategico");
  });
});

describe("Ficha de una acción-tipo de otro instrumento", () => {
  it("recoge el instrumento como marco, y su línea y objetivo", () => {
    const t = strategicTemplates(true).find(x => x.id.startsWith("estrategico:esca:2.3.3"))!;
    const a = instantiateTemplate([], t, { id: "a1", municipalityId: "m", now: "2026-12-13T00:00:00Z" })[0];
    expect(a.strategic.framework).toBe("Estrategia de Salud Comunitaria de Andalucía 2026–2030");
    expect(a.strategic.line).toMatch(/^7\.2\. Línea estratégica 2/);
    expect(a.strategic.objective).toMatch(/^2\.3/);
    const p = strategicTemplates(true).find(x => x.description?.startsWith("Talleres grupales con menores en riesgo"))!;
    expect(instantiateTemplate([], p, { id: "a2", municipalityId: "m", now: "2026-12-13T00:00:00Z" })[0].strategic.line).toMatch(/^P\.01\.02/);
  });
});

describe("Selección de acciones-tipo revisada el 14/12/2026", () => {
  it("175 acciones-tipo: 125 de la EPVSA y 50 de los demás instrumentos; fuera las 20 retiradas", async () => {
    const { ACTION_TYPE_IDS } = await import("../src/domain/agenda/actionTypeSelection");
    const ids = [...ACTION_TYPE_IDS];
    expect(ids).toHaveLength(175);
    expect(ids.filter(i => i.startsWith("epvsa:"))).toHaveLength(125);
    for (const gone of ["epvsa:P06-07", "epvsa:P01-11", "estrategico:esa-2030:Acción 124:123", "estrategico:soledades:n:714", "estrategico:plan-infancia:2.4:931", "estrategico:plan-mayores:M1_7_2:1059"]) expect(ACTION_TYPE_IDS.has(gone)).toBe(false);
    for (const kept of ["epvsa:P01-10", "epvsa:P02-09", "epvsa:P06-27", "epvsa:P08-31"]) expect(ACTION_TYPE_IDS.has(kept)).toBe(true);
  });
});
