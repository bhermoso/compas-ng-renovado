import { Packer } from "docx";
import { buildPSLCDocx, buildPSLCPdf, type PSLCDocumentModel } from "../psl-c-export";
import { loadEditorialFonts } from "../documents/editorialFonts";

export async function downloadInitialLocalHealthPlan(model: PSLCDocumentModel, format: "docx" | "pdf") {
 const fonts = await loadEditorialFonts();
 const blob = format === "docx" ? await Packer.toBlob(buildPSLCDocx(model, fonts)) : buildPSLCPdf(model, fonts).output("blob");
 const url = URL.createObjectURL(blob);
 const link = document.createElement("a");
 link.href = url;
 link.download = model.fileName.replace(/\.docx$/, "." + format);
 document.body.appendChild(link);
 link.click();
 link.remove();
 setTimeout(() => URL.revokeObjectURL(url), 1000);
}
