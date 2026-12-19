import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { municipalChoiceLine } from "../src/application/action-plan/municipalChoice";
import { createCorrespondence } from "../src/application/action-plan/recommendationLineCorrespondence";
import { compasPlanDraft, compasPlanDrafts, compasPrioritisation, indicatorMeasurementTool } from "../src/application/action-plan/compasPrioritisation";
import { ACTION_PLAN_CATALOG, EMOTIONAL_WELLBEING_MODULE, HEALTHY_AGING_MODULE } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { PRIORITISATION_MODALITY_LABELS, GROUP_MOTOR_MODALITIES } from "../src/domain/deliberative-prioritisation";
import { CompasPrioritisationPanel } from "../src/ui/components/CompasPrioritisationPanel";
import { GroupMotorPlanNotice } from "../src/ui/components/LegacyActionPlanCatalogPanel";

const lines = ACTION_PLAN_CATALOG.map(municipalChoiceLine);
const emotional = EMOTIONAL_WELLBEING_MODULE;
const firstGeneral = emotional.generalObjectives[0];
const firstSpecific = firstGeneral.specificObjectives[0];
const AT = "2026-12-12T09:00:00.000Z";
const table = (validate: boolean) => createCorrespondence({
  municipalityId: "ficticio", profileId: "perfil-1", lines, recordedBy: "Técnico de salud", validate, now: AT,
  rows: [
    { recommendationId: "R1", moduleId: emotional.id, specificCodes: [firstSpecific.code] },
    { recommendationId: "R2", moduleId: HEALTHY_AGING_MODULE.id, specificCodes: [] },
  ],
});

describe("Priorización COMPÁS", () => {
  it("preselecciona líneas y objetivos de la tabla validada, solo para las recomendaciones vigentes", () => {
    const p = compasPrioritisation(lines, table(true), ["R1", "R2"])!;
    expect([...p.lines.map(l => l.moduleId)].sort()).toEqual([emotional.id, HEALTHY_AGING_MODULE.id].sort());
    const em = p.lines.find(l => l.moduleId === emotional.id)!;
    expect(em.wholeLine).toBe(false);
    // Mapeo y recomendación de activos entran siempre (19/12/2026).
    expect(em.generals.map(g => g.code)).toEqual([firstGeneral.code, "BEM-L-OG4"]);
    expect(em.generals[1].specifics.map(s => s.code)).toEqual(["BEM-L-OE4.1", "BEM-L-OE4.2"]);
    expect(em.generals[0].specifics.map(s => s.code)).toEqual([firstSpecific.code]);
    expect(em.recommendationIds).toEqual(["R1"]);
    expect(p.lines.find(l => l.moduleId === HEALTHY_AGING_MODULE.id)!.wholeLine).toBe(true);
    // R2 descartada: su línea no se preselecciona.
    expect(compasPrioritisation(lines, table(true), ["R1"])!.lines.map(l => l.moduleId)).toEqual([emotional.id]);
  });

  it("no preselecciona sin tabla validada ni sin recomendaciones relacionadas", () => {
    expect(compasPrioritisation(lines, table(false), ["R1", "R2"])).toBeUndefined();
    expect(compasPrioritisation(lines, undefined, ["R1"])).toBeUndefined();
    expect(compasPrioritisation(lines, table(true), ["R7"])).toBeUndefined();
  });

  it("el borrador del Plan incluye objetivos e indicadores preseleccionados y excluye el resto", () => {
    const codes = new Set(compasPrioritisation(lines, table(true), ["R1"])!.codes);
    const draft = compasPlanDraft(emotional, "ficticio", codes, AT);
    expect(draft.decisions[emotional.id].status).toBe("included");
    expect(draft.decisions[firstGeneral.code].status).toBe("included");
    expect(draft.decisions[firstSpecific.code].status).toBe("included");
    expect(draft.decisions[firstSpecific.indicator.code].status).toBe("included");
    const others = emotional.generalObjectives.flatMap(g => g.specificObjectives)
      .filter(s => s.code !== firstSpecific.code && !["BEM-L-OE4.1", "BEM-L-OE4.2"].includes(s.code));
    for (const code of ["BEM-L-OE4.1", "BEM-L-OE4.2"]) expect(draft.decisions[code].status).toBe("included");
    expect(others.length).toBeGreaterThan(0);
    for (const s of others) {
      expect(draft.decisions[s.code].status).toBe("excluded");
      expect(draft.decisions[s.indicator.code].status).toBe("excluded");
    }
    // Línea sin objetivos precisados: entra entera.
    const whole = compasPlanDraft(HEALTHY_AGING_MODULE, "ficticio", new Set([HEALTHY_AGING_MODULE.id]), AT);
    expect(Object.values(whole.decisions).every(d => d.status === "included")).toBe(true);
  });

  it("la herramienta de medición sale de la ficha del indicador o, si no la hay, de su fuente", () => {
    for (const s of ACTION_PLAN_CATALOG.flatMap(m => m.generalObjectives.flatMap(g => g.specificObjectives))) {
      expect(indicatorMeasurementTool(s.indicator)).toBe(s.indicator.measureReference?.instrument || s.indicator.suggestedSource);
    }
  });

  it("la modalidad COMPÁS no se ofrece como decisión del Grupo Motor", () => {
    expect(PRIORITISATION_MODALITY_LABELS.compas).toBe("Propuesta de Plan de Acción de COMPÁS aceptada");
    expect(GROUP_MOTOR_MODALITIES).not.toContain("compas");
  });

  it("el panel muestra la preselección y el botón, o el motivo si no la hay", () => {
    const proposal = compasPrioritisation(lines, table(true), ["R1"])!;
    const html = renderToStaticMarkup(createElement(CompasPrioritisationPanel, { proposal, authorName: "Blas", onAccept: () => {} }));
    expect(html).toContain("Aceptar la propuesta de Plan de Acción de COMPÁS");
    expect(html).toContain(firstSpecific.title);
    const none = renderToStaticMarkup(createElement(CompasPrioritisationPanel, { unavailableReason: "Falta la tabla.", authorName: "Blas" }));
    expect(none).toContain("Falta la tabla.");
    expect(none).not.toContain("Aceptar la priorización");
  });

  it("el Plan de Acción avisa de que es la versión preseleccionada por COMPÁS", () => {
    const html = renderToStaticMarkup(createElement(GroupMotorPlanNotice, {
      groupMotor: { state: "current", decidedAt: AT, decidedBy: "Blas", compas: true }, adoptedTitles: [emotional.title],
    }));
    expect(html).toContain("Propuesta de Plan de Acción de COMPÁS");
    expect(html).toContain("herramienta de medición");
  });
});

describe("Priorización COMPÁS · borradores existentes", () => {
  it("conserva el borrador de la misma versión y archiva y sustituye el de otra versión", () => {
    const codes = new Set(compasPrioritisation(lines, table(true), ["R1", "R2"])!.codes);
    const sameVersion = { ...compasPlanDraft(emotional, "ficticio", new Set([emotional.id]), "2026-10-01T00:00:00.000Z") };
    const oldVersion = { ...compasPlanDraft(HEALTHY_AGING_MODULE, "ficticio", new Set([HEALTHY_AGING_MODULE.id]), "2026-10-01T00:00:00.000Z"), version: "zagra-cuatro-bloques-2026-10-28" };
    const other = { ...oldVersion, municipalityId: "otro" };
    const r = compasPlanDrafts([sameVersion, oldVersion, other], [emotional.id, HEALTHY_AGING_MODULE.id], ACTION_PLAN_CATALOG, "ficticio", codes, AT);
    expect(r.drafts).toContain(sameVersion);
    expect(r.drafts).toContain(other);
    expect(r.drafts).not.toContain(oldVersion);
    const aging = r.drafts.find(d => d.municipalityId === "ficticio" && d.moduleId === HEALTHY_AGING_MODULE.id)!;
    const agingVersion = ACTION_PLAN_CATALOG.find(m => m.id === HEALTHY_AGING_MODULE.id)!.version;
    expect(aging.version).toBe(agingVersion);
    expect(r.archived).toHaveLength(1);
    expect(r.archived[0].draft).toEqual(oldVersion);
    expect(r.archived[0].replacementVersion).toBe(agingVersion);
  });
});

describe("Priorización COMPÁS · decisión del Grupo Motor", () => {
  it("el panel explica por qué no hay preselección cuando hay una decisión del Grupo Motor", () => {
    const html = renderToStaticMarkup(createElement(CompasPrioritisationPanel, {
      unavailableReason: "El Grupo Motor decidió el 28/10/2026: Envejecimiento saludable. COMPÁS no la sustituye.", authorName: "Blas", onAccept: () => {},
    }));
    expect(html).toContain("COMPÁS no la sustituye");
    expect(html).not.toContain("Aceptar la priorización");
  });
});
