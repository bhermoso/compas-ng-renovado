import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { MunicipalDocumentRepository } from "../../domain/repository";
import { PENDING_DOCUMENT_REVIEW } from "../document-files/documentRevisions";

export function archivedHealthReportCandidates(repository?: MunicipalDocumentRepository) {
  return (repository?.documents ?? []).filter(document =>
    document.status !== "archived" && document.status !== "rejected" &&
    !document.tags.includes(PENDING_DOCUMENT_REVIEW) && !!document.sourceText?.trim() &&
    (document.kind === "health-report" ||
      (document.kind === "complementary-study" && /^informe de salud\b/i.test(document.title.trim())))
  );
}

export function linkArchivedHealthReport(workspace: MunicipalityWorkspace, id: string, now: string): MunicipalityWorkspace {
  if (workspace.healthReport) throw new Error("Este expediente ya tiene un Informe de Salud vinculado.");
  const document = archivedHealthReportCandidates(workspace.repository).find(candidate => candidate.id === id);
  if (!document?.sourceText) throw new Error("La ficha no conserva texto del Informe de Salud.");
  return {
    ...workspace,
    healthReport: {
      id: document.id,
      municipalityId: workspace.municipality.identity.id,
      linkedDocumentId: document.id,
      sourceFileName: document.sourceFileName ?? document.title,
      title: document.title,
      authors: [],
      body: { originalText: document.sourceText, charCount: document.sourceText.length, format: "plain", isAuthoritative: true },
      sections: [],
      createdAt: document.createdAt,
      updatedAt: now,
    },
    updatedAt: now,
  };
}
