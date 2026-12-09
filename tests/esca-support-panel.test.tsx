import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createCompleteMunicipalityWorkspace } from "../src/application/workspace/CreateMunicipalityWorkspace";
import { readEscaCoverage } from "../src/application/community-health/escaCoverage";
import { EscaSupportPanel } from "../src/ui/components/EscaSupportPanel";

function workspace(id: string, ineCode: string) {
  return createCompleteMunicipalityWorkspace({ id, name: id, province: "Granada", ineCode });
}

describe("Apoyo documental ESCA en Diagnóstico territorial", () => {
  it.each([
    ["atarfe", "18022", "Atarfe", ["Atarfe"]],
    ["alfacar", "18011", "Alfacar", ["Alfacar", "Cogollos Vega", "Güevéjar", "Nívar", "Víznar"]],
    ["loja", "18122", "Loja", ["Loja", "Zagra"]],
    ["zagra", "18913", "Loja", ["Loja", "Zagra"]],
    ["fuente-vaqueros", "18079", "Santa Fe", ["Santa Fe", "Chauchina", "Chimeneas", "Cijuela", "Fuente Vaqueros", "Láchar"]],
    ["padul", "18150", "Valle de Lecrín", ["Dúrcal", "Padul", "Albuñuelas", "Nigüelas", "Villamena", "El Pinar", "El Valle", "Lecrín"]],
    ["la-zubia", "18193", "La Zubia", ["La Zubia", "Cájar", "Monachil"]],
  ])("muestra la adscripción municipal de %s", (id, ineCode, name, municipalities) => {
    expect(readEscaCoverage(workspace(id, ineCode))).toMatchObject({
      name, municipalities, isSingleMunicipality: municipalities.length === 1,
    });
  });

  it("expone la discrepancia documental en UGC compartidas y omite ámbitos sin cotejar", () => {
    const single = renderToStaticMarkup(<EscaSupportPanel workspace={workspace("atarfe", "18022")} />);
    const shared = renderToStaticMarkup(<EscaSupportPanel workspace={workspace("zagra", "18913")} />);
    expect(single).toContain("presenta ese documento al equipo");
    expect(shared).toContain("Si ninguno cumple el criterio, elabora un estudio para toda la UGC");
    expect(shared).toContain("el anexo del checklist permite remitir");
    expect(renderToStaticMarkup(<EscaSupportPanel workspace={workspace("otro", "18999")} />)).toBe("");
  });

  it("reconoce por su identificador los expedientes sin código INE en la identidad", () => {
    const lachar = createCompleteMunicipalityWorkspace({ id: "lachar", name: "Láchar", province: "Granada" });
    const alhama = createCompleteMunicipalityWorkspace({ id: "alhama-de-granada", name: "Alhama de Granada", province: "Granada", territorialType: "mancomunidad" });
    expect(readEscaCoverage(lachar)?.name).toBe("Santa Fe");
    expect(readEscaCoverage(alhama)?.municipalities).toContain("Zafarraya");
  });

  it("consulta solo documentación vigente o disponible en el propio expediente", () => {
    const current = workspace("loja", "18122");
    const doc = {
      id: "informe", municipalityId: "loja", kind: "health-report" as const, title: "Informe de Loja",
      status: "uploaded" as const, source: {}, tags: [], createdAt: "2026-12-03", updatedAt: "2026-12-03",
    };
    current.repository.documents = [
      doc,
      { ...doc, id: "archivado", status: "archived" },
      { ...doc, id: "otra-ugc", documentNature: "ugc-clinical-assistance-report", ugc: "Alfacar", kind: "other" },
      { ...doc, id: "loja-ugc", documentNature: "ugc-clinical-assistance-report", ugc: "Loja", kind: "other" },
    ];
    const result = readEscaCoverage(current);
    expect(result?.healthReportReferences.map(row => row.id)).toEqual(["informe"]);
    expect(result?.documentsByUgc.map(row => row.id)).toEqual(["loja-ugc"]);
    expect(result?.actionPlanValidated).toBe(false);
  });
});
