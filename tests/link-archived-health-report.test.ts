import { expect, it } from "vitest";
import { createCompleteMunicipalityWorkspace } from "../src/application/workspace";
import { addMunicipalDocument } from "../src/domain/repository";
import { archivedHealthReportCandidates, linkArchivedHealthReport } from "../src/application/health-report/linkArchivedHealthReport";

it("vincula el texto archivado conservando las fichas y los antecedentes", () => {
  const workspace = createCompleteMunicipalityWorkspace({ id: "ensayo", name: "Ensayo" });
  workspace.repository = addMunicipalDocument(workspace.repository, {
    id: "anterior", title: "Informe histórico", kind: "health-report", sourceText: "Antecedente",
  });
  workspace.repository = addMunicipalDocument(workspace.repository, {
    id: "reciente", title: "Informe de salud 2019", kind: "complementary-study", sourceText: "Diagnóstico disponible",
  });
  workspace.repository = addMunicipalDocument(workspace.repository, {
    id: "sin-texto", title: "Informe sin transcripción", kind: "health-report",
  });

  expect(archivedHealthReportCandidates(workspace.repository).map(document => document.id)).toEqual(["anterior", "reciente"]);
  const next = linkArchivedHealthReport(workspace, "reciente", "2026-12-12T00:00:00Z");
  expect(next.repository).toBe(workspace.repository);
  expect(next.healthReport?.linkedDocumentId).toBe("reciente");
  expect(next.healthReport?.body.originalText).toBe("Diagnóstico disponible");
  expect(() => linkArchivedHealthReport(next, "anterior", next.updatedAt)).toThrow("ya tiene");
});
