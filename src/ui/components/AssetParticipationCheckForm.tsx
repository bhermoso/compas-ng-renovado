import { useState } from "react";
import type { AssetParticipationCheck } from "../../domain/repository";
import { localizaResourceId, type LocalizaAssetRecord, type ParticipatoryIdentification } from "../../application/localiza-assets/localizaAssetRecord";

export type ParticipationCheckInput = Omit<AssetParticipationCheck, "declaredAt">;

export function AssetParticipationCheckForm({ record, documentId, authorName, onSave }: {
  record: LocalizaAssetRecord;
  documentId: string;
  authorName: string;
  onSave: (input: ParticipationCheckInput) => void;
}) {
  const [value,setValue] = useState<ParticipatoryIdentification | "">("");
  const [sourceUrl,setUrl] = useState(record.cotejoParticipativo?.sourceUrl ?? record.enlace);
  const [date,setDate] = useState("");
  const [message,setMessage] = useState("");
  function save() {
    try {
      if (!value) throw new Error("Selecciona el resultado literal de la ficha.");
      onSave({ atomId: record.atomId, documentId, value, sourceUrl, checkedOn: date, declaredBy: authorName });
      setMessage("Cotejo registrado; comprueba la sincronización del expediente."); setValue(""); setDate("");
    } catch (e) { setMessage(e instanceof Error ? e.message : String(e)); }
  }
  return <details>
    <summary>Cotejar identificación participativa</summary>
    <p>Consulta la casilla de la ficha del recurso, no la de una de sus actividades. No modifica Localiza Salud ni declara efectos sobre la salud.</p>
    <label>Enlace oficial de la ficha <input value={sourceUrl} onChange={e=>setUrl(e.currentTarget.value)} /></label>
    {localizaResourceId(sourceUrl) && <p><a href={sourceUrl} target="_blank" rel="noreferrer">Abrir ficha oficial</a></p>}
    <label>Ha sido identificado de forma participativa <select value={value} onChange={e=>setValue(e.currentTarget.value as ParticipatoryIdentification | "")}>
      <option value="">Selecciona el valor constatado</option><option value="si">Sí</option><option value="no">No</option><option value="no-consta">No consta en la ficha consultada</option>
    </select></label>
    <label>Fecha real de consulta <input type="date" value={date} onChange={e=>setDate(e.currentTarget.value)} /></label>
    <p>Registra: {authorName || "No hay autoría identificada"}</p>
    <button className="accion accion--edicion" type="button" disabled={!value || !date || !authorName.trim()} onClick={save}>Guardar cotejo</button>
    {message && <p role="status">{message}</p>}
  </details>;
}
