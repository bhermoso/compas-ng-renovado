import { useState } from "react";
import "./MunicipalChoice.css";
import {
  canDeleteProfileApproval, createGroupMotorProfileApproval, currentProfileApproval, type GroupMotorProfileApproval,
} from "../../application/action-plan/municipalChoice";

const day = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

/**
 * Aprobación del Perfil vigente por el Grupo Motor (CONTRACT-ACTION-PLAN-CATALOG
 * §15). Sin priorización, habilita la consulta «<Municipio> elige» de elección
 * popular. Retirar la aprobación la conserva en el historial; una entrada del
 * historial que nada cita se puede eliminar (12/12/2026).
 */
export function GroupMotorProfileApprovalPanel({ profile, approvals, authorName, onChange, citing = "" }: {
  profile?: { id: string; title: string; status: string };
  approvals: readonly GroupMotorProfileApproval[];
  /** Texto serializado de lo que puede citar una aprobación (consultas «elige»). */
  citing?: string;
  authorName: string;
  onChange?: (approvals: GroupMotorProfileApproval[]) => void;
}) {
  const [sessionDate, setSessionDate] = useState("");
  const [reference, setReference] = useState("");
  const [recordedBy, setRecordedBy] = useState(authorName);
  const [message, setMessage] = useState("");
  const current = currentProfileApproval(approvals, profile?.id);
  const history = approvals.filter(a => a !== current);
  return <section className="workspace-panel" aria-labelledby="gm-profile-approval">
    <h3 id="gm-profile-approval">Aprobación del Perfil por el Grupo Motor</h3>
    <p>Es un acuerdo distinto de la adopción de las líneas del Plan. La consulta abierta sobre todo el catálogo requiere la aprobación del Perfil vigente por el Grupo Motor.</p>
    {profile && <p><strong>Perfil vigente:</strong> {profile.title} · {profile.status === "validated" ? "Validado por el equipo técnico" : "Pendiente de validación técnica"}.</p>}
    {!profile
      ? <p role="status">No hay un Perfil de Salud Local vigente en el expediente.</p>
      : current
        ? <>
          <p><strong>Aprobado</strong> · {current.profileTitle} · sesión del {day(current.sessionDate)}{current.reference && ` · ${current.reference}`}. Registrado por {current.recordedBy} el {day(current.recordedAt)}.</p>
          {onChange && <button className="accion accion--borrado" type="button" onClick={() => {
            if (!window.confirm("¿Retirar la aprobación? Queda en el historial y la consulta de elección popular deja de poder prepararse.")) return;
            onChange(approvals.map(a => a === current ? { ...a, withdrawnAt: new Date().toISOString(), withdrawnBy: authorName || recordedBy } : a));
          }}>Retirar la aprobación</button>}
        </>
        : profile.status !== "validated"
          ? <p role="status">El equipo técnico registra primero la validación en «Perfil de Salud Local → Gestión y versiones». Después se puede registrar aquí la aprobación del Grupo Motor.</p>
          : onChange
            ? <form className="gm-approval-form" onSubmit={event => {
              event.preventDefault();
              try {
                const approval = createGroupMotorProfileApproval(profile, { sessionDate, reference, recordedBy });
                onChange([...approvals, approval]);
                setMessage("Aprobación registrada.");
              } catch (error) {
                setMessage(error instanceof Error ? error.message : "No se pudo registrar la aprobación.");
              }
            }}>
              <label>Fecha de aprobación del Perfil por el Grupo Motor <input type="date" required value={sessionDate} onChange={e => setSessionDate(e.target.value)} /></label>
              <label>Acta o referencia de la sesión (opcional) <input type="text" value={reference} onChange={e => setReference(e.target.value)} /></label>
              <label>Quién registra <input type="text" required value={recordedBy} onChange={e => setRecordedBy(e.target.value)} /></label>
              <button className="accion accion--decision" type="submit">Registrar la aprobación del Perfil</button>
            </form>
            : <p>El registro requiere permiso de edición sobre el expediente.</p>}
    {message && <p role="status">{message}</p>}
    {history.length > 0 && <details>
      <summary>Historial ({history.length})</summary>
      <ul>{[...history].reverse().map(a => <li key={a.id}>
        {a.profileTitle} · sesión del {day(a.sessionDate)} · registrada por {a.recordedBy}{a.withdrawnAt
          ? ` · retirada el ${day(a.withdrawnAt)}${a.withdrawnBy ? ` por ${a.withdrawnBy}` : ""}`
          : " · de una revisión anterior del Perfil"}
        {onChange && canDeleteProfileApproval(a, current, citing) && <> <button className="accion accion--borrado" type="button" onClick={() => {
          if (!window.confirm(`¿Eliminar del historial la aprobación de «${a.profileTitle}», sesión del ${day(a.sessionDate)}? Nada del expediente la cita. No se puede deshacer.`)) return;
          onChange(approvals.filter(x => x.id !== a.id));
          setMessage("Aprobación eliminada del historial.");
        }}>Eliminar del historial</button></>}
      </li>)}</ul>
    </details>}
  </section>;
}
