import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EPVSA_PROGRAMS, EPVSA_PROGRAM_MEASURES } from "../src/domain/agenda/epvsaProgramMeasures";
import { literalChunks } from "./literalChunks";
const squash = (s: string) => s.normalize("NFKC").replace(/-\s*\n/g, "").replace(/[\s·•*◦-]+/g, "");

const flat = (s: string) => s.replace(/(\w)-\n(\w)/g, "$1$2").replace(/\s+/g, " ");
const text = (code: string) => flat(readFileSync(`docs/source-material/strategic-frameworks/texto/epvsa-p${code.slice(1)}.txt`, "utf8"));

describe("Medidas de los programas de la EPVSA, literales", () => {
  it("están los quince programas, con su numeración completa y sin huecos", () => {
    expect(EPVSA_PROGRAMS.map(p => p.code)).toEqual(Array.from({ length: 15 }, (_, i) => `P${String(i + 1).padStart(2, "0")}`));
    for (const p of EPVSA_PROGRAMS) {
      const numbers = EPVSA_PROGRAM_MEASURES.filter(m => m.program === p.code).map(m => m.number);
      expect(numbers).toEqual(Array.from({ length: numbers.length }, (_, i) => i + 1));
      expect(numbers.length).toBeGreaterThan(0);
    }
  });
  it("cada medida empieza y acaba como en el texto de su programa", () => {
    for (const m of EPVSA_PROGRAM_MEASURES) {
      const source = text(m.program);
      expect(source, `${m.program}.${m.number} inicio`).toContain(`${m.number}. ${m.text.slice(0, 60)}`);
      expect(source, `${m.program}.${m.number} final`).toContain(m.text.slice(-50));
    }
  });
  it("cada medida está entera en su programa, partida como mucho por saltos de página (13/12/2026)", () => {
    const fails = EPVSA_PROGRAM_MEASURES.filter(m => literalChunks(squash(readFileSync(`docs/source-material/strategic-frameworks/texto/epvsa-p${m.program.slice(1)}.txt`, "utf8")), squash(m.text)) === null)
      .map(m => `${m.program}.${m.number}`);
    expect(fails).toEqual([]);
  });
});
