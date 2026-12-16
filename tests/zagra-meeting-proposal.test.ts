import { describe, expect, it } from "vitest";
import { zagraMeetingSlides, ZAGRA_PROPOSAL_BLOCKS, zagraCatalogSlides } from "../src/application/process/zagraMeetingPresentation";
import { STRATEGIC_REPERTOIRE } from "../src/domain/strategy/StrategicRepertoire";

describe("Propuesta del Grupo Motor de Zagra", () => {
  it("ofrece una síntesis de diez diapositivas con dos OG por línea y dos OE por OG", () => {
    const slides = zagraMeetingSlides([{ type: "cover", municipality: "Zagra", profileTitle: "Perfil 0.11.0" }]);
    expect(slides).toHaveLength(10);
    expect(slides.at(-1)?.type).toBe("proposal-review");
    expect(ZAGRA_PROPOSAL_BLOCKS.map(b => b.objectives.length)).toEqual([2, 2, 2, 2]);
    const lines = ZAGRA_PROPOSAL_BLOCKS.map(b => b.line);
    expect(new Set(lines).size).toBe(2);
    expect(lines.filter(l => l === lines[0])).toHaveLength(2);
    expect(zagraMeetingSlides([{ type: "cover", municipality: "Loja" }])).toEqual([]);
    expect(zagraCatalogSlides()).toHaveLength(11);
  });
  it("premarca ocho parejas distintas y reproduce sus fuentes del repertorio", () => {
    const pairs = ZAGRA_PROPOSAL_BLOCKS.flatMap(b => b.objectives);
    const literalTexts = STRATEGIC_REPERTOIRE.map(e => e.text);
    expect(pairs.every(p => p.recommended && p.source && p.indicator?.source)).toBe(true);
    expect(new Set(pairs.map(p => p.code)).size).toBe(8);
    expect(new Set(pairs.map(p => p.indicator?.title)).size).toBe(8);
    expect(pairs.every(p => literalTexts.includes(p.title) && literalTexts.includes(p.indicator!.title))).toBe(true);
    expect(ZAGRA_PROPOSAL_BLOCKS.every(b => literalTexts.includes(b.generalObjective!))).toBe(true);
    expect(pairs.every(p => p.indicator?.comparison && p.indicator.caution)).toBe(true);
  });
});

it("exporta una jerarquía inequívoca de líneas, objetivos generales, específicos e indicadores", async () => {
  const { formatZagraSelection, initialZagraSelection } = await import("../src/application/process/zagraMeetingPresentation");
  const selection = initialZagraSelection(); selection.delete("BEM-OE2.1");
  const markdown = formatZagraSelection(selection);
  expect(markdown.match(/^## Línea /gm)).toHaveLength(2);
  expect(markdown.match(/^### Objetivo general /gm)).toHaveLength(4);
  expect(markdown.match(/^#### Objetivo específico /gm)).toHaveLength(8);
  expect(markdown.match(/^- \*\*Indicador oficial:\*\*/gm)).toHaveLength(8);
  expect(markdown.match(/^- Documento de procedencia del indicador:/gm)).toHaveLength(8);
  expect(markdown.match(/^- Fuente de medición y comparación:/gm)).toHaveLength(8);
  expect(markdown.match(/^- Selección: No marcado$/gm)).toHaveLength(1);
});
