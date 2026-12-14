import { Packer } from "docx";
import type { PSLCDocumentModel } from "../psl-c-export/pslcDocumentModel";
import { buildEditorialDocx } from "./editorialDocx";
import { buildEditorialPdf } from "./editorialPdf";
import { loadEditorialFonts } from "./editorialFonts";

/** Descarga un documento del motor editorial en Word o en PDF, con la tipografía de COMPÁS. */
export async function downloadEditorialDocument(model: PSLCDocumentModel, format: "docx" | "pdf"): Promise<void> {
  const fonts = await loadEditorialFonts();
  const blob = format === "docx" ? await Packer.toBlob(buildEditorialDocx(model, fonts)) : buildEditorialPdf(model, fonts).output("blob");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = model.fileName.replace(/\.(docx|pdf)$/i, "") + "." + format;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
