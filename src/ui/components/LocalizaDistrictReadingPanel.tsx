import { useState } from "react";

export interface DistrictReadingRow { id: string; name: string; text: string; ok: boolean }

/**
 * Lectura de Localiza Salud para todos los expedientes (19/12/2026): incorpora las fichas nuevas y
 * registra en cada una la casilla «identificado de forma participativa», leída de la ficha pública.
 */
export function LocalizaDistrictReadingPanel({ onApply }: { onApply?: (raw: unknown, onProgress: (text: string) => void) => Promise<DistrictReadingRow[]> }) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [rows, setRows] = useState<DistrictReadingRow[]>([]);
  const [error, setError] = useState("");
  async function run(file?: File) {
    if (!file || !onApply) return;
    setBusy(true); setError(""); setRows([]);
    try { setRows(await onApply(JSON.parse(await file.text()), setProgress)); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  }
  return <section className="activos-source" aria-labelledby="localiza-district-title">
    <h3 id="localiza-district-title">Lectura de Localiza Salud para todos los expedientes</h3>
    <p className="panel-note">Aplica una lectura del listado público y de las fichas (compas-localiza-distrito/v1) a cada expediente de su ámbito: incorpora las fichas nuevas y registra si cada recurso o actividad está identificado de forma participativa. Con la casilla, es un activo; sin ella, un recurso. No borra nada.</p>
    {onApply ? <label>Seleccionar la lectura (.json)
      <input type="file" accept=".json,application/json" disabled={busy} onChange={e => { const f = e.currentTarget.files?.[0]; e.currentTarget.value = ""; void run(f); }} />
    </label> : <p className="panel-note">Hace falta sesión con permiso de edición.</p>}
    {busy && <p role="status">{progress}</p>}
    {error && <p role="alert">{error}</p>}
    {rows.length > 0 && <table className="compact-table"><thead><tr><th>Expediente</th><th>Resultado</th></tr></thead>
      <tbody>{rows.map(r => <tr key={r.id}><td>{r.name}</td><td>{r.ok ? r.text : `No aplicado: ${r.text}`}</td></tr>)}</tbody></table>}
  </section>;
}
