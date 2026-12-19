import { useState, type ReactNode } from "react";
import type { CompasPrioritisation } from "../../application/action-plan/compasPrioritisation";

interface CompasPrioritisationPanelProps {
  /** Preselección calculada; ausente si no hay tabla validada o no relaciona ninguna recomendación vigente. */
  proposal?: CompasPrioritisation;
  /** Por qué no hay preselección. */
  unavailableReason?: string;
  authorName: string;
  /** Ausente: sin permiso de escritura en el expediente compartido. */
  onAccept?: () => Promise<void> | void;
  /** Tabla de correspondencias, para declararla o validarla aquí mismo. */
  correspondenceSlot?: ReactNode;
}

const refs = (ids: string[]) => ids.length ? ` · ${ids.join(", ")}` : "";
const date = (iso: string) => new Date(iso).toLocaleDateString("es-ES");

/**
 * Propuesta de Plan de Acción de COMPÁS (12/12/2026): sin decisión vigente del Grupo Motor,
 * preselección de líneas y objetivos según la tabla de correspondencias
 * validada. Aceptarla registra la priorización y genera el Plan de Acción.
 */
export function CompasPrioritisationPanel({ proposal, unavailableReason, authorName, onAccept, correspondenceSlot }: CompasPrioritisationPanelProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function accept() {
    if (!onAccept) return;
    setError("");
    setBusy(true);
    try { await onAccept(); }
    catch (e) { setError(e instanceof Error ? e.message : "No se ha podido registrar la priorización."); }
    finally { setBusy(false); }
  }

  return (
    <section className="workspace-panel compas-prioritisation" aria-label="Propuesta de Plan de Acción de COMPÁS">
      <p className="eyebrow">Propuesta de Plan de Acción de COMPÁS</p>
      <h2>Líneas y objetivos preseleccionados</h2>
      {proposal && <p className="panel-note">
        No consta una decisión vigente del Grupo Motor. COMPÁS preselecciona las líneas y los objetivos que la tabla de
        correspondencias relaciona con las recomendaciones del Perfil vigente no descartadas. Si el Grupo Motor decide
        otras líneas, su decisión, registrada más abajo, sustituye a esta preselección.
      </p>}
      {proposal ? (
        <>
          <p className="panel-note">
            Tabla de correspondencias{proposal.validatedBy ? ` validada por ${proposal.validatedBy}` : ""}
            {proposal.validatedAt ? ` el ${date(proposal.validatedAt)}` : ""}. Junto a cada elemento, las recomendaciones del Perfil que lo justifican.
          </p>
          <ol className="compas-prioritisation__lines">
            {proposal.lines.map((line) => (
              <li key={line.moduleId}>
                <p><strong>{line.title}</strong>{refs(line.recommendationIds)}</p>
                {line.wholeLine ? (
                  <p className="panel-note">La tabla relaciona la línea sin precisar objetivos: entran todos sus objetivos.</p>
                ) : (
                  <ul>
                    {line.generals.map((general) => (
                      <li key={general.code}>
                        <p>Objetivo general · {general.label}</p>
                        <ul>
                          {general.specifics.map((specific) => (
                            <li key={specific.code}>Objetivo específico · {specific.label}{refs(specific.recommendationIds)}</li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
          {error && <p className="ep-error" role="alert">{error}</p>}
          {onAccept ? (
            <p>
              <button type="button" className="tp-panel__open-btn" disabled={busy || !authorName.trim()} onClick={() => void accept()}>
                {busy ? "Registrando…" : "Aceptar la propuesta de Plan de Acción de COMPÁS"}
              </button>
              {!authorName.trim() && <span className="panel-note"> Identifícate para registrarla.</span>}
            </p>
          ) : (
            <p className="panel-note">Recupera el expediente compartido con permiso de edición para aceptarla.</p>
          )}
          <p className="panel-note">
            Se registra como «Propuesta de Plan de Acción de COMPÁS aceptada», con tu nombre y la fecha de hoy. El Plan de Acción recibe las
            líneas con los objetivos preseleccionados, sus indicadores y la herramienta de medición de cada indicador. Lo
            no preseleccionado queda excluido y se puede incluir después. Las líneas que ya tenían borrador en la versión vigente del catálogo lo conservan; un borrador de una versión anterior pasa al historial del expediente.
          </p>
        </>
      ) : (
        <p className="phase-blocked-notice" role="status">{unavailableReason ?? "No hay preselección disponible."}</p>
      )}
      {correspondenceSlot && (
        <details className="compas-prioritisation__table" open={!proposal || undefined}>
          <summary>Tabla de correspondencias recomendación → línea</summary>
          {correspondenceSlot}
        </details>
      )}
    </section>
  );
}
