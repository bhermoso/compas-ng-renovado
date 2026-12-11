import { describe, expect, it } from "vitest";
import { explainProfileSignal } from "../src/application/health-profile/profileSignalExplanation";
import type { ProfileMaintenanceDiagnosis } from "../src/application/health-profile/profileFreshness";

const diag = (o: Partial<ProfileMaintenanceDiagnosis>) =>
  ({ recommended: [], provisionalChanges: [], flags: [], consultation: "same", state: "checked", mustDownload: false, ...o }) as unknown as ProfileMaintenanceDiagnosis;
const lib = (profiles: object[], activeId = "v1") => ({ profiles, attachments: [], activeId }) as never;

describe("explicación del indicador Perfil", () => {
  it("caso Zagra: datos nuevos del INE y vigente en revisión", () => {
    const e = explainProfileSignal(lib([{ id: "v1", title: "Perfil de Zagra 0.8.1", status: "review" }]), diag({ consultation: "changed", state: "review" }), "2026-12-01T00:00:00Z");
    expect(e.why[0]).toMatch(/publican hoy datos distintos.*01\/12\/2026/);
    expect(e.monitor).toMatch(/no prepara una revisión.*«Perfil de Zagra 0.8.1».*sin validar/);
    expect(e.steps[0]).toMatch(/^Validar la revisión vigente/);
    expect(e.steps.some(s => /Guardar una descarga completa/.test(s))).toBe(true);
  });

  it("con revisión de la vigilancia pendiente, pide validarla y no el Actualizador", () => {
    const e = explainProfileSignal(lib([{ id: "v1", title: "A 0.11", status: "validated" }, { id: "v2", title: "A 0.12", status: "review", revisionOf: "v1" }]), diag({ recommended: ["indicadores"] as never, state: "review" }), "2026-12-11T00:00:00Z");
    expect(e.why[0]).toMatch(/no coincide con la descarga estadística guardada/);
    expect(e.monitor).toMatch(/ya preparó una revisión \(«A 0.12»\)/);
    expect(e.steps).toEqual(["Revisar y validar la revisión preparada («A 0.12») en «Gestión y versiones»."]);
  });

  it("sin Perfil vigente", () => {
    const e = explainProfileSignal(lib([], ""), diag({ state: "no-profile" as never }));
    expect(e.why[0]).toMatch(/no tiene Perfil vigente/);
    expect(e.steps).toEqual([]);
  });

  it("al día: lo dice y no propone pasos", () => {
    const e = explainProfileSignal(lib([{ id: "v1", title: "B", status: "validated" }]), diag({}), "2026-12-11T00:00:00Z");
    expect(e.why).toEqual(["El Perfil coincide con la descarga guardada y con la consulta de hoy."]);
    expect(e.monitor).toMatch(/prepara de madrugada/);
    expect(e.steps).toEqual([]);
  });
});
