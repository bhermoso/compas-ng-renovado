import { useState } from "react";
import { recommendationParts } from "../../application/health-profile/profileStructure";
import type { MunicipalChoiceLine } from "../../application/action-plan/municipalChoice";
import {
  createCorrespondence, normaliseRows,
  type CorrespondenceRow, type RecommendationLineCorrespondence,
} from "../../application/action-plan/recommendationLineCorrespondence";
import { assetsByLine, type ProposalAsset } from "../../application/action-plan/lineProposalSources";

const day = (iso: string) => new Date(iso).toLocaleDateString("es-ES");

/**
 * Tabla de correspondencias entre recomendaciones del Perfil y líneas del
 * catálogo (CONTRACT-ACTION-PLAN-CATALOG §15 bis). La declara y valida el
 * responsable, recomendación por recomendación. COMPÁS no la propone ni la
 * deduce del texto (13/12/2026); junto a cada línea muestra, como información,
 * los activos validados de Localiza Salud que le corresponden (§19).
 */
/** Último guardado, para mantener la confirmación cuando el expediente vuelve a montar la tabla. */
let lastSaved: { key: string; message: string; at: number } | undefined;

export function CorrespondenceTablePanel({ municipalityId, profileId, profileValidated, recommendations, lines, latest, authorName, onSave, assets = [], compasNote }: {
  /** Tabla declarada por COMPÁS (§22): motivo de cada fila y discrepancias entre la razonada y el diccionario. */
  compasNote?: { method: "razonada" | "diccionario"; reasons: ReadonlyMap<string, string>; discrepancies: readonly string[]; omitted?: Readonly<Record<string, string>> };
  /** Activos validados del expediente, que se muestran junto a cada línea (§19). */
  assets?: readonly ProposalAsset[];
  municipalityId: string;
  profileId?: string;
  profileValidated: boolean;
  recommendations: readonly { id: string; text: string }[];
  /** Todas las líneas del catálogo en su versión municipal. */
  lines: readonly MunicipalChoiceLine[];
  /** Última tabla registrada para la revisión vigente del Perfil. */
  latest?: RecommendationLineCorrespondence;
  authorName: string;
  /** Guarda una tabla nueva en el historial del expediente; sin él, solo lectura. */
  onSave?: (table: RecommendationLineCorrespondence) => Promise<void> | void;
}) {
  const [rows, setRows] = useState<CorrespondenceRow[]>(() => latest?.rows ?? []);
  const [support] = useState(() => assetsByLine(assets, lines));
  const [author, setAuthor] = useState(authorName);
  // Al guardar, el expediente vuelve a montar la tabla con la versión nueva: el aviso se conserva aquí
  // para que la confirmación no desaparezca con el montaje (14/12/2026).
  const [message, setMessage] = useState(() => {
    const k = `${municipalityId}:${profileId ?? ""}`;
    return lastSaved && lastSaved.key === k && Date.now() - lastSaved.at < 30000 ? lastSaved.message : "";
  });
  const [busy, setBusy] = useState(false);

  if (!profileId || recommendations.length === 0) {
    return <p className="mce-note">La tabla se declara sobre las recomendaciones del Perfil vigente, y este expediente no tiene ninguna.</p>;
  }
  const readOnly = !onSave || busy;
  const rowOf = (recommendationId: string, moduleId: string) =>
    rows.find(row => row.recommendationId === recommendationId && row.moduleId === moduleId);
  const toggleLine = (recommendationId: string, moduleId: string, on: boolean) =>
    setRows(current => on
      ? [...current, { recommendationId, moduleId, specificCodes: [] }]
      : current.filter(row => row.recommendationId !== recommendationId || row.moduleId !== moduleId));
  const toggleSpecific = (recommendationId: string, moduleId: string, code: string, on: boolean) =>
    setRows(current => current.map(row => row.recommendationId !== recommendationId || row.moduleId !== moduleId ? row : {
      ...row, specificCodes: on ? [...row.specificCodes, code] : row.specificCodes.filter(item => item !== code),
    }));
  const changed = JSON.stringify(normaliseRows(rows, lines)) !== JSON.stringify(latest?.rows ?? []);

  async function save(validate: boolean) {
    if (!onSave || !profileId) return;
    setBusy(true);
    setMessage("");
    try {
      const table = createCorrespondence({ municipalityId, profileId, rows, lines, recordedBy: author, validate });
      const done = validate
        ? `Tabla validada por ${author}. Se aplica a la propuesta de Plan de Acción de COMPÁS y a la propuesta de partida de las consultas nuevas.`
        : "Borrador guardado. No se aplica hasta que se valide.";
      lastSaved = { key: `${municipalityId}:${profileId}`, message: done, at: Date.now() };
      await onSave(table);
      setRows(table.rows);
      setMessage(done);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo guardar la tabla.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="mce-correspondence">
    <p>COMPÁS declara la tabla para cada revisión del Perfil: relaciona cada recomendación con las líneas del catálogo que justifica y, si procede, con sus objetivos específicos, y se aplica directamente. Puedes corregirla marcando o desmarcando y validando: tu tabla sustituye a la de COMPÁS para esta revisión. Sirve de partida a la propuesta de Plan de Acción de COMPÁS, a los objetivos de las líneas adoptadas y a la consulta «elige».</p>
    {compasNote && latest?.recordedBy.startsWith("COMPÁS") && <details className="mce-help" open>
      <summary>{compasNote.method === "razonada" ? "Declarada por COMPÁS, razonada recomendación por recomendación y comprobada con el diccionario" : "Declarada por COMPÁS con el diccionario versionado"}</summary>
      <ul>{[...compasNote.reasons].map(([k, v]) => { const [rec, moduleId] = k.split("·"); return <li key={k}><b>{rec} → {lines.find(l => l.moduleId === moduleId)?.title ?? moduleId}</b>: {v}</li>; })}</ul>
      {compasNote.omitted && Object.keys(compasNote.omitted).length > 0 && <><p><b>Sin línea</b></p><ul>{Object.entries(compasNote.omitted).map(([id, why]) => <li key={id}><b>{id}</b>: {why}</li>)}</ul></>}
      {compasNote.discrepancies.length > 0 && <><p><b>Diferencias entre la razonada y el diccionario</b> (se aplica la razonada)</p><ul>{compasNote.discrepancies.map(d => <li key={d}>{d}</li>)}</ul></>}
    </details>}
    <p role="status">{latest
      ? latest.status === "validated"
        ? `Tabla vigente validada por ${latest.validatedBy} el ${day(latest.validatedAt ?? latest.recordedAt)}.`
        : `Borrador registrado por ${latest.recordedBy} el ${day(latest.recordedAt)}: no se aplica hasta que se valide.`
      : "Sin tabla registrada para esta revisión del Perfil."}</p>
    {!profileValidated && <p className="mce-note">El Perfil vigente no está validado: la tabla puede prepararse, pero la consulta «elige» de elección popular exige un Perfil validado y aprobado por el Grupo Motor.</p>}
    {recommendations.map(recommendation => {
      // Título sin el tipo (Conocer, Contrastar, Abordar; Art. 8 quater): el tipo solo no es título.
      const untyped = recommendation.text.trim().replace(/^(Conocer|Contrastar|Abordar)\.\s*/i, "");
      const { title } = recommendationParts({ text: untyped });
      return <fieldset key={recommendation.id} className="mce-select__line">
        <legend><strong>{recommendation.id}</strong>{title && `. ${title}`}</legend>
        <p className="mce-note">{recommendation.text}</p>
        <ul>{lines.map(line => {
          const row = rowOf(recommendation.id, line.moduleId);
          const lineAssets = support.get(line.moduleId) ?? [];
          return <li key={line.moduleId}>
            <label className="mce-select__choice mce-select__choice--general">
              <input type="checkbox" checked={Boolean(row)} disabled={readOnly}
                onChange={event => toggleLine(recommendation.id, line.moduleId, event.currentTarget.checked)} /> <span>{line.title}</span>
              {lineAssets.length > 0 && <small className="mce-note"> · activos validados: {lineAssets.map(a => a.nombre).join(", ")}</small>}
            </label>
            {row && <ul>{line.generals.flatMap(general => general.specifics.map(specific => <li key={specific.code}>
              <label className="mce-select__choice">
                <input type="checkbox" checked={row.specificCodes.includes(specific.code)} disabled={readOnly}
                  onChange={event => toggleSpecific(recommendation.id, line.moduleId, specific.code, event.currentTarget.checked)} />{" "}
                <span>{specific.label}</span>
              </label>
            </li>))}</ul>}
          </li>;
        })}</ul>
      </fieldset>;
    })}
    {onSave
      ? <div className="mce-generate">
        <label>Quién registra <input value={author} disabled={busy} onChange={event => setAuthor(event.currentTarget.value)} /></label>
        <p>
          <button className="accion accion--edicion" type="button" disabled={busy || (!changed && latest?.status === "draft")} onClick={() => void save(false)}>Guardar borrador</button>{" "}
          <button type="button" className="tp-panel__open-btn" disabled={busy || (!changed && latest?.status === "validated")} onClick={() => void save(true)}>{busy ? "Registrando…" : "Validar la tabla"}</button>
        </p>
        {!busy && !changed && latest?.status === "validated" && <p className="mce-note">La tabla está validada tal como se ve. Para registrar otra versión, marca o desmarca alguna correspondencia.</p>}
      </div>
      : <p className="mce-note">Para registrar la tabla hace falta recuperar el expediente compartido con permiso de edición.</p>}
    {message && <p role="status">{message}</p>}
  </div>;
}
