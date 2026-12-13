import { describe, expect, it } from "vitest";
import { ACTION_PLAN_CATALOG } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { municipalChoiceLine } from "../src/application/action-plan/municipalChoice";
import { proposeCorrespondence } from "../src/application/action-plan/correspondenceProposal";
import { assetsByLine, EQUITY_PATTERN } from "../src/application/action-plan/lineProposalSources";

const lines = ACTION_PLAN_CATALOG.map(municipalChoiceLine);
const lineOf = (re: RegExp) => lines.find(l => re.test(l.title))!;
const recs = [{ id: "R1", text: "Abordar. Bienestar emocional y relaciones. Reducir la soledad de las personas mayores que viven solas." }];
const assets = [
  { nombre: "Paseos saludables", tematicas: ["Actividad física"], descripcion: "Grupo de paseo semanal", poblacionDestinataria: ["Personas mayores"] },
  { nombre: "Taller de autoestima", tematicas: ["Bienestar emocional", "Género"], descripcion: "Taller para mujeres", poblacionDestinataria: ["Mujeres"] },
];

describe("Preselección por Perfil, activos y equidad (§19)", () => {
  it("relaciona los activos con las líneas por la tabla declarada de temáticas", () => {
    const map = assetsByLine(assets, lines);
    expect(map.get(lineOf(/h[aá]bitos/i).moduleId)?.map(a => a.nombre)).toEqual(["Paseos saludables"]);
    expect(map.get(lineOf(/bienestar emocional/i).moduleId)?.map(a => a.nombre)).toEqual(["Taller de autoestima"]);
    expect(map.get(lineOf(/equidad/i).moduleId)?.map(a => a.nombre)).toEqual(["Taller de autoestima"]);
  });
  it("preselecciona la línea que nombra la recomendación e incluye un objetivo de equidad si el catálogo lo tiene", () => {
    const { rows, reasons } = proposeCorrespondence(recs, lines, assets);
    const line = lineOf(/bienestar emocional/i);
    expect(rows.map(r => r.moduleId)).toEqual([line.moduleId]);
    const specifics = line.generals.flatMap(g => g.specifics);
    const hasEquity = specifics.some(s => EQUITY_PATTERN.test(`${s.label} ${s.indicator ?? ""}`));
    const chosen = specifics.filter(s => rows[0].specificCodes.includes(s.code));
    if (hasEquity && chosen.length) expect(chosen.some(s => EQUITY_PATTERN.test(`${s.label} ${s.indicator ?? ""}`))).toBe(true);
    for (const code of rows[0].specificCodes) expect(reasons[`R1|${code}`]?.length).toBeGreaterThan(0);
  });
  it("las líneas que solo apoyan los activos se sugieren sin preseleccionar", () => {
    const { rows, assetOnlyLines } = proposeCorrespondence(recs, lines, assets);
    expect(rows.some(r => r.moduleId === lineOf(/h[aá]bitos/i).moduleId)).toBe(false);
    expect(assetOnlyLines.map(l => l.moduleId)).toContain(lineOf(/h[aá]bitos/i).moduleId);
  });
  it("sin activos sigue proponiendo desde el Perfil", () => {
    expect(proposeCorrespondence(recs, lines).rows).toHaveLength(1);
  });
});

describe("Perspectiva de equidad en cualquier expediente", () => {
  it("una recomendación que nombra un eje de desigualdad se relaciona también con la línea de Equidad", () => {
    const { rows, reasons } = proposeCorrespondence([{ id: "R4", text: "Abordar. Actividad física y alimentación. Llegar a las mujeres de menor renta." }], lines);
    const eq = lineOf(/equidad/i);
    const row = rows.find(r => r.moduleId === eq.moduleId)!;
    expect(row.specificCodes).toEqual(eq.generals.flatMap(g => g.specifics).map(s => s.code));
    expect(reasons[`R4|${row.specificCodes[0]}`][0]).toContain("perspectiva de equidad");
  });
  it("señala las líneas sin objetivos de equidad en el catálogo", () => {
    const { equityGaps } = proposeCorrespondence([{ id: "R9", text: "Conocer. Tabaco, alcohol y otras drogas. Conocer el consumo." }], lines);
    expect(equityGaps).toEqual([lineOf(/adicciones/i).title]);
  });
});

describe("Preselección por el contenido de la recomendación (13/12/2026)", () => {
  it("si el encabezado no nombra ninguna línea, la reconoce por su cuerpo con la tabla general", () => {
    const { rows, reasons } = proposeCorrespondence([{ id: "R2", text: "Cuidar a quien cuida", body: "Apoyar a las personas cuidadoras de mayores que viven solas, con riesgo de soledad no deseada." }], lines);
    // El contenido nombra sobre todo la soledad: la línea con más objetivos que la reconocen es Bienestar emocional.
    expect(rows.map(r => r.moduleId)).toContain(lineOf(/bienestar emocional/i).moduleId);
    expect(Object.values(reasons).flat().some(r => /por su contenido/.test(r))).toBe(true);
  });
  it("las recomendaciones de método no se relacionan por contenido", () => {
    expect(proposeCorrespondence([{ id: "R5", text: "Participación de quienes no estuvieron", body: "Comprobar con vecinas y vecinos la soledad y las redes de apoyo." }], lines).rows).toEqual([]);
  });
});

describe("Recomendación titulada solo con su tipo (Padul, 13/12/2026)", () => {
  it("se relaciona por su fundamento aunque solo lo reconozca un objetivo", () => {
    const { rows } = proposeCorrespondence([{ id: "R1", text: "Contrastar", body: "Contrastar. Revisar el alcance de los apoyos de bienestar emocional que ya existen y cómo se informa y orienta hacia ellos." }], lines);
    expect(rows.map(r => r.moduleId)).toContain(lineOf(/bienestar emocional/i).moduleId);
  });
});

describe("Padul: el fundamento no convierte en recomendación de método (13/12/2026)", () => {
  it("una recomendación «Contrastar» sobre prevención cardiovascular va a Hábitos saludables", () => {
    const { rows } = proposeCorrespondence([{ id: "R2", text: "Contrastar", body: "Contrastar. Revisar la cobertura de las actuaciones de prevención y seguimiento cardiovascular que ya se realizan y contrastar la morbilidad con un corte municipal reciente." }], lines);
    expect(rows.map(r => r.moduleId)).toContain(lineOf(/h[aá]bitos/i).moduleId);
  });
});

describe("Padul con el texto tal como llega (sin título propio, 13/12/2026)", () => {
  it("R2 y R3 se relacionan por su contenido", () => {
    const r2 = "Contrastar. Revisar la cobertura de las actuaciones de prevención y seguimiento cardiovascular que ya se realizan y contrastar la morbilidad con un corte municipal reciente.";
    const r3 = "Contrastar. Revisar cómo llegan la información y la orientación sobre los apoyos existentes ante el desempleo, especialmente cuando se prolonga y en la sección 01-001.";
    const { rows } = proposeCorrespondence([{ id: "R2", text: r2, body: r2 }, { id: "R3", text: r3, body: r3 }], lines);
    expect(rows.filter(r => r.recommendationId === "R2").map(r => r.moduleId)).toContain(lineOf(/h[aá]bitos/i).moduleId);
    expect(rows.filter(r => r.recommendationId === "R3").length).toBeGreaterThan(0);
  });
});
