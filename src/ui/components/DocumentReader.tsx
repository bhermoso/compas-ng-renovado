import { useEffect, useRef, useState } from "react";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { MunicipalDocument } from "../../domain/repository";
import type { HealthReportDocument } from "../../domain/health-report";
import { decodeDocumentOriginal } from "../../application/document-files/documentOriginals";
import { loadOriginalFile } from "../../infrastructure/document-files/originalFiles";
import { DocumentRecordButton } from "./Documentation";
import "./DocumentReader.css";

/** Carga el original guardado en el expediente (Firebase) o, si solo está en este navegador, desde IndexedDB. */
async function loadDocumentOriginal(workspace: MunicipalityWorkspace, doc: MunicipalDocument): Promise<File | undefined> {
  const original = workspace.documentOriginals?.find(o => o.documentId === doc.id);
  return original ? decodeDocumentOriginal(original) : loadOriginalFile(doc.municipalityId, doc.id);
}

const isPdf = (file: File) => file.type === "application/pdf" || /\.pdf$/i.test(file.name);

/**
 * Lector de un documento del expediente: muestra el archivo, no su ficha.
 * Para el Informe de Salud ofrece además el texto por apartados.
 */
export function DocumentReader({ workspace, document: doc, healthReport, onClose }: {
  workspace: MunicipalityWorkspace; document: MunicipalDocument; healthReport?: HealthReportDocument; onClose: () => void;
}) {

  const [file, setFile] = useState<File>();
  const [url, setUrl] = useState<string>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const sections = healthReport && healthReport.linkedDocumentId === doc.id ? [...healthReport.sections].sort((a, b) => a.sortOrder - b.sortOrder).filter(s => s.bodyText.trim()) : [];
  const [mode, setMode] = useState<"original" | "sections">("original");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    let href: string | undefined;
    loadDocumentOriginal(workspace, doc).then(f => {
      if (!active) return;
      setFile(f);
      if (f && isPdf(f)) { href = URL.createObjectURL(f); setUrl(href); }
      if (!f && sections.length) setMode("sections");
    }).catch(e => { if (active) setError((e as Error).message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; if (href) URL.revokeObjectURL(href); };
    // El documento identifica la carga; las secciones dependen del mismo Informe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc.id]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function download() {
    if (!file) return;
    const href = URL.createObjectURL(file);
    const a = window.document.createElement("a");
    a.href = href; a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  return <div className="doc-reader" role="dialog" aria-modal="true" aria-label={`Lectura: ${doc.title}`}>
    <header className="doc-reader__bar">
      <h2>{doc.title}</h2>
      {sections.length > 0 && file && <div className="doc-reader__modes" role="group" aria-label="Forma de lectura">
        <button type="button" aria-pressed={mode === "original"} onClick={() => setMode("original")}>Documento</button>
        <button type="button" aria-pressed={mode === "sections"} onClick={() => setMode("sections")}>Por apartados</button>
      </div>}
      <div className="doc-reader__actions">
        {file && <button className="accion accion--consulta" type="button" onClick={download}>Descargar</button>}
        <DocumentRecordButton documentId={doc.id} before={onClose}>Ficha</DocumentRecordButton>
        <button type="button" ref={closeRef} onClick={onClose}>Cerrar</button>
      </div>
    </header>
    <div className="doc-reader__body">
      {loading && <p className="doc-reader__state">Abriendo el documento…</p>}
      {!loading && mode === "original" && url && <iframe className="doc-reader__pdf" src={url} title={doc.title} />}
      {!loading && mode === "original" && file && !url && <p className="doc-reader__state">Este archivo ({file.name}) no se puede mostrar aquí. <button type="button" onClick={download}>Descargarlo</button></p>}
      {!loading && !file && mode === "original" && <p className="doc-reader__state">{error || "El expediente no tiene el archivo de este documento."} <DocumentRecordButton documentId={doc.id} before={onClose}>Adjuntarlo desde la ficha</DocumentRecordButton></p>}
      {!loading && mode === "sections" && <article className="doc-reader__text">
        {sections.map(s => <section key={s.key + s.sortOrder}><h3>{s.title}</h3>{s.bodyText.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</section>)}
      </article>}
    </div>
  </div>;
}
