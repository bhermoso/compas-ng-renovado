import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { chosenProposals,
  choiceHistoryOf, choicesByTarget, discardedPresentation, discardedProposals, isProfileChoiceHistory, isProfileChoices, omitProposalParagraphs, omitProposals, withoutOmitted, pendingProposals, profileProposals, recordProfileChoices,
} from "../src/application/health-profile/profileChoices";
import { appendExternalProfile, EMPTY_PROFILE_LIBRARY, isExternalProfileLibrary, prepareImportedProfileRevision } from "../src/application/health-profile/externalProfiles";
import { DISCARDED_LABEL, externalProfileDocument } from "../src/application/health-profile/externalProfileDocument";
import { parseProfileStructure } from "../src/application/health-profile/profileStructure";
import type { ExternalHealthProfile } from "../src/domain/health-profile/ExternalHealthProfile";
import { ExternalProfileDashboard } from "../src/ui/components/ExternalProfileDashboard";
import { ProfileChoiceMenu } from "../src/ui/components/ProfileChoiceMenu";
import { ProfileResultsDashboard } from "../src/ui/components/ProfileResultsDashboard";
import { ProfileReader } from "../src/ui/components/ProfileReader";
import { selectExternalProfile } from "../src/application/health-profile/selectExternalProfile";
import type { MunicipalityWorkspace } from "../src/domain/workspace";
import { externalProfileFixture } from "./helpers/externalProfileFixture";

const TEXT = [
  "5. Conclusiones",
  "Una lectura de conjunto",
  "El municipio envejece y la renta es baja.",
  "C1. La población envejece más deprisa que la provincia.",
  "El índice de envejecimiento supera al provincial.",
  "C2. La renta media es inferior a la provincial.",
  "La renta por persona queda por debajo.",
  "6. Recomendaciones",
  "R1. Conocer la soledad no deseada",
  "Conocer. Estimar la soledad no deseada con el Gestor de Encuestas.",
  "Fundamento: C1.",
  "R2. Abordar la brecha de renta",
  "Abordar. Coordinar con servicios sociales.",
  "Fundamento: C2.",
].join("\n\n");

const profile = (over: Partial<ExternalHealthProfile> = {}): ExternalHealthProfile => ({
  ...externalProfileFixture(),
  text: TEXT,
  findings: ["C1. La población envejece más deprisa que la provincia.", "C2. La renta media es inferior a la provincial."],
  areas: [{ id: "R1", title: "R1. Conocer la soledad no deseada", rationale: "Conocer · Deriva de C1" }, { id: "R2", title: "R2. Abordar la brecha de renta", rationale: "Abordar · Deriva de C2" }],
  ...over,
});
const AT = "2026-11-24T10:00:00.000Z";

describe("Menú de elección del Perfil cargado (Art. 16 ter; custodia §7)", () => {
  it("presenta las conclusiones y recomendaciones de la revisión y todas se aceptan (v3.5.0)", () => {
    const p = profile();
    expect(parseProfileStructure(p.text).conclusions.map(c => c.id)).toEqual(["C1", "C2"]);
    expect(profileProposals(p).map(x => `${x.kind}:${x.id}`)).toEqual(["conclusion:C1", "conclusion:C2", "recommendation:R1", "recommendation:R2"]);
    expect(pendingProposals(p)).toEqual([]); // v3.5.0: se aceptan sin menú
  });

  it("registra cada decisión con autoría y fecha; el motivo solo acompaña al descarte", () => {
    const p = recordProfileChoices(profile(), [
      { target: "C1", decision: "chosen", reason: "no debe guardarse" },
      { target: "R2", decision: "discarded", reason: "  Fuera del ciclo  " },
    ], "Técnico de salud", AT);
    const m = choicesByTarget(p);
    expect(m.get("C1")).toEqual({ target: "C1", decision: "chosen", by: "Técnico de salud", at: AT });
    expect(m.get("R2")).toEqual({ target: "R2", decision: "discarded", by: "Técnico de salud", at: AT, reason: "Fuera del ciclo" });
    expect([...chosenProposals(p)]).toEqual(["C1", "C2", "R1"]);
    expect([...discardedProposals(p)]).toEqual(["R2"]);
    expect(p.text).toBe(TEXT);
  });

  it("una decisión nueva sustituye a la anterior sobre la misma propuesta", () => {
    const once = recordProfileChoices(profile(), [{ target: "C2", decision: "discarded" }], "A", AT);
    const twice = recordProfileChoices(once, [{ target: "C2", decision: "chosen" }], "B", "2026-11-25T10:00:00.000Z");
    expect(twice.choices).toHaveLength(1);
    expect(choicesByTarget(twice).get("C2")?.by).toBe("B");
  });

  it("no admite propuestas inexistentes, revisiones validadas o archivadas ni decisiones anónimas", () => {
    expect(() => recordProfileChoices(profile(), [{ target: "C9", decision: "chosen" }], "A", AT)).toThrow(/C9/);
    expect(() => recordProfileChoices(profile({ status: "validated", validatedBy: "A", validatedAt: AT }), [{ target: "C1", decision: "chosen" }], "A", AT)).toThrow(/validada/);
    expect(() => recordProfileChoices(profile({ archivedAt: AT }), [{ target: "C1", decision: "chosen" }], "A", AT)).toThrow(/archivada/);
    expect(() => recordProfileChoices(profile(), [{ target: "C1", decision: "chosen" }], "  ", AT)).toThrow(/Identifícate/);
  });

  it("ignora elecciones de propuestas que ya no figuran en el texto", () => {
    const p = profile({ choices: [{ target: "C7", decision: "chosen", by: "A", at: AT }] });
    expect(choicesByTarget(p).size).toBe(0);
    expect(chosenProposals(p).size).toBe(4);
  });

  it("si el texto no las estructura, toma las conclusiones y recomendaciones identificadas del paquete", () => {
    const p = profile({ text: "Texto sin apartados." });
    expect(profileProposals(p).map(x => x.id)).toEqual(["C1", "C2", "R1", "R2"]);
    expect(profileProposals(externalProfileFixture())).toEqual([]);
  });

  it("la biblioteca solo acepta elecciones bien formadas y no repetidas", () => {
    const ok = recordProfileChoices(profile(), [{ target: "C1", decision: "chosen" }], "A", AT);
    const lib = appendExternalProfile(EMPTY_PROFILE_LIBRARY, ok, [], ok.municipalityId);
    expect(isExternalProfileLibrary(lib, ok.municipalityId)).toBe(true);
    expect(isProfileChoices([{ target: "C1", decision: "maybe", by: "A", at: AT }])).toBe(false);
    expect(isProfileChoices([{ target: "C1", decision: "chosen", by: "A", at: AT }, { target: "C1", decision: "discarded", by: "A", at: AT }])).toBe(false);
    const bad = { ...lib, profiles: [{ ...ok, choices: [{ target: "X1", decision: "chosen", by: "A", at: AT }] }] };
    expect(isExternalProfileLibrary(bad, ok.municipalityId)).toBe(false);
  });

  it("una revisión cargada no trae elecciones, aunque el archivo las incluya", () => {
    const withChoices = profile({ choices: [{ target: "C1", decision: "chosen", by: "A", at: AT }] });
    expect(prepareImportedProfileRevision(withChoices).choices).toBeUndefined();
    expect(prepareImportedProfileRevision(withChoices, { id: "anterior" }).choices).toBeUndefined();
  });

  it("lo descartado se rotula en la pantalla y en Word, sin suprimir texto", () => {
    const p = recordProfileChoices(profile(), [{ target: "C2", decision: "discarded" }, { target: "R1", decision: "discarded" }], "A", AT);
    const html = renderToStaticMarkup(createElement(ProfileResultsDashboard, { profile: p, municipalityName: "Municipio de pruebas", structure: parseProfileStructure(p.text), discarded: discardedProposals(p) }));
    expect(html.match(/Descartada por el equipo técnico/g)).toHaveLength(2);
    expect(html).toContain("La renta media es inferior a la provincial.");
    const doc = externalProfileDocument(p, "Municipio de pruebas");
    const paragraphs = doc.sections.flatMap(s => s.paragraphs);
    expect(paragraphs).toContain(`${DISCARDED_LABEL} C2. La renta media es inferior a la provincial.`);
    // Misma disposición que las conclusiones: encabezado con el identificador y, debajo, el texto.
    expect(paragraphs).toContain(`${DISCARDED_LABEL} R1. Conocer la soledad no deseada`);
    expect(paragraphs).toContain("Conocer. Estimar la soledad no deseada con el Gestor de Encuestas.");
    expect(paragraphs).toContain("C1. La población envejece más deprisa que la provincia.");
  });

  it("el menú muestra el recuento, las decisiones guardadas y se cierra en una revisión validada", () => {
    const p = recordProfileChoices(profile(), [{ target: "C1", decision: "chosen" }, { target: "R2", decision: "discarded", reason: "Fuera del ciclo" }], "Técnico", AT);
    const html = renderToStaticMarkup(createElement(ProfileChoiceMenu, { profile: p, authorName: "Técnico", busy: false, onSave: () => {} }));
    expect(html).toContain("2 de 4 resueltas");
    expect(html).toContain("Elegida por Técnico");
    expect(html).toContain("Descartada por Técnico");
    expect(html).toContain("Fuera del ciclo");
    expect(html).toContain("Guardar la elección en Firebase");
    const closed = renderToStaticMarkup(createElement(ProfileChoiceMenu, { profile: { ...p, status: "validated", validatedBy: "Técnico", validatedAt: AT }, authorName: "Técnico", busy: false, onSave: () => {} }));
    expect(closed).toContain("elección cerrada");
    expect(closed).not.toContain("Guardar la elección en Firebase");
    const empty = renderToStaticMarkup(createElement(ProfileChoiceMenu, { profile: externalProfileFixture(), authorName: "Técnico", busy: false, onSave: () => {} }));
    expect(empty).toContain("No hay nada que elegir");
  });

  it("lo descartado antes de v3.5.0 sigue fuera; lo demás se acepta", () => {
    const p = recordProfileChoices(profile(), [{ target: "R1", decision: "chosen" }, { target: "R2", decision: "discarded" }, { target: "C1", decision: "chosen" }], "A", AT);
    const ws = { municipality: { identity: { id: p.municipalityId } }, createdAt: AT, externalProfileLibrary: { profiles: [p], attachments: [], activeId: p.id } } as unknown as MunicipalityWorkspace;
    const psl = selectExternalProfile(ws);
    expect(psl.priorizacion.candidaturasTecnicas.map(c => c.id)).toEqual(["R1"]);
    expect(psl.qualitativeFindingCount).toBe(2);
    expect(psl.conclusiones.content).toContain("C1.");
    expect(psl.conclusiones.content).toContain("C2.");
  });

  it("la pestaña del Perfil ya no ofrece el espacio de elección (v3.5.0)", () => {
    const p = profile();
    const html = renderToStaticMarkup(createElement(ExternalProfileDashboard, { municipalityId: p.municipalityId, municipalityName: "Municipio de pruebas", library: { profiles: [p], attachments: [], activeId: p.id }, authorName: "Pruebas", onSave: async () => {} }));
    expect(html).not.toContain("Elección del equipo técnico");
    expect(html).not.toContain("Conclusiones y recomendaciones pendientes de guardar");
  });
});

describe("Elección reversible (Art. 16 ter.4 bis; custodia §7, v3.2.0)", () => {
  const LATER = "2026-11-25T10:00:00.000Z";

  it("en borrador, una decisión se cambia o se deja sin resolver, y todo queda en el historial", () => {
    let p = recordProfileChoices(profile(), [{ target: "R2", decision: "discarded", reason: "Fuera del ciclo" }], "A", AT);
    p = recordProfileChoices(p, [{ target: "R2", decision: "chosen" }], "B", LATER);
    expect(choicesByTarget(p).get("R2")?.decision).toBe("chosen");
    p = recordProfileChoices(p, [{ target: "R2", decision: "pending" }], "B", LATER);
    expect(chosenProposals(p).has("R2")).toBe(true);
    expect(choiceHistoryOf(p, "R2").map(e => `${e.decision}:${e.by}`)).toEqual(["discarded:A", "chosen:B", "undone:B"]);
    expect(choiceHistoryOf(p, "R2")[0].reason).toBe("Fuera del ciclo");
    expect(isProfileChoiceHistory(p.choiceHistory)).toBe(true);
    expect(isProfileChoiceHistory([{ target: "R2", decision: "borrada", by: "A", at: AT }])).toBe(false);
  });

  it("dejar sin resolver lo que no tenía decisión no añade nada al historial", () => {
    const p = recordProfileChoices(profile(), [{ target: "C1", decision: "pending" }], "A", AT);
    expect(p.choiceHistory).toEqual([]);
  });

  it("en borrador se rotula lo descartado; validada la revisión, la versión institucional lo omite", () => {
    const draft = recordProfileChoices(profile(), [{ target: "C2", decision: "discarded" }, { target: "R2", decision: "discarded" }, { target: "C1", decision: "chosen" }, { target: "R1", decision: "chosen" }], "A", AT);
    expect([...discardedPresentation(draft).labelled]).toEqual(["C2", "R2"]);
    const validated: ExternalHealthProfile = { ...draft, status: "validated", validatedBy: "A", validatedAt: AT };
    const { labelled, omitted } = discardedPresentation(validated);
    expect(labelled.size).toBe(0);
    expect([...omitted]).toEqual(["C2", "R2"]);
    const paragraphs = externalProfileDocument(validated, "Municipio de pruebas").sections.flatMap(s => s.paragraphs);
    expect(paragraphs.some(x => x.includes("La renta media es inferior"))).toBe(false);
    expect(paragraphs.some(x => x.includes("La renta por persona queda por debajo"))).toBe(false);
    expect(paragraphs.some(x => x.includes("Abordar la brecha de renta"))).toBe(false);
    expect(paragraphs).toContain("C1. La población envejece más deprisa que la provincia.");
    expect(paragraphs.some(x => x.includes(DISCARDED_LABEL))).toBe(false);
    // El texto guardado conserva todas las propuestas.
    expect(validated.text).toContain("C2. La renta media es inferior a la provincial.");
    const structure = parseProfileStructure(validated.text);
    const reader = renderToStaticMarkup(createElement(ProfileReader, { structure, title: "Perfil", omitted }));
    expect(reader).not.toContain("La renta media es inferior");
    expect(reader).toContain("La población envejece más deprisa");
    const dashboard = renderToStaticMarkup(createElement(ProfileResultsDashboard, { profile: validated, municipalityName: "Municipio de pruebas", structure, omitted }));
    expect(dashboard).not.toContain("La renta media es inferior");
    expect(dashboard).not.toContain("Abordar la brecha de renta");
  });

  it("las remisiones pierden las propuestas omitidas y los párrafos se omiten por bloques", () => {
    const omitted = new Set(["R2", "R3"]);
    expect(withoutOmitted("R1, R2 y R3", omitted)).toBe("R1");
    expect(withoutOmitted("R1, R4 y R2", omitted)).toBe("R1 y R4");
    expect(withoutOmitted("R2", omitted)).toBeUndefined();
    expect(withoutOmitted("R1 y R4", omitted)).toBe("R1 y R4");
    expect(omitProposalParagraphs(["Intro", "R1. Uno", "texto 1", "R2. Dos", "texto 2", "R4. Cuatro"], omitted)).toEqual(["Intro", "R1. Uno", "texto 1", "R4. Cuatro"]);
    expect(omitProposalParagraphs(["R3. Tres", "texto 3", "7. Frontera de decisión", "Lo que decide el Grupo Motor."], omitted)).toEqual(["7. Frontera de decisión", "Lo que decide el Grupo Motor."]);
    const s = omitProposals(parseProfileStructure(TEXT), new Set(["C2"]));
    expect(s.conclusions.map(c => c.id)).toEqual(["C1"]);
  });

  it("una revisión nueva presenta de nuevo lo descartado, sin elegir, con la decisión anterior a la vista", () => {
    const before: ExternalHealthProfile = { ...recordProfileChoices(profile(), [{ target: "R2", decision: "discarded", reason: "Fuera del ciclo" }, { target: "C1", decision: "chosen" }, { target: "C2", decision: "chosen" }, { target: "R1", decision: "chosen" }], "A", AT), status: "validated", validatedBy: "A", validatedAt: AT };
    const next = prepareImportedProfileRevision({ ...before, id: "rev-2", status: "review" }, before);
    expect(next.choices).toBeUndefined();
    expect(next.choiceHistory).toBeUndefined();
    expect([...chosenProposals(next)]).toEqual(["C1", "C2", "R1", "R2"]);
    const html = renderToStaticMarkup(createElement(ProfileChoiceMenu, { profile: next, previous: before, authorName: "B", busy: false, onSave: () => {} }));
    expect(html).toContain("En la revisión anterior: descartada por A");
    expect(html).toContain("Fuera del ciclo");
    expect(html).toContain("Sin resolver");
    const chosenAgain = recordProfileChoices(next, [{ target: "R2", decision: "chosen" }], "B", LATER);
    expect(choicesByTarget(chosenAgain).get("R2")?.decision).toBe("chosen");
  });

  it("el menú muestra el historial de una propuesta cuando hay más de una decisión", () => {
    let p = recordProfileChoices(profile(), [{ target: "R2", decision: "discarded" }], "A", AT);
    p = recordProfileChoices(p, [{ target: "R2", decision: "chosen" }], "B", LATER);
    const html = renderToStaticMarkup(createElement(ProfileChoiceMenu, { profile: p, authorName: "B", busy: false, onSave: () => {} }));
    expect(html).toContain("Historial de esta propuesta (2)");
    const lib = appendExternalProfile(EMPTY_PROFILE_LIBRARY, p, [], p.municipalityId);
    expect(isExternalProfileLibrary(lib, p.municipalityId)).toBe(true);
    expect(isExternalProfileLibrary({ ...lib, profiles: [{ ...p, choiceHistory: [{ target: "R2", decision: "borrada", by: "A", at: AT }] }] } as never, p.municipalityId)).toBe(false);
  });
});

describe("Preselección de COMPÁS (decisión del responsable, 11/12/2026)", () => {
  it("propone elegidas, o lo decidido en la revisión anterior, sin registrar nada", async () => {
    const { preselectProfileChoices } = await import("../src/application/health-profile/profileChoices");
    const previous = profile({ choices: [{ target: "R2", decision: "discarded", by: "Equipo", at: AT, reason: "Fuera de alcance" }] });
    const p = profile({ choices: [{ target: "C1", decision: "chosen", by: "Equipo", at: AT }] });
    const pre = preselectProfileChoices(p, previous);
    expect([...pre.keys()]).toEqual(["C2", "R1", "R2"]);
    expect(pre.get("C2")?.decision).toBe("chosen");
    expect(pre.get("R2")).toEqual({ decision: "discarded", basis: "como en la revisión anterior (descartada)" });
    expect(pendingProposals(p)).toEqual([]);
  });
  it("el menú llega marcado, se puede quitar y no se ofrece en una revisión validada", () => {
    const html = renderToStaticMarkup(createElement(ProfileChoiceMenu, { profile: profile(), authorName: "Blas", busy: false, onSave: () => {} }));
    expect(html).toContain("Preselección de COMPÁS");
    expect(html).toContain("4 decisiones sin guardar");
    expect(html).toContain("Quitar la preselección");
    const validated = renderToStaticMarkup(createElement(ProfileChoiceMenu, { profile: profile({ status: "validated", validatedBy: "B", validatedAt: AT }), authorName: "Blas", busy: false, onSave: () => {} }));
    expect(validated).not.toContain("Preselección de COMPÁS");
  });
});

describe("Aceptar preselección COMPÁS", () => {
  it("el menú ofrece aceptar la preselección tal cual, salvo en una revisión validada", () => {
    const html = renderToStaticMarkup(createElement(ProfileChoiceMenu, { profile: profile(), authorName: "Blas", busy: false, onSave: () => {} }));
    expect(html).toContain("Aceptar preselección COMPÁS");
    const validated = renderToStaticMarkup(createElement(ProfileChoiceMenu, { profile: profile({ status: "validated", validatedBy: "B", validatedAt: AT }), authorName: "Blas", busy: false, onSave: () => {} }));
    expect(validated).not.toContain("Aceptar preselección COMPÁS");
  });
});

describe("Marcas del Actualizador en el menú de elección (13/12/2026)", () => {
  it("muestra junto a la propuesta por qué está marcada para revisar", () => {
    const p = profile();
    const target = profileProposals(p).find(x => x.kind === "recommendation")!.id;
    const html = renderToStaticMarkup(createElement(ProfileChoiceMenu, { profile: { ...p, reviewFlags: [{ target, reason: "conserva la redacción anterior" }] }, authorName: "Blas", busy: false, onSave: () => {} }));
    expect(html).toContain("Marcada para revisar por el Actualizador: conserva la redacción anterior");
  });
});
