import { describe, expect, it } from "vitest";
import { ACTION_PLAN_CATALOG, LITERAL_AGING_MODULE } from "../src/domain/action-plan-catalog";
import { buildDefinitiveActionPlanProjection } from "../src/domain/action-plan-catalog/DefinitiveActionPlanProjection";
import { prepareMunicipalActionPlanDraft } from "../src/domain/action-plan-catalog/MunicipalActionPlanModule";
import { buildPlanDocument } from "../src/domain/action-plan-catalog/PlanDocument";
import { repertoireEntry } from "../src/domain/strategy/StrategicRepertoire";
import { createMunicipalChoiceConsultation, municipalChoiceAsksLines, municipalChoiceDictionary, municipalChoiceIsCurrent, municipalChoiceOffer, readMunicipalChoice } from "../src/application/action-plan/municipalChoice";

function expectLiteral(title: string, reference?: string) {
  expect(reference).toBeTruthy();
  expect(repertoireEntry(reference!)?.text).toBe(title);
}

describe("Literalidad y consultas en las cinco líneas", () => {
  it("cada elemento elegible reproduce una entrada identificada del repertorio", () => {
    for (const module of ACTION_PLAN_CATALOG) {
      expectLiteral(module.strategicObjective, module.strategicObjectiveProvenance?.repertoire);
      for (const general of module.generalObjectives) {
        expectLiteral(general.title, general.provenance?.repertoire);
        for (const specific of general.specificObjectives) {
          expectLiteral(specific.title, specific.provenance?.repertoire);
          expectLiteral(specific.indicator.title, specific.indicator.provenance?.repertoire);
        }
      }
    }
  });

  it("el borrador histórico se archiva y las adaptaciones no pasan al nuevo Plan", () => {
    const module = LITERAL_AGING_MODULE;
    const goal = module.generalObjectives[0].specificObjectives[0];
    const draft = { municipalityId: "zagra", moduleId: module.id, version: "3.1", updatedAt: "2026-10-25",
      decisions: { "ENV-OE5.1": { status: "modified" as const, sourceText: "Texto anterior", text: "Adaptación local de prueba" } } };
    const migrated = prepareMunicipalActionPlanDraft("zagra", module, draft)!;
    expect(migrated.migration?.draft).toEqual(draft);
    expect(migrated.decisions).toEqual({});
    migrated.decisions[goal.code] = { status: "included", sourceText: goal.title };
    const document = buildPlanDocument("zagra", buildDefinitiveActionPlanProjection("zagra", [module], [migrated]), "2026-12-08");
    expect(document.paragraphs.some(p => p.text.endsWith(goal.title))).toBe(true);
    expect(document.paragraphs.some(p => p.text.includes(goal.provenance!.source))).toBe(true);
    migrated.decisions[goal.code] = { status: "modified", sourceText: goal.title, text: "Texto que se debe revisar" };
    expect(buildDefinitiveActionPlanProjection("zagra", [module], [migrated])[0].rows).toEqual([]);
  });

  it("en elección popular solo genera campos de objetivos si hay opciones", () => {
    const offer = municipalChoiceOffer(ACTION_PLAN_CATALOG.slice(0, 2), [], undefined,
      { id: "aprobacion", profileId: "perfil", profileTitle: "Perfil", sessionDate: "2026-12-08", recordedAt: "2026-12-08T10:00:00Z", recordedBy: "Equipo" });
    offer.lines[0].generals = [];
    const saved = createMunicipalChoiceConsultation("loja", offer);
    const dictionary = municipalChoiceDictionary(saved);
    expect(dictionary).not.toContain(`${saved.id}_og1`);
    expect(dictionary).toContain(`${saved.id}_og2`);
    expect(() => createMunicipalChoiceConsultation("loja", { ...offer, lines: offer.lines.slice(0, 1) }))
      .toThrow(/Marca al menos un objetivo/);
  });

  it("con preselección ofrece solo objetivos y deriva los votos de línea. La consulta anterior conserva su formato", () => {
    const offer = municipalChoiceOffer(ACTION_PLAN_CATALOG, ACTION_PLAN_CATALOG.slice(0, 2), "decisión");
    expect(municipalChoiceAsksLines(offer)).toBe(false);
    const saved = createMunicipalChoiceConsultation("loja", offer);
    const old = { ...saved, format: undefined };
    expect(municipalChoiceAsksLines(old)).toBe(true);
    expect(municipalChoiceIsCurrent(old, "loja", offer)).toBe(false);
    const csv = municipalChoiceDictionary(saved);
    expect(csv).toContain(offer.lines[0].strategicObjective);
    expect(csv).toContain(offer.lines[0].generals[0].label);
    expect(csv).not.toContain(`${saved.id}_lin`);
    expect(municipalChoiceDictionary(old)).toContain(`${old.id}_lin`);
    const columns = ["record_id", ...saved.lines.flatMap((line, i) => line.generals.flatMap((g, j) => [
      `${saved.id}_og${i + 1}___${j + 1}`,
      ...g.specifics.map((_, k) => `${saved.id}_oe${i + 1}_${j + 1}___${k + 1}`),
    ])), `${saved.id}_complete`];
    const values = columns.map((_, index) => index === columns.length - 1 ? "2" : index < 2 ? "1" : "0");
    expect(readMunicipalChoice(saved, [columns.join(","), values.join(",")].join("\n"), "consulta.csv").lineVotes).toEqual([1, 0]);
  });
});
