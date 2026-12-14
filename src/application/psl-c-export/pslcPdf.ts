/**
 * pslcPdf
 *
 * Serialización PDF del modelo documental institucional, el mismo que alimenta el DOCX. Desde el
 * 14/12/2026 lo maqueta el motor editorial común (documents/editorialPdf), con el mismo diseño que el
 * Word. No usa el DOM como fuente; no exporta nada que no esté en el modelo.
 */

import type { jsPDF } from "jspdf";
import type { LocalHealthProfileArtifact } from "../../domain/health-profile-artifact";
import type { PSLCDocumentModel } from "./pslcDocumentModel";
import { buildPSLCDocumentModel, pslcDocxFileName } from "./pslcDocumentModel";
import { buildEditorialPdf } from "../documents/editorialPdf";
import { loadEditorialFonts, type EditorialFonts } from "../documents/editorialFonts";

export function pslcPdfFileName(artifact: LocalHealthProfileArtifact): string {
  return pslcDocxFileName(artifact).replace(/\.docx$/, ".pdf");
}

export function buildPSLCPdf(model: PSLCDocumentModel, fonts?: EditorialFonts): jsPDF {
  return buildEditorialPdf(model, fonts);
}

/** Serializa el artefacto congelado a un Blob PDF (navegador), con la tipografía incrustada. */
export async function exportPSLCArtifactToPdfBlob(
  artifact: LocalHealthProfileArtifact
): Promise<{ blob: Blob; fileName: string }> {
  const model = buildPSLCDocumentModel(artifact);
  const blob = buildPSLCPdf(model, await loadEditorialFonts()).output("blob");
  return { blob, fileName: pslcPdfFileName(artifact) };
}

/** Serializa el artefacto congelado a Uint8Array (Node: tests, scripts). */
export async function exportPSLCArtifactToPdfBuffer(
  artifact: LocalHealthProfileArtifact
): Promise<Uint8Array> {
  const model = buildPSLCDocumentModel(artifact);
  return new Uint8Array(buildPSLCPdf(model).output("arraybuffer"));
}
