import { useState } from "react";
import {
  ASSET_CANDIDATE_STATUS_LABEL, candidateCounts, createCandidates, declareMatch, discardCandidate, parseCandidateRows, reopenCandidate,
  type AssetCandidate, type AssetCandidateStatus,
} from "../../application/localiza-assets/assetCandidates";

const day = (iso: string) => new Date(iso).toLocaleDateString("es-ES");

/**
 * Candidatos pendientes de registro en Localiza Salud (CONTRACT-ASSET-CAPACITY §3).
 * No cuentan como activos. Cada decisión la declara una persona y es reversible.
 */
export function AssetCandidatesPanel({ municipalityId, candidates, documents, localizaRecords, authorName, onChange }: {
  municipalityId: string;
  candidates: readonly AssetCandidate[];
  /** Documentos del expediente que pueden señalar candidatos. */
  documents: readonly { id: string; title: string }[];
  /** Registros de Localiza Salud del expediente, para declarar coincidencias. */
  localizaRecords: readonly { atomId: string; nombre: string }[];
  authorName: string;
  /** Sustituye la lista de candidatos del expediente; sin él, solo lectura. */
  onChange?: (next: AssetCandidate[]) => void;
}) {
  const mine = candidates.filter(c => c.municipalityId === municipalityId);
  const counts = candidateCounts(mine);
  const [filter, setFilter] = useState<AssetCandidateStatus>("pendiente");
  const [documentId, setDocumentId] = useState("");
  const [pasted, setPasted] = useState("");
  const [author, setAuthor] = useState(authorName);
  const [message, setMessage] = useState("");
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [reason, setReason] = useState<Record<string, string>>({});
  const readOnly = !onChange;

  const replace = (updated: AssetCandidate) => onChange?.(candidates.map(c => c.id === updated.id ? updated : c));
  const act = (fn: () => AssetCandidate) => {
    try { replace(fn()); setMessage(""); } catch (error) { setMessage(error instanceof Error ? error.message : String(error)); }
  };

  function load() {
    const document = documents.find(d => d.id === documentId);
    try {
      if (!document) throw new Error("Elige el documento del expediente que señala los recursos.");
      const rows = parseCandidateRows(pasted);
      if (rows.length === 0) throw new Error("Pega al menos una fila con el nombre del recurso.");
      const { created, skipped } = createCandidates({
        municipalityId, origin: { documentId: document.id, documentTitle: document.title }, rows, existing: candidates, by: author,
      });
      onChange?.([...candidates, ...created]);
      setPasted("");
      setMessage(`${created.length} candidatos cargados como pendientes${skipped ? `; ${skipped} filas omitidas porque ya constaban o no tenían nombre` : ""}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  }

  const shown = mine.filter(c => c.status === filter);
  return <section className="workspace-panel asset-candidates">
    <div className="panel-header">
      <div>
        <p className="eyebrow">Activos para la salud</p>
        <h3>Candidatos pendientes de registro en Localiza Salud</h3>
      </div>
      <p className="panel-note">Recursos que señalan otras fuentes del expediente. No cuentan como activos: solo entra en la lectura del Perfil lo que consta en Localiza Salud. Cada coincidencia o descarte lo declara una persona y se puede deshacer.</p>
    </div>
    <p role="status">{counts.pendiente} pendientes · {counts.coincide} con coincidencia declarada · {counts.descartado} descartados</p>

    {!readOnly && <details className="asset-candidates__load">
      <summary>Cargar candidatos desde una tabla</summary>
      <p>Una fila por recurso: nombre, descripción y localizador (página, fila o apartado del documento), separados por tabulador, punto y coma o coma. El localizador es obligatorio en cada fila; si falta alguno no se carga el lote. Todos entran como pendientes.</p>
      <label>Documento de origen{" "}
        <select value={documentId} onChange={event => setDocumentId(event.currentTarget.value)}>
          <option value="">Elige un documento del expediente</option>
          {documents.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
        </select>
      </label>
      <label>Filas <textarea rows={6} value={pasted} onChange={event => setPasted(event.currentTarget.value)} /></label>
      <label>Quién carga <input value={author} onChange={event => setAuthor(event.currentTarget.value)} /></label>
      <p><button type="button" className="tp-panel__open-btn" onClick={load}>Cargar candidatos</button></p>
    </details>}

    <p className="asset-candidates__filter">
      {(["pendiente", "coincide", "descartado"] as const).map(status =>
        <button key={status} type="button" aria-pressed={filter === status} onClick={() => setFilter(status)}>
          {ASSET_CANDIDATE_STATUS_LABEL[status]} ({counts[status]})
        </button>)}
    </p>
    {shown.length === 0
      ? <p>No hay candidatos en este estado.</p>
      : <ul className="asset-candidates__list">{shown.map(candidate => {
        const last = candidate.history.at(-1);
        return <li key={candidate.id}>
          <p><strong>{candidate.name}</strong>{candidate.description && <> · {candidate.description}</>}</p>
          <p className="panel-note">{candidate.origin.documentTitle}{candidate.origin.locator ? ` · ${candidate.origin.locator}` : " · falta localizador documental (registro anterior; requiere cotejo)"}
            {last && ` · ${ASSET_CANDIDATE_STATUS_LABEL[candidate.status].toLowerCase()} por ${last.by} el ${day(last.at)}`}
            {candidate.localizaRecord && ` · registro: ${candidate.localizaRecord.nombre}`}
            {candidate.discardReason && ` · motivo: ${candidate.discardReason}`}</p>
          {!readOnly && (candidate.status === "pendiente"
            ? <div className="asset-candidates__actions">
              <label>Coincide con{" "}
                <select value={choice[candidate.id] ?? ""} onChange={event => setChoice({ ...choice, [candidate.id]: event.currentTarget.value })}>
                  <option value="">Registro de Localiza Salud</option>
                  {localizaRecords.map(r => <option key={r.atomId} value={r.atomId}>{r.nombre}</option>)}
                </select>
              </label>{" "}
              <button type="button" disabled={!choice[candidate.id]} onClick={() => act(() => {
                const record = localizaRecords.find(r => r.atomId === choice[candidate.id]);
                return declareMatch(candidate, record ?? { atomId: "", nombre: "" }, author);
              })}>Declarar coincidencia</button>{" "}
              <label>Motivo <input value={reason[candidate.id] ?? ""} onChange={event => setReason({ ...reason, [candidate.id]: event.currentTarget.value })} /></label>{" "}
              <button className="accion accion--borrado" type="button" disabled={!reason[candidate.id]?.trim()} onClick={() => act(() => discardCandidate(candidate, reason[candidate.id] ?? "", author))}>Descartar</button>
            </div>
            : <button type="button" onClick={() => act(() => reopenCandidate(candidate, author))}>Volver a pendiente</button>)}
        </li>;
      })}</ul>}
    {readOnly && <p className="panel-note">Para registrar decisiones hace falta recuperar el expediente compartido con permiso de edición.</p>}
    {message && <p role="status">{message}</p>}
  </section>;
}
