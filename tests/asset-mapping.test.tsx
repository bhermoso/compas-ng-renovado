import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { MunicipalityWorkspace } from "../src/domain/workspace";
import { compareAssetMappings, mappingPlan, recordAssetMapping, type MappingInput } from "../src/application/localiza-assets/assetMapping";
import { AssetMappingPanel } from "../src/ui/components/AssetMappingPanel";

const now = "2026-12-09T21:00:00Z";
const plan = { schemaVersion: 1, municipalityId: "m", generatedAt: "2026-12-01T10:00:00Z",
  status: "validated", prioritySelectionId: "decision", validatedBy: "Equipo",
  moduleVersions: [{ moduleId: "line", version: "1" }, { moduleId: "other", version: "1" }],
  lineEvaluationFrameworks: [{ moduleId: "line", moduleTitle: "Bienestar emocional", complete: true },
    { moduleId: "other", moduleTitle: "Otra línea", complete: true }],
  paragraphs: [{ heading: true, text: "Bienestar emocional" }] };
const workspace = { municipality: { identity: { id: "m" } },
  validatedActionPlans: [plan], deliberativePrioritySelection: { id: "decision", municipalityId: "m", adoptedModuleIds: ["line"] },
  repository: { documents: [{ id: "loc", municipalityId: "m", kind: "localiza-salud", status: "uploaded", title: "Localiza" },
    { id: "session", municipalityId: "m", kind: "qualitative-material", status: "uploaded", title: "Acta del mapeo" }] },
  evidenceStore: { atoms: [{ id: "a", kind: "asset", title: "Centro", content: "Centro\tDescripción\tCualquiera\tMayores\tSalud\tMunicipio\tLocalidad\thttps://example.org", provenance: { documentId: "loc" } }] },
  assetCandidates: [{ id: "pending", municipalityId: "m", name: "Biblioteca", origin: { documentId: "session", documentTitle: "Acta del mapeo", locator: "p. 1" },
    status: "pendiente", history: [{ status: "pendiente", by: "Equipo", at: now }] }],
} as unknown as MunicipalityWorkspace;
const input: MappingInput = { planGeneratedAt: plan.generatedAt, moduleId: "line", sessionDate: "2026-12-09",
  instrument: "Sesión comunitaria", documentId: "session", locator: "p. 1-2", recordedBy: "Equipo",
  resourceIds: ["a"], reviewedCandidateIds: ["pending"], identified: [{ name: "Huerto", locator: "p. 2" }], note: "Resultado de la sesión" };

describe("Mapeo sobre líneas priorizadas (CONTRACT-ASSET-CAPACITY §6)", () => {
  it("solo permite líneas adoptadas que figuran en el Plan validado de la decisión vigente", () => {
    expect(mappingPlan(workspace, true)?.lines.map(l => l.moduleId)).toEqual(["line"]);
    expect(mappingPlan(workspace, false)).toBeUndefined();
    expect(mappingPlan({ ...workspace, validatedActionPlans: [] }, true)).toBeUndefined();
    expect(() => recordAssetMapping(workspace, true, { ...input, moduleId: "other" }, now, "map")).toThrow(/Plan/);
    expect(() => recordAssetMapping(workspace, true, { ...input, planGeneratedAt: "otro" }, now, "map")).toThrow(/Plan/);
  });
  it("conserva Plan y decisión sin cambios y añade candidatos pendientes con procedencia", () => {
    const before = JSON.stringify(workspace);
    const next = recordAssetMapping(workspace, true, input, now, "map");
    expect(next.validatedActionPlans).toBe(workspace.validatedActionPlans);
    expect(next.deliberativePrioritySelection).toBe(workspace.deliberativePrioritySelection);
    expect(next.assetCandidates?.map(c => c.status)).toEqual(["pendiente", "pendiente"]);
    expect(next.assetCandidates?.[1].origin).toMatchObject({ documentId: "session", locator: "p. 2" });
    expect(next.assetMappings?.[0]).toMatchObject({ id: "map", sessionDate: input.sessionDate, planGeneratedAt: plan.generatedAt,
      resources: [{ atomId: "a", nombre: "Centro" }], reviewedCandidates: [{ id: "pending", name: "Biblioteca" }],
      identifiedCandidates: [{ id: "candidato-mapeo-map-0", name: "Huerto" }] });
    expect(JSON.stringify(workspace)).toBe(before);
  });
  it("rechaza datos sin trazabilidad, recursos ajenos y fechas incompatibles", () => {
    for (const change of [{ documentId: "loc" }, { locator: "" }, { sessionDate: "2026-11-30" },
      { sessionDate: "2026-12-10" }, { sessionDate: "2026-12-32" }, { resourceIds: ["ausente"] },
      { reviewedCandidateIds: ["ausente"] }, { identified: [{ name: "Huerto" }] }]) {
      expect(() => recordAssetMapping(workspace, true, { ...input, ...change }, now, "map")).toThrow();
    }
  });
  it("compara sesiones sin eliminar registros ni interpretar ausencia como desaparición", () => {
    const first = recordAssetMapping(workspace, true, input, now, "map1");
    const second = recordAssetMapping(first, true, { ...input, resourceIds: [], identified: [], note: "Nueva sesión" }, now, "map2");
    const [a, b] = second.assetMappings!;
    expect(compareAssetMappings(a, b).noLongerMentioned.map(r => r.atomId)).toEqual(["a"]);
    expect(second.assetCandidates).toEqual(first.assetCandidates);
    expect(second.assetMappings).toHaveLength(2);
    expect(() => compareAssetMappings(a, { ...b, municipalityId: "otro" })).toThrow();
  });
  it("conserva el historial visible sin permiso de edición", () => {
    const next = recordAssetMapping(workspace, true, input, now, "map");
    const html = renderToStaticMarkup(createElement(AssetMappingPanel, { workspace: next, decisionCurrent: false, authorName: "" }));
    expect(html).toContain("Historial de mapeos (1)");
    expect(html).toContain("Huerto");
    expect(html).not.toContain("Registrar una sesión de mapeo");
  });
});
