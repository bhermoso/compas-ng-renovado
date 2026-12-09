import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { municipalChoiceLine, municipalChoiceOffer } from "../src/application/action-plan/municipalChoice";
import {
  appliedCorrespondence, createCorrespondence, latestCorrespondence, proposedMarks,
} from "../src/application/action-plan/recommendationLineCorrespondence";
import { ACTION_PLAN_CATALOG, EMOTIONAL_WELLBEING_MODULE, HEALTHY_AGING_MODULE } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { CorrespondenceTablePanel } from "../src/ui/components/CorrespondenceTablePanel";
import { MunicipalChoiceSpace } from "../src/ui/components/MunicipalChoice";

const lines = ACTION_PLAN_CATALOG.map(municipalChoiceLine);
const emotional = municipalChoiceLine(EMOTIONAL_WELLBEING_MODULE);
const aging = municipalChoiceLine(HEALTHY_AGING_MODULE);
const firstGeneral = emotional.generals[0];
const firstSpecific = firstGeneral.specifics[0];
const table = (validate: boolean, now = "2026-12-09T18:00:00.000Z") => createCorrespondence({
  municipalityId: "ficticio", profileId: "perfil-1", lines, recordedBy: "Técnico de salud", validate, now,
  rows: [
    { recommendationId: "R1", moduleId: emotional.moduleId, specificCodes: [firstSpecific.code, "codigo-ajeno"] },
    { recommendationId: "R2", moduleId: aging.moduleId, specificCodes: [] },
    { recommendationId: "R9", moduleId: "linea-inexistente", specificCodes: [] },
  ],
});

describe("Tabla de correspondencias recomendación → línea (§15 bis)", () => {
  it("normaliza: descarta líneas inexistentes y objetivos que no son de la línea", () => {
    const t = table(true);
    expect(t.rows).toEqual([
      { recommendationId: "R1", moduleId: emotional.moduleId, specificCodes: [firstSpecific.code] },
      { recommendationId: "R2", moduleId: aging.moduleId, specificCodes: [] },
    ]);
    expect(t.validatedBy).toBe("Técnico de salud");
  });

  it("exige autoría y, para validar, al menos una correspondencia", () => {
    expect(() => createCorrespondence({ municipalityId: "m", profileId: "p", lines, rows: [], recordedBy: " ", validate: false })).toThrow(/quién/);
    expect(() => createCorrespondence({ municipalityId: "m", profileId: "p", lines, rows: [], recordedBy: "A", validate: true })).toThrow(/al menos/);
  });

  it("solo se aplica la última tabla de la revisión del Perfil, y solo si está validada", () => {
    const validated = table(true, "2026-12-09T10:00:00.000Z");
    const draft = table(false, "2026-12-09T11:00:00.000Z");
    expect(appliedCorrespondence([validated], "ficticio", "perfil-1")?.id).toBe(validated.id);
    expect(latestCorrespondence([validated, draft], "ficticio", "perfil-1")?.id).toBe(draft.id);
    expect(appliedCorrespondence([validated, draft], "ficticio", "perfil-1")).toBeUndefined();
    expect(appliedCorrespondence([validated], "ficticio", "otro-perfil")).toBeUndefined();
  });

  it("propone las marcas de las recomendaciones mostradas, con implicación y motivo", () => {
    const { marked, reasons } = proposedMarks(lines, table(true), ["R1", "R2"]);
    expect(marked.has(firstSpecific.code)).toBe(true);
    expect(marked.has(firstGeneral.code)).toBe(true);
    expect(marked.has(emotional.moduleId)).toBe(true);
    expect(marked.has(aging.moduleId)).toBe(true);
    expect(aging.generals.some(g => marked.has(g.code))).toBe(false);
    expect(reasons.get(firstSpecific.code)).toEqual(["R1"]);
    expect(reasons.get(aging.moduleId)).toEqual(["R2"]);
  });

  it("no propone nada por recomendaciones que el Perfil no muestra, ni fuera de las líneas ofrecidas, ni sin validar", () => {
    expect(proposedMarks(lines, table(true), ["R2"]).marked.has(emotional.moduleId)).toBe(false);
    expect(proposedMarks([aging], table(true), ["R1", "R2"]).marked.has(emotional.moduleId)).toBe(false);
    expect(proposedMarks(lines, table(false), ["R1", "R2"]).marked.size).toBe(0);
  });

  it("«elige» parte de la propuesta y dice de qué recomendación procede cada marca", () => {
    const offer = municipalChoiceOffer(ACTION_PLAN_CATALOG, [], undefined);
    const proposal = proposedMarks(offer.lines, table(true), ["R1", "R2"]);
    const html = renderToStaticMarkup(createElement(MunicipalChoiceSpace, {
      municipalityId: "ficticio", municipalityName: "Loja", offer, consultations: [], onOpenManager: () => {},
      proposal, proposalBasis: { validatedBy: "Técnico de salud", validatedAt: "2026-12-09T18:00:00.000Z" },
    }));
    expect(html).toContain("Propuesta de partida");
    expect(html).toContain("validada por Técnico de salud el 09/12/2026");
    expect(html).toContain("Propuesta: R1");
    expect(html).toContain("Aplicar la propuesta");
  });

  it("sin tabla validada, «elige» lo dice y parte sin marcas", () => {
    const offer = municipalChoiceOffer(ACTION_PLAN_CATALOG, [], undefined);
    const html = renderToStaticMarkup(createElement(MunicipalChoiceSpace, {
      municipalityId: "ficticio", municipalityName: "Loja", offer, consultations: [], onOpenManager: () => {},
    }));
    expect(html).toContain("No hay propuesta de partida");
    expect(html).toContain("No hay nada marcado.");
  });

  it("el panel de la tabla muestra su estado y no se edita sin permiso", () => {
    const html = renderToStaticMarkup(createElement(CorrespondenceTablePanel, {
      municipalityId: "ficticio", profileId: "perfil-1", profileValidated: true,
      recommendations: [{ id: "R1", text: "Bienestar emocional. Tratar el bienestar emocional como asunto del Plan." }],
      lines, latest: table(false), authorName: "Técnico de salud",
    }));
    expect(html).toContain("Borrador registrado por Técnico de salud");
    expect(html).toContain("<strong>R1</strong>. Bienestar emocional");
    expect(html).toContain("hace falta recuperar el expediente compartido");
  });

  it("con líneas adoptadas por el Grupo Motor, una tabla solo de líneas no da propuesta y lo explica", () => {
    const offer = municipalChoiceOffer(ACTION_PLAN_CATALOG, [EMOTIONAL_WELLBEING_MODULE], "prior-1");
    const onlyLines = createCorrespondence({ municipalityId: "ficticio", profileId: "perfil-1", lines, recordedBy: "A", validate: true,
      rows: [{ recommendationId: "R1", moduleId: emotional.moduleId, specificCodes: [] }] });
    const html = renderToStaticMarkup(createElement(MunicipalChoiceSpace, {
      municipalityId: "ficticio", municipalityName: "Atarfe", offer, consultations: [], onOpenManager: () => {},
      proposal: proposedMarks(offer.lines, onlyLines, ["R1"]), proposalBasis: { validatedBy: "A", validatedAt: "2026-12-09T18:00:00.000Z" },
    }));
    expect(html).toContain("la propuesta necesita que la tabla relacione objetivos específicos");
  });
});
