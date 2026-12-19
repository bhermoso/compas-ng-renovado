import { useMemo, useState } from "react";
import type { ExternalHealthProfile, ProfileChoice } from "../../domain/health-profile/ExternalHealthProfile";
import { choiceHistoryOf, choicesByTarget, preselectProfileChoices, profileProposals, recordProfileChoices, type ChoiceInput, type ProfileProposal } from "../../application/health-profile/profileChoices";

interface ProfileChoiceMenuProps {
  profile: ExternalHealthProfile;
  /** Revisión de la que procede esta, para mostrar la decisión que se tomó allí. */
  previous?: ExternalHealthProfile;
  /** Nombre con el que se registran las decisiones. */
  authorName: string;
  busy: boolean;
  onSave: (next: ExternalHealthProfile) => Promise<boolean | void> | boolean | void;
}

type Decision = ProfileChoice["decision"] | "pending";
type Draft = Record<string, { decision?: Decision; reason: string }>;

const eventLabel = { chosen: "Elegida", discarded: "Descartada", undone: "Sin resolver" } as const;

const date = (iso: string) => new Date(iso).toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });

/**
 * Menú de elección (Art. 16 ter; CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY §7).
 * Las decisiones se preparan aquí y se guardan juntas en Firebase.
 */
export function ProfileChoiceMenu({ profile, previous, authorName, busy, onSave }: ProfileChoiceMenuProps) {
  const proposals = useMemo(() => profileProposals(profile), [profile]);
  const recorded = useMemo(() => choicesByTarget(profile), [profile]);
  const earlier = useMemo(() => previous ? choicesByTarget(previous) : new Map<string, ProfileChoice>(), [previous]);
  const locked0 = profile.status === "validated" || !!profile.archivedAt;
  // Preselección de COMPÁS: llega marcada y se registra solo al guardar.
  const preselection = useMemo(() => locked0 ? new Map() : preselectProfileChoices(profile, previous), [profile, previous, locked0]);
  const [draft, setDraft] = useState<Draft>(() => Object.fromEntries([...preselection].map(([id, p]) => [id, { decision: p.decision, reason: "" }])));
  const [error, setError] = useState("");
  const locked = locked0;

  const current = (id: string): ProfileChoice["decision"] | undefined => {
    const d = draft[id]?.decision;
    return d === "pending" ? undefined : d ?? recorded.get(id)?.decision;
  };
  const changes: ChoiceInput[] = Object.entries(draft)
    .filter(([id, d]) => d.decision && (d.decision === "pending" ? recorded.has(id) : d.decision !== recorded.get(id)?.decision || (d.decision === "discarded" && d.reason.trim() !== (recorded.get(id)?.reason ?? ""))))
    .map(([target, d]) => ({ target, decision: d.decision!, reason: d.reason }));
  const resolved = proposals.filter(p => recorded.has(p.id)).length;

  if (!proposals.length) {
    return <section className="ep-choice" aria-label="Elección del equipo técnico">
      <h2>Elección del equipo técnico</h2>
      <p className="ep-help">El texto de esta revisión no contiene conclusiones C1, C2… ni recomendaciones R1, R2… reconocibles. No hay nada que elegir hasta que figuren en el documento.</p>
    </section>;
  }

  function set(id: string, decision: Decision) {
    setDraft(d => ({ ...d, [id]: { decision, reason: d[id]?.reason ?? recorded.get(id)?.reason ?? "" } }));
  }
  function setReason(id: string, reason: string) {
    setDraft(d => ({ ...d, [id]: { decision: d[id]?.decision ?? recorded.get(id)?.decision, reason } }));
  }
  async function save() {
    setError("");
    try {
      const saved = await onSave(recordProfileChoices(profile, changes, authorName, new Date().toISOString()));
      if (saved !== false) setDraft({});
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se ha podido registrar la elección.");
    }
  }

  /** Guarda la preselección tal como la propone COMPÁS, aunque se haya cambiado alguna marca sin guardar. */
  async function acceptPreselection() {
    setError("");
    const accepted: ChoiceInput[] = [...preselection].map(([target, p]) => ({ target, decision: p.decision, reason: "" }));
    try {
      const saved = await onSave(recordProfileChoices(profile, accepted, authorName, new Date().toISOString()));
      if (saved !== false) setDraft({});
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se ha podido registrar la preselección.");
    }
  }

  const item = (p: ProfileProposal) => {
    const decision = current(p.id);
    const saved = recorded.get(p.id);
    const before = earlier.get(p.id);
    const history = choiceHistoryOf(profile, p.id);
    const reason = draft[p.id]?.reason ?? saved?.reason ?? "";
    return <li key={p.id} className={`ep-choice__item${decision ? ` ep-choice__item--${decision}` : ""}`}>
      <div className="ep-choice__text">
        <span className="epr-badge">{p.id}</span>
        <span>{p.type ? <strong>{p.type}. </strong> : null}{p.text}</span>
      </div>
      <fieldset className="ep-choice__decision" disabled={locked || busy}>
        <legend className="ep-sr-only">Decisión sobre {p.id}</legend>
        <label><input type="radio" name={`choice-${p.id}`} checked={decision === "chosen"} onChange={() => set(p.id, "chosen")} /> Elegir</label>
        <label><input type="radio" name={`choice-${p.id}`} checked={decision === "discarded"} onChange={() => set(p.id, "discarded")} /> Descartar</label>
        <label><input type="radio" name={`choice-${p.id}`} checked={!decision} onChange={() => set(p.id, "pending")} /> Sin resolver</label>
        {decision === "discarded" && <label className="ep-choice__reason">Motivo del descarte · opcional<input value={reason} onChange={e => setReason(p.id, e.target.value)} /></label>}
      </fieldset>
      {(profile.reviewFlags ?? []).filter(f => f.target === p.id).map((f, i) => <small key={`flag-${i}`} className="ep-choice__record ep-choice__record--flag">Marcada para revisar por el Actualizador: {f.reason}</small>)}
      {!saved && preselection.has(p.id) && draft[p.id]?.decision === preselection.get(p.id)?.decision && <small className="ep-choice__record">Preselección de COMPÁS: {preselection.get(p.id)!.basis}; sin guardar.</small>}
      {saved && <small className="ep-choice__record">{saved.decision === "chosen" ? "Elegida" : "Descartada"} por {saved.by} · {date(saved.at)}{saved.reason ? ` · ${saved.reason}` : ""}</small>}
      {before && <small className="ep-choice__record ep-choice__record--previous">En la revisión anterior: {before.decision === "chosen" ? "elegida" : "descartada"} por {before.by} · {date(before.at)}{before.reason ? ` · ${before.reason}` : ""}</small>}
      {history.length > 1 && <details className="ep-choice__history"><summary>Historial de esta propuesta ({history.length})</summary><ol>{history.map((e, i) => <li key={i}>{eventLabel[e.decision]} · {e.by} · {date(e.at)}{e.reason ? ` · ${e.reason}` : ""}</li>)}</ol></details>}
    </li>;
  };

  const conclusions = proposals.filter(p => p.kind === "conclusion");
  const recommendations = proposals.filter(p => p.kind === "recommendation");
  return <section className="ep-choice" aria-label="Elección del equipo técnico">
    <div className="ep-section-heading"><div>
      <p className="ep-eyebrow">ELECCIÓN DEL EQUIPO TÉCNICO</p>
      <h2>Conclusiones y recomendaciones de esta revisión</h2>
      <p>Revisa las marcas de Compás y elige o descarta cada propuesta. Las decisiones solo se registran al guardar. Descartar no borra texto: mientras la revisión está en borrador, la propuesta se rotula como descartada; validada, la versión institucional la omite. Toda decisión se puede deshacer: en borrador, cámbiala o déjala sin resolver; validada la revisión, «Crear una nueva revisión» vuelve a presentar todas las propuestas. Elegir no es priorizar; la priorización corresponde al Grupo Motor.</p>
    </div></div>
    <p className="ep-review-status" role="status">{resolved} de {proposals.length} resueltas y guardadas{locked ? (profile.status === "validated" ? " · revisión validada, elección cerrada; para cambiarla, retira la validación en «Gestión y versiones»" : " · revisión archivada") : ""}</p>
    {error && <p className="ep-error" role="alert">{error}</p>}
    {!locked && preselection.size > 0 && <p className="ep-choice__bulk" role="note">
      <strong>Preselección de COMPÁS.</strong> {preselection.size === 1 ? "Una propuesta sin decisión llega marcada" : `${preselection.size} propuestas sin decisión llegan marcadas`}: como en la revisión anterior, si se decidió allí; si no, elegidas. Acéptala tal cual o desmarca y cambia las que quieras; nada queda registrado hasta guardar.
      {" "}<button type="button" className="ep-primary" disabled={busy || !authorName.trim()} onClick={() => void acceptPreselection()}>{busy ? "Guardando en Firebase…" : "Aceptar preselección COMPÁS"}</button>
      {" "}<button className="accion accion--borrado" type="button" disabled={busy} onClick={() => setDraft(d => Object.fromEntries(Object.entries(d).filter(([id]) => !preselection.has(id))))}>Quitar la preselección</button>
    </p>}
    {!locked && <div className="ep-editor__footer">
      <p>{changes.length ? `${changes.length} ${changes.length === 1 ? "decisión" : "decisiones"} sin guardar.` : "Sin cambios pendientes."} Se registran con tu cuenta y la fecha.</p>
      <button type="button" className="ep-primary" disabled={busy || !changes.length || !authorName.trim()} onClick={() => void save()}>{busy ? "Guardando en Firebase…" : "Guardar la elección en Firebase"}</button>
    </div>}
    {conclusions.length > 0 && <><h3>Conclusiones</h3><ol className="ep-choice__list">{conclusions.map(item)}</ol></>}
    {recommendations.length > 0 && <><h3>Recomendaciones</h3><ol className="ep-choice__list">{recommendations.map(item)}</ol></>}
    {!locked && !authorName.trim() && <p className="ep-help">Identifícate para registrar la elección.</p>}
  </section>;
}
