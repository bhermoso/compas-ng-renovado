import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ACTION_PLAN_CATALOG } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { municipalChoiceLine } from "../src/application/action-plan/municipalChoice";
import { catalogFingerprint, GENERAL_CORRESPONDENCE, generalCorrespondenceStatus } from "../src/application/action-plan/generalCorrespondence";
import { correspondenceFromGeneral, proposeCorrespondence } from "../src/application/action-plan/correspondenceProposal";
import { GeneralCorrespondencePanel } from "../src/ui/components/GeneralCorrespondencePanel";

const lines = ACTION_PLAN_CATALOG.map(municipalChoiceLine);
const codes = lines.flatMap(l => l.generals.flatMap(g => g.specifics.map(s => s.code)));

describe("Tabla general de correspondencias (§20)", () => {
  it("recoge todas las líneas y todos los objetivos del catálogo vigente, una vez cada uno", () => {
    expect(GENERAL_CORRESPONDENCE.map(e => e.code).sort()).toEqual([...codes].sort());
    expect(new Set(GENERAL_CORRESPONDENCE.map(e => e.code)).size).toBe(GENERAL_CORRESPONDENCE.length);
  });
  it("sin validar es una propuesta y no se aplica a los expedientes", () => {
    expect(generalCorrespondenceStatus(lines, null).state).toBe("propuesta");
    expect(correspondenceFromGeneral({ municipalityId: "m", profileId: "p", recommendations: [{ id: "R1", text: "Abordar. Bienestar emocional. Soledad." }], lines, validation: null })).toBeUndefined();
  });
  it("validada, vale para cualquier expediente como tabla validada", () => {
    const validation = { person: "Blas", date: "2026-12-12", catalogFingerprint: catalogFingerprint(lines) };
    expect(generalCorrespondenceStatus(lines, validation).state).toBe("validada");
    const t = correspondenceFromGeneral({ municipalityId: "m", profileId: "p", recommendations: [{ id: "R1", text: "Abordar. Bienestar emocional. Soledad." }], lines, validation })!;
    expect(t.status).toBe("validated");
    expect(t.rows[0].moduleId).toBe(lines.find(l => /bienestar/i.test(l.title))!.moduleId);
  });
  it("avisa cuando cambia el catálogo y deja de aplicarse", () => {
    const validation = { person: "Blas", date: "2026-12-12", catalogFingerprint: catalogFingerprint(lines) };
    const changed = lines.map((l, i) => i ? l : { ...l, generals: l.generals.map((g, j) => j ? g : { ...g, specifics: [...g.specifics, { code: "ENV-NUEVO", label: "Objetivo nuevo" }] }) });
    const status = generalCorrespondenceStatus(changed as typeof lines, validation);
    expect(status.state).toBe("catalogo-cambiado");
    expect(status.missing).toEqual(["ENV-NUEVO"]);
    expect(correspondenceFromGeneral({ municipalityId: "m", profileId: "p", recommendations: [{ id: "R1", text: "Abordar. Bienestar emocional. Soledad." }], lines: changed as typeof lines, validation })).toBeUndefined();
  });
  it("la pantalla muestra el estado y el botón de revisión", () => {
    const html = renderToStaticMarkup(createElement(GeneralCorrespondencePanel, { lines }));
    expect(html).toContain("Tabla general de correspondencias");
    expect(html).toContain("Ver la tabla general");
  });
  it("una recomendación cardiometabólica va a Hábitos saludables por la tabla", () => {
    const { rows } = proposeCorrespondence([{ id: "R1", text: "Abordar. Prevención cardiometabólica. Alimentación y actividad física en barrios de menor renta." }], lines);
    expect(rows.map(r => r.moduleId)).toContain(lines.find(l => /h[aá]bitos/i.test(l.title))!.moduleId);
  });
});

describe("Validación registrada de la tabla general", () => {
  it("está validada por el responsable sobre el catálogo vigente", () => {
    const status = generalCorrespondenceStatus(lines);
    expect(status.state).toBe("validada");
    expect(status.validatedBy).toBe("Blas Ramón Hermoso Rico");
  });
});
