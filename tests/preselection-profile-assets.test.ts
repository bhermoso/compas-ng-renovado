import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ACTION_PLAN_CATALOG } from "../src/domain/action-plan-catalog/ActionPlanCatalog";
import { municipalChoiceLine } from "../src/application/action-plan/municipalChoice";
import { assetsByLine } from "../src/application/action-plan/lineProposalSources";
import { CorrespondenceTablePanel } from "../src/ui/components/CorrespondenceTablePanel";

const lines = ACTION_PLAN_CATALOG.map(municipalChoiceLine);
const lineOf = (re: RegExp) => lines.find(l => re.test(l.title))!;
const assets = [
  { nombre: "Paseos saludables", tematicas: ["Actividad física"], descripcion: "Grupo de paseo semanal", poblacionDestinataria: ["Personas mayores"] },
  { nombre: "Taller de autoestima", tematicas: ["Bienestar emocional", "Género"], descripcion: "Taller para mujeres", poblacionDestinataria: ["Mujeres"] },
];

describe("Activos validados junto a cada línea (§19, 13/12/2026)", () => {
  it("relaciona los activos con las líneas por la tabla declarada de temáticas", () => {
    const map = assetsByLine(assets, lines);
    expect(map.get(lineOf(/h[aá]bitos/i).moduleId)?.map(a => a.nombre)).toEqual(["Paseos saludables"]);
    expect(map.get(lineOf(/bienestar emocional/i).moduleId)?.map(a => a.nombre)).toEqual(["Taller de autoestima"]);
    expect(map.get(lineOf(/equidad/i).moduleId)?.map(a => a.nombre)).toEqual(["Taller de autoestima"]);
  });
  it("la tabla muestra los activos como información y no marca ninguna línea", () => {
    const recs = [{ id: "R1", text: "Abordar. Bienestar emocional y relaciones. Reducir la soledad de las personas mayores que viven solas." }];
    const html = renderToStaticMarkup(createElement(CorrespondenceTablePanel, { municipalityId: "m", profileId: "p", profileValidated: true, recommendations: recs, lines, assets, authorName: "Blas", onSave: () => {} }));
    expect(html).toContain("activos validados: Taller de autoestima");
    expect(html).not.toContain("checked");
  });
});
