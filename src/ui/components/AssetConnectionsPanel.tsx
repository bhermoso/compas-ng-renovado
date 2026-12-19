import { useState } from "react";
import {
  DETERMINANTS, TOPICS, capacityPatterns, createConnection, validateConnection, withdrawConnection,
  type AssetConnection, type ConnectionTarget,
} from "../../application/localiza-assets/assetConnections";
import type { ConnectionProposal } from "../../application/localiza-assets/assetConnectionProposal";

import { PARTICIPATION_LABELS, type ParticipatoryIdentification } from "../../application/localiza-assets/localizaAssetRecord";

const day = (iso: string) => new Date(iso).toLocaleDateString("es-ES");
const STATUS_LABEL = { propuesta: "Propuesta", validada: "Validada", retirada: "Retirada" } as const;

/**
 * Conexiones declaradas entre recursos de Localiza Salud y determinantes o temas
 * (CONTRACT-ASSET-CAPACITY §4) y patrones de capacidad (Art. 9 ter.3).
 */
export function AssetConnectionsPanel({ municipalityId, connections, localizaRecords, authorName, onChange, proposals = [], profileTargets = [] }: {
  /** Propuesta de COMPÁS para los activos (19/12/2026): se acepta, se cambia o se sustituye. */
  proposals?: readonly ConnectionProposal[];
  /** Conclusiones, recomendaciones del Perfil vigente y líneas del Plan, para declarar a mano. */
  profileTargets?: readonly ConnectionTarget[];
  municipalityId: string;
  connections: readonly AssetConnection[];
  localizaRecords: readonly { atomId: string; nombre: string; identificacionParticipativa?: ParticipatoryIdentification }[];
  authorName: string;
  /** Sustituye la lista de conexiones del expediente; sin él, solo lectura. */
  onChange?: (next: AssetConnection[]) => void;
}) {
  const mine = connections.filter(c => c.municipalityId === municipalityId);
  const patterns = capacityPatterns(connections, municipalityId, localizaRecords);
  const [atomId, setAtomId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [justification, setJustification] = useState("");
  const [population, setPopulation] = useState("");
  const [gender, setGender] = useState("");
  const [evidence, setEvidence] = useState("");
  const [author, setAuthor] = useState(authorName);
  const [message, setMessage] = useState("");
  const readOnly = !onChange;

  const replace = (updated: AssetConnection) => onChange?.(connections.map(c => c.id === updated.id ? updated : c));
  const act = (fn: () => AssetConnection) => {
    try { replace(fn()); setMessage(""); } catch (error) { setMessage(error instanceof Error ? error.message : String(error)); }
  };
  function add(validate: boolean) {
    try {
      const asset = localizaRecords.find(r => r.atomId === atomId) ?? { atomId: "", nombre: "" };
      const extra = profileTargets.find(t => `${t.kind}:${t.id}` === targetId);
      const connection = createConnection({ municipalityId, asset: { atomId: asset.atomId, nombre: asset.nombre }, targetId, ...(extra ? { target: extra } : {}), justification, population, gender, evidence, by: author, validate });
      onChange?.([...connections, connection]);
      setJustification(""); setPopulation(""); setGender(""); setEvidence("");
      setMessage(validate ? "Conexión validada." : "Conexión registrada como propuesta: no cuenta hasta que se valide.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    }
  }

  return <section className="workspace-panel asset-connections">
    <div className="panel-header">
      <div>
        <p className="eyebrow">Activos para la salud</p>
        <h3>Conexiones de los activos con el Perfil y el Plan</h3>
      </div>
      <p className="panel-note">Qué puede sostener cada activo frente a un determinante, un tema, una conclusión o recomendación del Perfil y una línea del Plan. COMPÁS propone siempre; el equipo técnico acepta, cambia o declara las suyas. Sin evidencia citada, su efecto es una hipótesis. Solo cuentan las conexiones validadas; validar la conexión no convierte el recurso en activo.</p>
    </div>

    {patterns.unavailableConnections.length > 0 && <p role="status">{patterns.unavailableConnections.length} conexiones validadas no se cuentan porque su recurso no figura en el listado actual de Localiza Salud. Se conservan en el historial; requieren cotejo.</p>}
    {localizaRecords.length === 0
      ? <p>El expediente no tiene recursos de Localiza Salud: no hay nada que conectar. Es una laguna que el Perfil declara (Art. 9).</p>
      : <>
        {(() => {
          // Lo ya declarado (también lo retirado) no se vuelve a proponer: la decisión de la persona prevalece.
          const pending = proposals.filter(p => !mine.some(c => c.asset.atomId === p.asset.atomId && c.target.kind === p.target.kind && c.target.id === p.target.id));
          const accept = (list: readonly ConnectionProposal[]) => {
            try {
              const at = new Date().toISOString();
              const added = list.map(p => createConnection({ municipalityId, asset: p.asset, targetId: `${p.target.kind}:${p.target.id}`, target: p.target,
                justification: `Propuesta de COMPÁS: ${p.motivo}`, by: author, validate: true, now: at }));
              onChange?.([...connections, ...added]);
              setMessage(`${added.length} ${added.length === 1 ? "conexión aceptada" : "conexiones aceptadas"}. Se pueden retirar y declarar otras.`);
            } catch (error) { setMessage(error instanceof Error ? error.message : String(error)); }
          };
          const KIND = { tema: "tema", conclusion: "conclusión", recomendacion: "recomendación", linea: "línea del Plan", determinante: "determinante" } as const;
          return <div className="asset-connections__proposal">
            <h4>Propuesta de COMPÁS ({pending.length})</h4>
            {pending.length === 0
              ? <p className="panel-note">{proposals.length ? "Todas las conexiones propuestas están declaradas." : "Sin propuesta: ningún activo identificado de forma participativa tiene una temática que relacionar con el Perfil o el Plan."}</p>
              : <>
                <p className="panel-note">Para cada activo, COMPÁS propone sus conexiones con temas, conclusiones y recomendaciones del Perfil vigente y líneas del Plan, a partir de las temáticas de su ficha. Aceptar las registra validadas con tu nombre; después se pueden retirar o sustituir por las tuyas.</p>
                {!readOnly && <p><button type="button" className="tp-panel__open-btn accion accion--decision" onClick={() => accept(pending)}>Aceptar toda la propuesta ({pending.length})</button></p>}
                <ul className="asset-connections__list">{pending.map(p => <li key={`${p.asset.atomId}|${p.target.kind}|${p.target.id}`}>
                  <p><strong>{p.asset.nombre}</strong> → {KIND[p.target.kind]}: {p.target.label}</p>
                  <p className="panel-note">{p.motivo}</p>
                  {!readOnly && <button type="button" className="accion accion--decision" onClick={() => accept([p])}>Aceptar</button>}
                </li>)}</ul>
              </>}
          </div>;
        })()}
        <h4>Lectura de capacidad</h4>
        <p>{patterns.connected.length === 0
          ? "Ninguna conexión validada todavía."
          : `${patterns.connected.length} determinantes o temas con algún recurso conectado.`}</p>
        {patterns.connected.length > 0 && <ul>{patterns.connected.map(entry =>
          <li key={`${entry.target.kind}:${entry.target.id}`}><strong>{entry.target.label}</strong>: {entry.assets.map(a => a.nombre + " (" + PARTICIPATION_LABELS[localizaRecords.find(r=>r.atomId===a.atomId)?.identificacionParticipativa ?? "no-consta"] + ")").join(", ")}</li>)}</ul>}
        <p><strong>Determinantes sin recurso conectado ({patterns.determinantsWithoutAsset.length}):</strong>{" "}
          {patterns.determinantsWithoutAsset.map(d => d.label).join(", ") || "ninguno"}. Es una laguna del mapa declarado, no la prueba de que no haya recursos.</p>
        <p><strong>Recursos sin conexión validada ({patterns.assetsWithoutConnection.length}):</strong>{" "}
          {patterns.assetsWithoutConnection.map(a => a.nombre).join(", ") || "ninguno"}.</p>
        <p className="panel-note">El patrón «activo conectado a un determinante sin problema documentado» necesita una relación declarada de problemas documentados que el expediente aún no contiene.</p>

        {!readOnly && <details className="asset-connections__new">
          <summary>Declarar una conexión</summary>
          <label>Recurso{" "}
            <select value={atomId} onChange={event => setAtomId(event.currentTarget.value)}>
              <option value="">Recurso de Localiza Salud</option>
              {localizaRecords.map(r => <option key={r.atomId} value={r.atomId}>{r.nombre} · {PARTICIPATION_LABELS[r.identificacionParticipativa ?? "no-consta"]}</option>)}
            </select>
          </label>
          <label>Con qué se conecta{" "}
            <select value={targetId} onChange={event => setTargetId(event.currentTarget.value)}>
              <option value="">Elige</option>
              <optgroup label="Determinantes (marco común)">{DETERMINANTS.map(d => <option key={d.id} value={`determinante:${d.id}`}>{d.label}</option>)}</optgroup>
              <optgroup label="Temas de la priorización">{TOPICS.map(t => <option key={t.id} value={`tema:${t.id}`}>{t.label}</option>)}</optgroup>
              {(["conclusion", "recomendacion", "linea"] as const).map(kind => {
                const list = profileTargets.filter(t => t.kind === kind);
                return list.length ? <optgroup key={kind} label={kind === "conclusion" ? "Conclusiones del Perfil" : kind === "recomendacion" ? "Recomendaciones del Perfil" : "Líneas del Plan de Acción"}>
                  {list.map(t => <option key={t.id} value={`${t.kind}:${t.id}`}>{t.label}</option>)}</optgroup> : null;
              })}
            </select>
          </label>
          <label>Justificación <textarea rows={3} value={justification} onChange={event => setJustification(event.currentTarget.value)} /></label>
          <label>A quién llega (opcional) <input value={population} onChange={event => setPopulation(event.currentTarget.value)} /></label>
          <label>Perspectiva de género (opcional) <input value={gender} onChange={event => setGender(event.currentTarget.value)} /></label>
          <label>Evidencia citada (opcional) <input value={evidence} onChange={event => setEvidence(event.currentTarget.value)} /></label>
          <label>Quién declara <input value={author} onChange={event => setAuthor(event.currentTarget.value)} /></label>
          <p><button className="accion accion--edicion" type="button" onClick={() => add(false)}>Registrar como propuesta</button>{" "}
            <button type="button" className="tp-panel__open-btn accion accion--decision" onClick={() => add(true)}>Registrar y validar</button></p>
        </details>}

        {mine.length > 0 && <>
          <h4>Conexiones registradas</h4>
          <ul className="asset-connections__list">{mine.map(c => <li key={c.id}>
            <p><strong>{c.asset.nombre}</strong> → {c.target.label} · {STATUS_LABEL[c.status]}{!localizaRecords.some(r => r.atomId === c.asset.atomId) && " · recurso ausente del listado actual"}</p>
            <p>{c.justification}</p>
            <p className="panel-note">{[c.population && `Llega a: ${c.population}`, c.gender && `Género: ${c.gender}`,
              c.evidence ? `Evidencia: ${c.evidence}` : "Sin evidencia citada: hipótesis",
              `registrada por ${c.recordedBy} el ${day(c.recordedAt)}`,
              c.validatedBy && c.validatedAt && `validada por ${c.validatedBy} el ${day(c.validatedAt)}`,
              c.withdrawnBy && c.withdrawnAt && `retirada por ${c.withdrawnBy} el ${day(c.withdrawnAt)}`].filter(Boolean).join(" · ")}</p>
            {!readOnly && c.status === "propuesta" && localizaRecords.some(r => r.atomId === c.asset.atomId) && <button className="accion accion--decision" type="button" onClick={() => act(() => validateConnection(c, author))}>Validar</button>}{" "}
            {!readOnly && c.status !== "retirada" && <button className="accion accion--borrado" type="button" onClick={() => act(() => withdrawConnection(c, author))}>Retirar</button>}
          </li>)}</ul>
        </>}
      </>}
    {readOnly && <p className="panel-note">Para declarar conexiones hace falta recuperar el expediente compartido con permiso de edición.</p>}
    {message && <p role="status">{message}</p>}
  </section>;
}
