import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STRATEGIC_ACTIONS, STRATEGIC_INSTRUMENTS } from "../src/domain/agenda/strategicActions";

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
