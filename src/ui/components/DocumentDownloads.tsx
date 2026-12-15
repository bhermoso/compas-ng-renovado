import { useState } from "react";
import type { PSLCDocumentModel } from "../../application/psl-c-export/pslcDocumentModel";

/**
 * Descarga de un producto de COMPÁS en Word y en PDF con el motor editorial común (VISUAL-CONTRACT §15).
 * El modelo se construye al pulsar, con los datos del expediente en ese momento.
 */
export function DocumentDownloads({ label, build }: { label: string; build: () => PSLCDocumentModel }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function run(format: "docx" | "pdf") {
    setBusy(true);
    setMessage(`Preparando ${label} en ${format === "docx" ? "Word" : "PDF"}…`);
    try {
      const { downloadEditorialDocument } = await import("../../application/documents/editorialDownload");
      await downloadEditorialDocument(build(), format);
      setMessage(`${label[0].toUpperCase()}${label.slice(1)} descargado en ${format === "docx" ? "Word" : "PDF"}.`);
    } catch {
      setMessage("No se pudo preparar el documento. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="document-downloads" role="group" aria-label={`Descargar ${label}`}>
      <span className="document-downloads__label">Documento: {label}</span>
      <button type="button" disabled={busy} onClick={() => void run("docx")}>Descargar en Word</button>
      <button type="button" disabled={busy} onClick={() => void run("pdf")}>Descargar en PDF</button>
      {message && <span className="document-downloads__status" role="status">{message}</span>}
    </div>
  );
}
