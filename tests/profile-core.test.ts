import { describe, expect, it } from "vitest";
import type { ExternalHealthProfile, ProfileResult } from "../src/domain/health-profile/ExternalHealthProfile";
import {
  PROFILE_CORE, keepCoreIndicatorWithoutConclusion, profileCoreGaps, undoCoreIndicatorNote,
} from "../src/application/health-profile/profileCore";
import { isExternalProfileLibrary, prepareImportedProfileRevision } from "../src/application/health-profile/externalProfiles";

const result = (id: string, title: string, extra: Partial<ProfileResult> = {}): ProfileResult => ({
  id, title, value: "1", unit: "%", source: "Informe", page: "", period: "2025", caution: "", ...extra,
});
const profile = (results: ProfileResult[], extra: Partial<ExternalHealthProfile> = {}): ExternalHealthProfile => ({
  schema: "compas-external-profile/v1", id: "p1", municipalityId: "prueba", title: "Perfil", period: "2026",
  author: "Equipo", createdAt: "2026-12-19T10:00:00Z", status: "review", summary: "", text: "",
  results, findings: [], limitations: [], areas: [], attachmentIds: [], ...extra,
});
const ids = (p: ExternalHealthProfile) => profileCoreGaps(p).map(g => g.indicator.id);

describe("núcleo del Perfil (Art. 17 quater)", () => {
  it("tiene 34 indicadores con ficha completa e identificadores únicos", () => {
    expect(PROFILE_CORE).toHaveLength(34);
    expect(new Set(PROFILE_CORE.map(i => i.id)).size).toBe(34);
    for (const i of PROFILE_CORE) {
      expect(i.definition.length).toBeGreaterThan(20);
      expect(i.source).toBeTruthy();
      expect(() => new RegExp(i.profileMatch, "i")).not.toThrow();
    }
    expect(PROFILE_CORE.filter(i => i.catalogId)).toHaveLength(10);
  });

  it("avisa de un dato del núcleo sin conclusión y no de uno vinculado", () => {
    const p = profile([
      result("a", "Hipertensión", { supportsConclusions: ["C2"] }),
      result("b", "Dislipemia"),
      result("c", "Litiasis urinaria"),
    ]);
    expect(ids(p)).toEqual(["morb-dislipemia"]);
  });

  it("no confunde un desglose por sexo con el indicador, salvo si la fila da los dos", () => {
    expect(ids(profile([result("a", "Trastorno de ansiedad, mujeres")]))).toEqual([]);
    expect(ids(profile([result("a", "Trastorno de ansiedad (mujeres / hombres)")]))).toEqual(["morb-ansiedad"]);
    expect(ids(profile([result("a", "Población de 65 años o más")]))).toEqual(["adrh-pob-65"]);
  });

  it("no cuenta datos de provincia, de sección ni menciones de cuestionario", () => {
    const p = profile([
      result("a", "Asma", { scale: "Provincia de Granada" }),
      result("ts-adrh-gini-1812202003", "Índice de Gini", { scale: "Sección censal 1812202003" }),
      result("c", "Enfermedades crónicas: hipertensión", { unit: "menciones" }),
    ]);
    expect(ids(p)).toEqual([]);
  });

  it("reconoce la ficha territorial por su identificador y el enlace de una cifra a una conclusión", () => {
    const rows = [result("ts-adrh-gini", "Índice de Gini", { scale: "Municipio" }), result("ts-adrh-p80-p20", "Distribución de la renta P80/P20", { scale: "Municipio" })];
    expect(ids(profile(rows))).toEqual(["adrh-gini", "adrh-p80-p20"]);
    const bound = profile(rows, { bindings: [{ target: "C3", ref: { indicatorId: "adrh-gini", level: "municipio" }, field: "value", literal: "27,6" }] });
    expect(ids(bound)).toEqual(["adrh-p80-p20"]);
    // Un enlace a la lectura de conjunto no es una conclusión.
    const reading = profile(rows, { bindings: [{ target: "LECTURA", ref: { indicatorId: "adrh-gini", level: "municipio" }, field: "value", literal: "27,6" }] });
    expect(ids(reading)).toEqual(["adrh-gini", "adrh-p80-p20"]);
  });

  it("deja constancia, la retira y conserva el historial", () => {
    const p = profile([result("b", "Dislipemia")]);
    const kept = keepCoreIndicatorWithoutConclusion(p, "morb-dislipemia", "Blas Hermoso", "2026-12-19T11:00:00Z");
    expect(profileCoreGaps(kept)[0].kept?.by).toBe("Blas Hermoso");
    expect(keepCoreIndicatorWithoutConclusion(kept, "morb-dislipemia", "Otra", "2026-12-19T12:00:00Z")).toBe(kept);
    const undone = undoCoreIndicatorNote(kept, "morb-dislipemia", "Blas Hermoso", "2026-12-19T12:00:00Z");
    expect(profileCoreGaps(undone)[0].kept).toBeUndefined();
    expect(undone.coreNoteHistory).toHaveLength(2);
    expect(() => keepCoreIndicatorWithoutConclusion(p, "morb-dislipemia", " ", "2026-12-19T11:00:00Z")).toThrow();
    expect(() => keepCoreIndicatorWithoutConclusion(p, "otro", "Blas", "2026-12-19T11:00:00Z")).toThrow();
  });

  it("la biblioteca con constancias es válida y una revisión importada empieza sin ellas", () => {
    const p = keepCoreIndicatorWithoutConclusion(profile([result("b", "Dislipemia")]), "morb-dislipemia", "Blas", "2026-12-19T11:00:00Z");
    expect(isExternalProfileLibrary({ profiles: [p], attachments: [], activeId: "p1" }, "prueba")).toBe(true);
    expect(isExternalProfileLibrary({ profiles: [{ ...p, coreNoteHistory: [{ indicatorId: "x", action: "otra", by: "a", at: "2026-12-19" }] }], attachments: [] }, "prueba")).toBe(false);
    expect(prepareImportedProfileRevision({ ...p, id: "p2" }, { id: "p1" }).coreNoteHistory).toBeUndefined();
  });
});
