import { describe, expect, it } from "vitest";
import { ACTION_PLAN_CATALOG, EMOTIONAL_WELLBEING_MODULE } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { emotionalWellbeingRejectedElements, municipalActionPlanModule, prepareMunicipalActionPlanDraft } from "../src/domain/action-plan-catalog/MunicipalActionPlanModule";
import type { PlanPreparationDraft } from "../src/domain/action-plan-catalog/PlanPreparationDraft";
import { repertoireEntry } from "../src/domain/strategy/StrategicRepertoire";

const m = EMOTIONAL_WELLBEING_MODULE;
const specific = m.generalObjectives.flatMap((g) => g.specificObjectives);

describe("Línea «Bienestar emocional y salud mental» (versión 1.0, redacción literal)", () => {
  it("forma parte del catálogo con identificador estable", () => {
    expect(ACTION_PLAN_CATALOG.map((x) => x.id)).toContain("bem-2027-2030");
    expect(m.version).toBe("1.0");
  });

  it("tiene 7 objetivos generales, 16 específicos y un indicador por cada uno, con códigos únicos", () => {
    expect(m.generalObjectives).toHaveLength(7);
    expect(specific).toHaveLength(16);
    const codes = [...m.generalObjectives.map((g) => g.code), ...specific.map((o) => o.code), ...specific.map((o) => o.indicator.code)];
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes.every((c) => c.startsWith("BEM-"))).toBe(true);
    // Notación visible posicional, sin el prefijo de los códigos nuevos.
    expect(m.generalObjectives.map((g) => g.displayCode)).toEqual(["BEM-OG1", "BEM-OG2", "BEM-OG3", "BEM-OG4", "BEM-OG5", "BEM-OG6", "BEM-OG7"]);
    expect(specific.every((o) => /^BEM-OE\d\.\d$/.test(o.displayCode ?? "") && /^BEM-I\d\.\d$/.test(o.indicator.displayCode ?? ""))).toBe(true);
  });

  it("no reutiliza un código de la versión 0.2 con otro significado: solo conservan código el IBSE, el apoyo social y las pantallas", () => {
    const kept = [...m.generalObjectives.map((g) => g.code), ...specific.flatMap((o) => [o.code, o.indicator.code])].filter((c) => !c.startsWith("BEM-L-"));
    expect(kept.sort()).toEqual(["BEM-I1.1", "BEM-I2.2", "BEM-I3.3", "BEM-OE1.1", "BEM-OE2.2", "BEM-OE3.3", "BEM-OG1"].sort());
  });

  it("presenta una referencia metodológica explícita para los 16 indicadores", () => {
    for (const { indicator } of specific) {
      expect(indicator.measureReference).toBeDefined();
      expect(Object.values(indicator.measureReference!)).toEqual(expect.arrayContaining([expect.any(String)]));
      expect(Object.values(indicator.measureReference!).every(value => value.trim().length > 0)).toBe(true);
    }
    const ref = (code: string) => specific.find(o => o.indicator.displayCode === code)!.indicator.measureReference!;
    expect(ref("BEM-I5.1").measureUnit).toBe("SÍ/NO");
    expect(ref("BEM-I6.1").measureUnit).toContain("dos componentes");
    expect(ref("BEM-I7.2").measureUnit).toBe("Pendiente de instrumento");
  });

  it("distingue la referencia oficial de las reglas locales en los tres indicadores cotejados", () => {
    const ref = (code: string) => specific.find(o => o.indicator.code === code)!.indicator.measureReference!;
    expect(ref("BEM-I1.1").population).toMatch(/> 16 años.*empieza a los 16 años/);
    expect(ref("BEM-I1.1").limitation).toContain("75,94");
    expect(ref("BEM-I2.2").calculation).toContain("Confirmar primero la codificación de la EPVSA");
    expect(ref("BEM-I3.3").instrument).toContain("IP25B01_2023 e IP25B02_2023");
    expect(ref("BEM-I3.3").calculation).toContain("Mantener separados los dos resultados");
  });

  it("no fija actuaciones", () => {
    expect(m.cautions[0]).toMatch(/literalmente/);
    expect(JSON.stringify(m)).not.toMatch(/responsable:|presupuesto de/i);
  });

  it("el indicador del IBSE declara escala común y límites de comparación", () => {
    const ibse = specific.map((o) => o.indicator).filter((i) => i.suggestedSource.includes("IBSE"));
    expect(ibse.map((i) => i.code)).toEqual(["BEM-I1.1"]);
    expect(ibse[0].operationalDefinition).not.toMatch(/^Pendiente/);
    expect(ibse[0].limitation).toMatch(/mismo procedimiento/);
  });

  it("el catálogo es común: ningún territorio tiene una variante ni aparece en los textos", () => {
    for (const id of ["atarfe", "loja", "zagra", "alfacar", "municipio-nuevo-2027"]) {
      expect(municipalActionPlanModule(id, m)).toBe(m);
    }
    const text = JSON.stringify(m);
    for (const term of ["Atarfe", "GRAFA", "GRUSE"]) expect(text).not.toContain(term);
  });

  it("cada objetivo e indicador reproduce literalmente su entrada del repertorio estratégico (§14)", () => {
    const pairs: [string, { provenance?: { kind: string; repertoire?: string; documents?: readonly string[] } }][] = [
      [m.strategicObjective, { provenance: m.strategicObjectiveProvenance }],
      ...m.generalObjectives.map((g) => [g.title, g] as [string, typeof g]),
      ...specific.map((o) => [o.title, o] as [string, typeof o]),
      ...specific.map((o) => [o.indicator.title, o.indicator] as [string, typeof o.indicator]),
    ];
    expect(pairs).toHaveLength(1 + 7 + 16 + 16);
    for (const [text, element] of pairs) {
      expect(element.provenance?.kind).toBe("literal");
      const entry = repertoireEntry(element.provenance?.repertoire ?? "");
      expect(entry?.text).toBe(text);
      expect(element.provenance?.documents).toEqual([entry?.document]);
    }
  });

  it("anota el nivel de origen cuando el Plan coloca el texto en otro nivel (§14.5)", () => {
    expect(m.strategicObjectiveProvenance?.originLevel).toBe("objetivo general");
    expect(m.generalObjectives[0].provenance?.originLevel).toBe("objetivo estratégico");
    expect(m.generalObjectives[0].provenance?.source).toMatch(/En su fuente es objetivo estratégico\./);
    expect(specific.find((o) => o.code === "BEM-L-OE2.1")?.provenance?.originLevel).toBeUndefined();
  });
});

describe("Paso de un borrador 0.2 a la redacción literal (§14.8)", () => {
  const old = (version: string): PlanPreparationDraft => ({
    municipalityId: "atarfe", moduleId: m.id, version, updatedAt: "2026-11-28T10:00:00.000Z",
    decisions: {
      "BEM-OE1.1": { status: "included", sourceText: "Aumentar el bienestar socioemocional de la población del municipio." },
      "BEM-I1.1": { status: "modified", sourceText: "Puntuación media del IBSE (0–100) en el monitor municipal.", text: "Media del IBSE en Atarfe" },
      "BEM-OE1.2": { status: "included", sourceText: "Reducir las diferencias de bienestar socioemocional entre mujeres y hombres y entre grupos de edad." },
      "BEM-I2.2": { status: "included", sourceText: "Porcentaje de población adulta que percibe como bajo su apoyo social y afectivo" },
    },
    evaluationFramework: { questions: ["¿Mejora el bienestar?"] } as unknown as PlanPreparationDraft["evaluationFramework"],
  });

  it("rechaza lo que deja de corresponder, conserva lo que coincide en código y texto y archiva el borrador anterior", () => {
    const previous = old("0.2");
    const next = prepareMunicipalActionPlanDraft("atarfe", m, previous, "2026-11-30T12:00:00.000Z")!;
    expect(next.version).toBe("1.0");
    expect(Object.keys(next.decisions)).toEqual(["BEM-I2.2"]);
    expect(next.migration?.draft).toEqual(previous);
    expect(next.migration?.replacementVersion).toBe("1.0");
    expect(next.evaluationFramework).toEqual(previous.evaluationFramework);
    expect(emotionalWellbeingRejectedElements(previous).map((r) => r.code)).toEqual(["BEM-OE1.1", "BEM-I1.1", "BEM-OE1.2"]);
    expect(emotionalWellbeingRejectedElements(previous)[1].text).toBe("Media del IBSE en Atarfe");
  });

  it("no conserva una redacción territorial modificada aunque coincida su texto de partida", () => {
    const previous = old("0.2");
    const indicator = specific.find(o => o.indicator.code === "BEM-I2.2")!.indicator;
    previous.decisions[indicator.code] = {status: "modified", sourceText: indicator.title, text: "Texto territorial"};
    const next = prepareMunicipalActionPlanDraft("atarfe", m, previous)!;
    expect(next.decisions[indicator.code]).toBeUndefined();
    expect(next.migration?.draft).toEqual(previous);
  });

  it("no toca un borrador ya literal y no migra versiones desconocidas", () => {
    const current = { ...old("1.0"), decisions: {} };
    expect(prepareMunicipalActionPlanDraft("atarfe", m, current)).toBe(current);
    expect(() => prepareMunicipalActionPlanDraft("atarfe", m, old("0.1"))).toThrow(/compatibilidad/);
  });
});

import { ADDICTIONS_MODULE, HEALTHY_AGING_MODULE } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { SUPPORT_DOCUMENTS, getSupportDocument } from "../src/domain/strategy/SupportDocuments";

describe("Procedencia del catálogo y documentación de apoyo", () => {
  const all = (mod: typeof HEALTHY_AGING_MODULE) => [
    mod.strategicObjectiveProvenance,
    ...mod.generalObjectives.map((g) => g.provenance),
    ...mod.generalObjectives.flatMap((g) => g.specificObjectives.flatMap((o) => [o.provenance, o.indicator.provenance])),
  ];

  it("las líneas declaran procedencia en todos sus elementos", () => {
    expect(all(HEALTHY_AGING_MODULE)).toHaveLength(1 + 9 + 36);
    expect(all(ADDICTIONS_MODULE)).toHaveLength(1 + 6 + 24);
    for (const mod of ACTION_PLAN_CATALOG) {
      for (const p of all(mod)) {
        expect(["literal", "adaptado", "propio"]).toContain(p?.kind);
        expect(p?.source.length).toBeGreaterThan(10);
      }
    }
  });

  it("envejecimiento y adicciones conservan su versión y son estructurales: ningún texto nombra un territorio", () => {
    expect(HEALTHY_AGING_MODULE.version).toBe("3.1");
    expect(ADDICTIONS_MODULE.version).toBe("3.1");
    expect(HEALTHY_AGING_MODULE.sourceLabel).toMatch(/Catálogo estructural de COMPÁS/);
    expect(ADDICTIONS_MODULE.sourceLabel).toMatch(/Catálogo estructural de COMPÁS/);
    expect(JSON.stringify([...all(HEALTHY_AGING_MODULE), ...all(ADDICTIONS_MODULE)])).not.toMatch(/Centro/);
  });

  it("cada documento citado existe en el repositorio común, y los adaptados citan al menos uno", () => {
    for (const mod of ACTION_PLAN_CATALOG) {
      for (const p of all(mod)) {
        for (const id of p?.documents ?? []) expect(getSupportDocument(id)).toBeDefined();
        if (p?.kind !== "propio") expect((p?.documents ?? []).length).toBeGreaterThan(0);
      }
    }
    expect(SUPPORT_DOCUMENTS.filter((d) => d.location.kind === "compas").map((d) => d.id).sort()).toEqual(["en-plan-bien", "ena-2017-2024", "ena-2017-2024-evaluacion", "epvsa", "epvsa-indicadores", "epvsa-p01", "epvsa-p03", "epvsa-p04", "epvsa-seguimiento", "esa-2030", "esca", "marco-soledades", "mayores", "orbita", "pesma-a", "plan-infancia-andalucia", "plan-salud-mental-2025-2027", "plan-suicidio-2025-2027", "sns-salud-mental"]);
  });
});

describe("procedencia sin rótulo repetido (28/11/2026)", () => {
  it("la fuente de un elemento propio no repite «Propio de COMPÁS», que ya pone la interfaz", async () => {
    const { EMOTIONAL_WELLBEING_MODULE } = await import("../src/domain/action-plan-catalog/ActionPlanCatalog");
    const sources = EMOTIONAL_WELLBEING_MODULE.generalObjectives.flatMap((g) => g.specificObjectives).map((o) => o.provenance?.source ?? "");
    expect(sources.some((s) => s.startsWith("Propio de COMPÁS"))).toBe(false);
  });
});
