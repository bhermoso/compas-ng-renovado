/**
 * pslcDocx
 *
 * Serialización DOCX del modelo documental institucional. La estructura y el contenido proceden
 * íntegramente del modelo (capa pura); desde el 14/12/2026 los maqueta el motor editorial común
 * (documents/editorialDocx): portada, índice, cabeceras, tablas y destacados con el diseño de COMPÁS.
 */

import { Packer, type Document } from "docx";
import type { LocalHealthProfileArtifact } from "../../domain/health-profile-artifact";
import type { PSLCDocumentModel } from "./pslcDocumentModel";
import { buildPSLCDocumentModel } from "./pslcDocumentModel";
import { buildEditorialDocx } from "../documents/editorialDocx";
import { loadEditorialFonts, type EditorialFonts } from "../documents/editorialFonts";

export function buildPSLCDocx(model: PSLCDocumentModel, fonts?: EditorialFonts): Document {
  return buildEditorialDocx(model, fonts);
}

/** Serializa el artefacto congelado a un Blob DOCX (navegador), con la tipografía incrustada. */
export async function exportPSLCArtifactToDocxBlob(
  artifact: LocalHealthProfileArtifact
): Promise<{ blob: Blob; fileName: string }> {
  const model = buildPSLCDocumentModel(artifact);
  const blob = await Packer.toBlob(buildPSLCDocx(model, await loadEditorialFonts()));
  return { blob, fileName: model.fileName };
}

/** Serializa el artefacto congelado a Buffer (entorno Node: tests, scripts). */
export async function exportPSLCArtifactToDocxBuffer(
  artifact: LocalHealthProfileArtifact
): Promise<Buffer> {
  const model = buildPSLCDocumentModel(artifact);
  return Packer.toBuffer(buildPSLCDocx(model));
}
