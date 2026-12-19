import { useState } from "react";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import { compareAssetMappings, mappingPlan, type MappingInput } from "../../application/localiza-assets/assetMapping";
import { profileAssetCapacity } from "../../application/localiza-assets/profileAssetCapacity";
import { PARTICIPATION_LABELS } from "../../application/localiza-assets/localizaAssetRecord";
import type { CandidateRow } from "../../application/localiza-assets/assetCandidates";

const toggle = (ids: string[], id: string) => ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id];

export function AssetMappingPanel({ workspace, decisionCurrent, authorName, onRecord }: {
  workspace: MunicipalityWorkspace;
  decisionCurrent: boolean;
  authorName: string;
  onRecord?: (input: MappingInput) => void | Promise<void>;
}) {
  const basis = mappingPlan(workspace, decisionCurrent);
  const capacity = profileAssetCapacity(workspace);
  const history = (workspace.assetMappings ?? []).filter(m => m.municipalityId === workspace.municipality.identity.id)
    .sort((a, b) => b.sessionDate.localeCompare(a.sessionDate) || b.recordedAt.localeCompare(a.recordedAt));
  const [moduleId, setModuleId] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [instrument, setInstrument] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [locator, setLocator] = useState("");
  const [author, setAuthor] = useState(authorName);
  const [resourceIds, setResourceIds] = useState<string[]>([]);
  const [reviewedCandidateIds, setReviewed] = useState<string[]>([]);
  const [identified, setIdentified] = useState<CandidateRow[]>([]);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const documents = workspace.repository.documents.filter(d =>
    d.municipalityId === workspace.municipality.identity.id && d.kind !== "localiza-salud" &&
    d.status !== "archived" && d.status !== "rejected");
  async function save() {
    try {
      if (!basis || !onRecord) return;
      await onRecord({ planGeneratedAt: basis.plan.generatedAt, moduleId, sessionDate, instrument,
        documentId, locator, recordedBy: author, resourceIds, reviewedCandidateIds, identified, note });
      setResourceIds([]); setReviewed([]); setIdentified([]); setNote(""); setMessage("Mapeo registrado en el expediente. Comprueba el estado de sincronización.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  }
  return <section className="workspace-panel">
    <div className="panel-header"><div><p className="eyebrow">Mapear · después de planificar</p>
      <h3>Mapeo comunitario de activos por línea</h3></div></div>
    <p>Registra los recursos de Localiza Salud que la comunidad o el equipo técnico conecta con una línea del Plan validado. Los nuevos recursos identificados entran como candidatos pendientes; el mapeo no adopta líneas, no valida activos ni modifica el Plan.</p>
    {!basis ? <p>Para registrar un mapeo nuevo hace falta un Plan de Acción validado vinculado a la decisión vigente del Grupo Motor, con líneas identificables.</p>
      : !onRecord ? <p>Recupera el expediente compartido con permiso de edición para registrar una sesión.</p>
      : <details>
        <summary>Registrar una sesión de mapeo</summary>
        <p>Plan validado: {basis.plan.generatedAt.slice(0, 10)}. Registra una línea por sesión o instrumento.</p>
        <label>Línea <select value={moduleId} onChange={e => setModuleId(e.currentTarget.value)}>
          <option value="">Elige la línea</option>{basis.lines.map(l => <option key={l.moduleId} value={l.moduleId}>{l.title}</option>)}
        </select></label>
        <label>Fecha de la sesión <input type="date" value={sessionDate} onChange={e => setSessionDate(e.currentTarget.value)} /></label>
        <label>Sesión o instrumento <input value={instrument} onChange={e => setInstrument(e.currentTarget.value)} placeholder="Identificación del instrumento utilizado" /></label>
        <label>Documento de origen <select value={documentId} onChange={e => setDocumentId(e.currentTarget.value)}>
          <option value="">Selecciona el documento del expediente</option>{documents.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
        </select></label>
        <label>Localizador de la sesión <input value={locator} onChange={e => setLocator(e.currentTarget.value)} placeholder="Página, apartado o fila" /></label>
        <label>Quién registra <input value={author} onChange={e => setAuthor(e.currentTarget.value)} /></label>
        <fieldset><legend>Recursos de Localiza conectados a esta línea, según lo declarado en la sesión</legend>
          {capacity.records.length === 0 && <p>No hay registros estructurados de Localiza Salud disponibles.</p>}
          {capacity.records.map(r => <label key={r.atomId}><input type="checkbox" checked={resourceIds.includes(r.atomId)}
            onChange={() => setResourceIds(prev => toggle(prev, r.atomId))} /> {r.nombre} · {PARTICIPATION_LABELS[r.identificacionParticipativa]}</label>)}
        </fieldset>
        <fieldset><legend>Candidatos pendientes que se han revisado en la sesión (no cambia su estado)</legend>
          {capacity.pendingCandidates.length === 0 && <p>No hay candidatos pendientes.</p>}
          {capacity.pendingCandidates.map(c => <label key={c.id}><input type="checkbox" checked={reviewedCandidateIds.includes(c.id)}
            onChange={() => setReviewed(prev => toggle(prev, c.id))} /> {c.name}</label>)}
        </fieldset>
        <fieldset><legend>Nuevos recursos identificados por la comunidad</legend>
          {identified.map((r, i) => <div key={i}>
            <label>Nombre <input value={r.name} onChange={e => { const name=e.currentTarget.value; setIdentified(prev => prev.map((v,j) => i===j?{...v,name}:v)); }} /></label>
            <label>Descripción <input value={r.description ?? ""} onChange={e => { const description=e.currentTarget.value; setIdentified(prev => prev.map((v,j) => i===j?{...v,description}:v)); }} /></label>
            <label>Localizador <input value={r.locator ?? ""} onChange={e => { const locator=e.currentTarget.value; setIdentified(prev => prev.map((v,j) => i===j?{...v,locator}:v)); }} /></label>
            <button className="accion accion--borrado" type="button" onClick={() => setIdentified(prev => prev.filter((_,j) => i!==j))}>Quitar fila</button>
          </div>)}
          <button type="button" onClick={() => setIdentified(prev => [...prev,{name:"",locator:""}])}>Añadir candidato</button>
        </fieldset>
        <label>Resultado y observaciones de la sesión <textarea rows={3} value={note} onChange={e => setNote(e.currentTarget.value)} /></label>
        <p className="panel-note">No incluyas datos personales de participantes. Documenta el alcance, la participación y las limitaciones cuando proceda.</p>
        <button type="button" className="tp-panel__open-btn accion accion--edicion" onClick={save}>Registrar mapeo</button>
        {message && <p role="status">{message}</p>}
      </details>}
    <h4>Historial de mapeos ({history.length})</h4>
    {history.length === 0 && <p>No hay mapeos registrados.</p>}
    {history.map((m,i) => {
      const earlier = history.slice(i+1).find(p => p.line.moduleId === m.line.moduleId);
      const diff = earlier ? compareAssetMappings(earlier,m) : undefined;
      return <details key={m.id}><summary>{m.sessionDate} · {m.line.title} · {m.instrument}</summary>
        <p>Plan: {m.planGeneratedAt.slice(0,10)} · {m.origin.documentTitle} · {m.origin.locator} · Registro: {m.recordedBy}, {m.recordedAt.slice(0,10)}</p>
        <p>Recursos conectados: {m.resources.map(r=>r.nombre).join(", ") || "ninguno registrado"}.</p>
        <p>Candidatos revisados: {m.reviewedCandidates.map(c=>c.name).join(", ") || "ninguno"}.</p>
        <p>Nuevos candidatos: {m.identifiedCandidates.map(c=>c.name).join(", ") || "ninguno"}.</p>
        {m.note && <p>{m.note}</p>}
        {earlier && diff && <div><h5>Comparación con {earlier.sessionDate}</h5>
          <p>Recursos nuevamente mencionados: {diff.added.map(r=>r.nombre).join(", ") || "ninguno"}. No mencionados en esta sesión: {diff.noLongerMentioned.map(r=>r.nombre).join(", ") || "ninguno"}. Mantenidos: {diff.retained.length}.</p>
          <p>Nuevos candidatos registrados: {diff.previousCandidates} → {diff.nextCandidates}.</p>
          <p className="panel-note">Comparación de registros, no de existencia ni de efectos sobre la salud. Cotejar instrumentos, participantes y alcance antes de interpretar el cambio.</p>
        </div>}
      </details>;
    })}
  </section>;
}
