import { describe, expect, it } from "vitest";
import { ACTION_PLAN_CATALOG } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { municipalActionPlanModule } from "../src/domain/action-plan-catalog/MunicipalActionPlanModule";
import { municipalChoiceCompleteOffer, municipalChoiceBlockedReason, municipalChoiceLine } from "../src/application/action-plan/municipalChoice";
import { compasCorrespondence, dictionaryRows, withCompasCorrespondence } from "../src/application/action-plan/compasCorrespondence";
import type { RecommendationLineCorrespondence } from "../src/application/action-plan/recommendationLineCorrespondence";

const lines = ACTION_PLAN_CATALOG.map(m => municipalChoiceLine(municipalActionPlanModule("atarfe", m)));
const text = (recs: string[]) => ["1. Punto de partida", "Texto.", "5. Recomendaciones del Perfil", ...recs, "Referencias", "Fuente."].join("\n\n");

describe("Tabla de correspondencias declarada por COMPÁS (§22, 19/12/2026)", () => {
  it("el diccionario justifica cada fila con el término que la apoya", () => {
    const [row] = dictionaryRows({ id: "R8", title: "R8. Colaboración con los activos", text: "Concretar con los responsables de los recursos de Localiza Salud qué pueden aportar." });
    expect(row).toMatchObject({ moduleId: "bem-2027-2030", specificCodes: ["BEM-L-OE4.1", "BEM-L-OE4.2"] });
    expect(row.terms).toContain("localiza salud");
    expect(dictionaryRows({ id: "R9", title: "R9. Participación", text: "Facilitar la participación vecinal." })).toEqual([]);
  });

  it("la razonada se aplica y se compara con el diccionario; sin razonada se aplica el diccionario", () => {
    const profile = { id: "b4bb726e-85e8-4b1a-877a-fd978b17dc36", createdAt: "2026-12-17T00:00:00.000Z",
      text: text(["R1. Bienestar emocional. Tratar el bienestar emocional como asunto del Plan.", "R8. Colaboración con los activos. Concretar con los recursos de Localiza Salud qué pueden aportar."]) };
    const reasoned = compasCorrespondence("atarfe", profile, lines)!;
    expect(reasoned.method).toBe("razonada");
    expect(reasoned.table.validatedBy).toBe("COMPÁS (razonada)");
    expect(reasoned.table.rows.find(r => r.recommendationId === "R8")?.specificCodes).toEqual(["BEM-L-OE4.1", "BEM-L-OE4.2"]);
    expect(reasoned.omitted?.R7).toMatch(/método/);
    const byDictionary = compasCorrespondence("prueba", { ...profile, id: "otro" }, lines)!;
    expect(byDictionary.method).toBe("diccionario");
    expect(byDictionary.table.status).toBe("validated");
  });

  it("una tabla del responsable para la misma revisión la corrige y prevalece", () => {
    const profile = { id: "p1", createdAt: "2026-12-17T00:00:00.000Z", text: text(["R1. Bienestar emocional. Tratar la salud mental."]) };
    const compas = compasCorrespondence("prueba", profile, lines);
    expect(withCompasCorrespondence([], compas)).toHaveLength(1);
    const own = { municipalityId: "prueba", profileId: "p1", status: "validated" } as RecommendationLineCorrespondence;
    expect(withCompasCorrespondence([own], compas)).toEqual([own]);
  });
});

describe("«<Municipio> elige» incluye siempre todo (19/12/2026)", () => {
  it("con priorización del Grupo Motor ofrece el catálogo completo y no exige la aprobación del Perfil", () => {
    const offer = municipalChoiceCompleteOffer(ACTION_PLAN_CATALOG, "prior-1");
    expect(offer.lines).toHaveLength(ACTION_PLAN_CATALOG.length);
    expect(offer.basis).toBe("grupo-motor");
    expect(municipalChoiceBlockedReason(offer)).toBeUndefined();
    expect(municipalChoiceBlockedReason(municipalChoiceCompleteOffer(ACTION_PLAN_CATALOG, undefined))).toMatch(/aprobación del Perfil/);
  });
});
