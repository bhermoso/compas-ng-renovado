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

describe("resumen de las marcas de la comprobación", () => {
  const zagraFlags = [
    "LECTURA: La descarga no trae un valor publicado e inequívoco para adrh-edad-media (municipio); se conserva 46,4.",
    "C5: La descarga no trae un valor publicado e inequívoco para adrh-gini (municipio); se conserva 26,9.",
    "C10: La descarga no trae un valor publicado e inequívoco para censo-ocupados (municipio); se conserva 39,2.",
    "C10: La descarga no trae un valor publicado e inequívoco para ieca-paro-registrado (municipio); se conserva 34.",
    "C5: No se puede comprobar que el índice de Gini municipal es inferior al provincial: falta un valor inequívoco en la descarga.",
    "C10: No se puede comprobar que la proporción de ocupadas es inferior a la provincial: falta un valor inequívoco en la descarga.",
    "LECTURA: No se puede comprobar que la edad media de Zagra supera a la provincial: falta un valor inequívoco en la descarga.",
    "R6: Se apoya en C5, C10, marcada para revisar.",
  ];
  it("las resume en frases y conserva la lista para consultarla", () => {
    const d = diag({ flags: zagraFlags, state: "review", stored: { flags: [] } as never });
    const e = explainProfileSignal(lib([{ id: "v1", title: "Z", status: "review" }]), d, "2026-12-09T00:00:00Z");
    expect(e.why).toEqual([
      "La consulta de hoy al INE y al IECA, que es ligera, no trae un valor inequívoco para 4 indicadores que cita el Perfil (2 de renta del Atlas de distribución de renta de los hogares (INE), 1 de Censo de población (INE) y 1 de estadísticas del IECA). El Perfil conserva sus cifras, pero no se pueden contrastar.",
      "Por esa falta de valores, 3 afirmaciones de las conclusiones C5 y C10 y la lectura de conjunto no se pueden comprobar.",
      "La recomendación R6 se apoya en conclusiones marcadas.",
      "Con la descarga guardada no hay marcas: estas salen solo de la consulta de hoy. Una descarga completa en Diagnóstico territorial dirá si los valores existen.",
    ]);
    expect(e.flagDetails).toHaveLength(8);
  });
});

describe("marcas registradas en la revisión que la descarga ya resuelve", () => {
  it("caso Zagra tras guardar la descarga completa: lo dice y no las atribuye a la descarga", () => {
    const resolved = ["C5: La descarga no trae un valor publicado e inequívoco para adrh-gini (municipio); se conserva 26,9.", "R6: Se apoya en C5, marcada para revisar."];
    const d = diag({ flags: [], state: "review", recommended: ["cifras-conclusiones"] as never, stored: { flags: [], resolvedFlags: resolved } as never });
    const e = explainProfileSignal(lib([{ id: "v1", title: "Z", status: "review" }]), d, "2026-12-11T17:11:16Z");
    expect(e.why).toContain("La revisión vigente se preparó con una descarga incompleta y lleva registradas 2 marcas (C5 y R6) que la descarga guardada ya resuelve. Desaparecen al llevar los datos al Perfil con el Actualizador.");
    expect(e.why.join(" ")).not.toMatch(/La descarga guardada no trae/);
  });
});
