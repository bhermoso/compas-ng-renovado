import { useState } from "react";
import { recommendationParts } from "../../application/health-profile/profileStructure";
import type { MunicipalChoiceLine } from "../../application/action-plan/municipalChoice";
import {
  createCorrespondence, normaliseRows,
  type CorrespondenceRow, type RecommendationLineCorrespondence,
} from "../../application/action-plan/recommendationLineCorrespondence";
import { proposeCorrespondence } from "../../application/action-plan/correspondenceProposal";
import type { ProposalAsset } from "../../application/action-plan/lineProposalSources";

const day = (iso: string) => new Date(iso).toLocaleDateString("es-ES");

/**
 * Tabla de correspondencias entre recomendaciones del Perfil y líneas del
 * catálogo (CONTRACT-ACTION-PLAN-CATALOG §15 bis). La declara y valida una
 * persona. Sin tabla registrada, llega con la propuesta de COMPÁS (§15 bis,
 * 12/12/2026), que se valida tal cual o se cambia antes.
 */
export function CorrespondenceTablePanel({ municipalityId, profileId, profileValidated, recommendations, lines, latest, authorName, onSave, assets = [] }: {
  /** Activos validados del expediente: fuente de la preselección junto al Perfil (§19). */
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
  const [proposal] = useState(() => proposeCorrespondence(recommendations, lines, assets));
  const [rows, setRows] = useState<CorrespondenceRow[]>(() => latest?.rows ?? proposal.rows);
  const proposed = !latest;
  const [author, setAuthor] = useState(authorName);
  const [message, setMessage] = useState("");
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
  const changed = proposed || JSON.stringify(normaliseRows(rows, lines)) !== JSON.stringify(latest?.rows ?? []);

  async function save(validate: boolean) {
    if (!onSave || !profileId) return;
    setBusy(true);
    setMessage("");
    try {
      const table = createCorrespondence({ municipalityId, profileId, rows, lines, recordedBy: author, validate });
      await onSave(table);
      setRows(table.rows);
      setMessage(validate
        ? "Tabla validada. «Elige» la aplicará a la propuesta de partida de las consultas nuevas."
        : "Borrador guardado. No se aplica hasta que se valide.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo guardar la tabla.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="mce-correspondence">
    <p>Relaciona cada recomendación del Perfil vigente con las líneas del catálogo que justifica y, si procede, con sus objetivos específicos. Una línea sin objetivos marcados entra en la propuesta solo como línea. La tabla validada sirve de partida a la priorización COMPÁS, a los objetivos de las líneas adoptadas y a la consulta «elige».</p>
    {proposed && <p className="mce-note"><strong>Propuesta de COMPÁS.</strong> Cada recomendación va a la línea del catálogo que nombra su encabezado, con los objetivos específicos que la tabla general relaciona con la recomendación y con los activos validados (hasta tres, más uno de equidad). Las recomendaciones de método no nombran ninguna línea y quedan sin marcar. Nada queda registrado hasta guardar: valídala tal cual o cambia las marcas antes.</p>}
    {proposed && <p className="mce-note"><strong>Fuentes de la preselección.</strong> El Perfil vigente y {assets.length ? `${assets.length} activo${assets.length === 1 ? "" : "s"} validado${assets.length === 1 ? "" : "s"} de Localiza Salud` : "ningún activo validado de Localiza Salud"}, siempre con perspectiva de reducción de las desigualdades: en cada línea entra al menos un objetivo de equidad si el catálogo lo tiene. Junto a cada objetivo preseleccionado consta por qué.{proposal.assetOnlyLines.length ? ` Líneas con activos que ninguna recomendación nombra, para que el Grupo Motor las considere: ${proposal.assetOnlyLines.map(l => `${l.title} (${l.assets.join(", ")})`).join("; ")}.` : ""}{proposal.equityGaps.length ? ` El catálogo no tiene objetivos de equidad en ${proposal.equityGaps.join(", ")}: la perspectiva la aporta la línea de Equidad, que se propone para toda recomendación que nombre un eje de desigualdad.` : ""}</p>}
    <p role="status">{latest
      ? latest.status === "validated"
        ? `Tabla vigente validada por ${latest.validatedBy} el ${day(latest.validatedAt ?? latest.recordedAt)}.`
        : `Borrador registrado por ${latest.recordedBy} el ${day(latest.recordedAt)}: no se aplica hasta que se valide.`
      : "Sin tabla registrada para esta revisión del Perfil."}</p>
    {!profileValidated && <p className="mce-note">El Perfil vigente no está validado: la tabla puede prepararse, pero la consulta «elige» de elección popular exige un Perfil validado y aprobado por el Grupo Motor.</p>}
    {recommendations.map(recommendation => {
      const { title } = recommendationParts({ text: recommendation.text });
      return <fieldset key={recommendation.id} className="mce-select__line">
        <legend><strong>{recommendation.id}</strong>{title && `. ${title}`}</legend>
        <ul>{lines.map(line => {
          const row = rowOf(recommendation.id, line.moduleId);
          return <li key={line.moduleId}>
            <label className="mce-select__choice mce-select__choice--general">
              <input type="checkbox" checked={Boolean(row)} disabled={readOnly}
                onChange={event => toggleLine(recommendation.id, line.moduleId, event.currentTarget.checked)} /> <span>{line.title}</span>
            </label>
            {row && <ul>{line.generals.flatMap(general => general.specifics.map(specific => <li key={specific.code}>
              <label className="mce-select__choice">
                <input type="checkbox" checked={row.specificCodes.includes(specific.code)} disabled={readOnly}
                  onChange={event => toggleSpecific(recommendation.id, line.moduleId, specific.code, event.currentTarget.checked)} />{" "}
                <span>{specific.label}</span>
                {proposed && proposal.reasons[`${recommendation.id}|${specific.code}`] && <small className="mce-note"> · preselección: {proposal.reasons[`${recommendation.id}|${specific.code}`].join("; ")}</small>}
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
          <button type="button" disabled={busy || (!changed && latest?.status === "draft")} onClick={() => void save(false)}>Guardar borrador</button>{" "}
          <button type="button" className="tp-panel__open-btn" disabled={busy || (!changed && latest?.status === "validated")} onClick={() => void save(true)}>{proposed ? "Aceptar la propuesta COMPÁS y validar la tabla" : "Validar la tabla"}</button>
        </p>
      </div>
      : <p className="mce-note">Para registrar la tabla hace falta recuperar el expediente compartido con permiso de edición.</p>}
    {message && <p role="status">{message}</p>}
  </div>;
}
