import { describe, expect, it } from "vitest";
import { zagraMeetingSlides, ZAGRA_PROPOSAL_BLOCKS } from "../src/application/process/zagraMeetingPresentation";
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
  const selection = initialZagraSelection(); selection.delete("Soledades · OE2.2");
  const markdown = formatZagraSelection(selection);
  expect(markdown.match(/^## Línea /gm)).toHaveLength(2);
  expect(markdown.match(/^### Objetivo general /gm)).toHaveLength(4);
  expect(markdown.match(/^#### Objetivo específico /gm)).toHaveLength(8);
  expect(markdown.match(/^- \*\*Indicador oficial:\*\*/gm)).toHaveLength(8);
  expect(markdown.match(/^- Documento de procedencia del indicador:/gm)).toHaveLength(8);
  expect(markdown.match(/^- Fuente de medición y comparación:/gm)).toHaveLength(8);
  expect(markdown.match(/^- Selección: No marcado$/gm)).toHaveLength(1);
});

it("distingue el guion único de la reunión del archivo documental y enlaza al Plan", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { ProcessPanel } = await import("../src/ui/components/ProcessPanel");
  const slides = [{type: "cover" as const, municipality: "Zagra", profileTitle: "Perfil 0.11.0", validatedAt: "2026-12-16"}];
  const markup = renderToStaticMarkup(createElement(ProcessPanel, { municipalityName: "Zagra", milestones: [], slides, authorName: "", onGoToCycle: () => undefined, section: "presentacion" }));
  expect(markup).toContain("Presentación del Grupo Motor · 17 de diciembre · 10 diapositivas");
  expect(markup).toContain("Abrir la propuesta del Plan de Acción");
  expect(markup).toContain("Archivo documental del proceso (no es el guion de la reunión)");
  expect(markup).not.toContain("Consultar todos los bloques y objetivos del catálogo vigente");
  expect(markup).not.toContain("Consultar y seleccionar la propuesta en árbol");
  const journey = zagraMeetingSlides(slides)[1];
  expect(journey.type).toBe("journey");
  if (journey.type === "journey") expect(journey.items.map(i => i.label)).toEqual(["Informe de salud", "28 de octubre", "Perfil de Salud", "17 de diciembre"]);
});

// Cambios de la revisión: resultado directo y actuaciones locales, sin comprometer prestaciones.
it("selecciona las parejas oficiales de resultado o cobertura revisadas, no los proxies retirados", () => {
  const pairs = ZAGRA_PROPOSAL_BLOCKS.flatMap(b => b.objectives);
  const mappings = [
    ["mayores:OE5.1", "mayores:I12"], ["mayores:P5.2.O1", "mayores:P5.2.I-voluntariado"],
    ["mayores:OE1.1", "mayores:I1"], ["mayores:OE1.2", "epvsa-indicadores:I1.1.5"],
    ["marco-soledades:2.2", "marco-soledades:I-reuniones-amigos"], ["epvsa:OE1.3", "epvsa-indicadores:I1.3.3"],
    ["epvsa-p04:O4", "esca:I2.1.2.1"], ["epvsa:OE1.7", "esca:I2.2.A"],
  ];
  expect(pairs.map(p => [p.title, p.indicator?.title])).toEqual(mappings.map(([o,i]) => [STRATEGIC_REPERTOIRE.find(e => e.id === o)?.text, STRATEGIC_REPERTOIRE.find(e => e.id === i)?.text]));
  expect(pairs.every(p => !/prestación.*dependencia/i.test(p.title))).toBe(true);
  expect(mappings.every(([o]) => STRATEGIC_REPERTOIRE.find(e => e.id === o)?.kind !== "linea-accion")).toBe(true);
  expect(pairs[3].indicator?.comparison).toContain("25,8 %");
  expect(pairs[3].indicator?.comparison).toContain("Predimed_R3");
  expect(pairs[6].indicator?.comparison).toContain("UGC con mapa actualizado");
  expect(pairs[6].indicator?.caution).toContain("ESCA, LA 2.1.2");
  expect(pairs[7].indicator?.caution).toContain("social/comunitaria");
  expect(pairs[7].indicator?.caution).toContain("no toda la recomendación social");
  expect(ZAGRA_PROPOSAL_BLOCKS[3].title).toBe("Identificación, mapeo y recomendación de activos");
  expect(pairs[4].indicator?.comparison).toContain("8,0 %");
  expect(pairs[4].indicator?.comparison).toContain("PMV10.3");
  expect(pairs.every(p => p.localScope?.startsWith("Zagra ·"))).toBe(true);
  expect(pairs[5].indicator?.comparison).toContain("P33A");
  expect(pairs[5].indicator?.comparison).toContain("68,6 %");
  expect(pairs.every(p => !/infancia|adolescencia|profesorado|escolar/i.test(p.title))).toBe(true);
  expect(ZAGRA_PROPOSAL_BLOCKS[2].basis).toContain("descanso (65,8 %)");
});
