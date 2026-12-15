import { describe, expect, it } from "vitest";
import { addManualActuation, agendaGaps } from "../src/application/agenda/agendaActuations";

const base = () => addManualActuation([], { id: "a", municipalityId: "m", name: "Taller", now: "2026-12-15" })[0];

describe("Lo que le falta a una actuación para ser agenda (15/12/2026)", () => {
  it("una actuación planificada sin vínculo, responsable ni fecha tiene las tres carencias", () => {
    expect(agendaGaps(base(), ["BEM-I1.1"])).toEqual(["vinculo", "responsable", "fecha"]);
  });
  it("el indicador del Plan elegido en la ficha, un responsable y un año la completan", () => {
    const a = base();
    const done = { ...a, strategic: { ...a.strategic, mainIndicator: "BEM-I1.1 Índice de Bienestar" }, responsibles: { ...a.responsibles, responsible: "Centro de salud" }, identification: { ...a.identification, year: 2027 } };
    expect(agendaGaps(done, ["BEM-I1.1"])).toEqual([]);
    expect(agendaGaps({ ...done, strategic: { ...done.strategic, mainIndicator: "OTRO-1 Otro" } }, ["BEM-I1.1"])).toEqual(["vinculo"]);
  });
  it("una actuación finalizada o suspendida no se cuenta", () => {
    const a = base();
    expect(agendaGaps({ ...a, tracking: { ...a.tracking, status: "finalizada" } })).toEqual([]);
  });
});
