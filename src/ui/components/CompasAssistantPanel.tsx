import { useState, type ReactNode } from "react";

export interface AssistantProfileStep {
  title: string;
  pending: number;
  total: number;
  validated: boolean;
}

interface CompasAssistantPanelProps {
  municipalityName: string;
  profile?: AssistantProfileStep;
  /** Lo que aplicaría el asistente sobre el Plan, calculado sin guardar. */
  planPreview: { applied: string[]; blocked?: string };
  planValidated: number;
  /** Revisión nueva del Perfil, creada a partir de la vigente y todavía no vigente (13/12/2026). */
  newerRevision?: { title: string; flagged: string[] };
  /** Ausentes: sin permiso de escritura. */
  onAdoptRevision?: () => Promise<void>;
  onAcceptProfileChoices?: () => Promise<void>;
  onValidateProfile?: () => Promise<void>;
  onApplyPlan?: () => Promise<void>;
  onOpen: (view: "perfil" | "priorizacion" | "plan") => void;
  /** Menú de elección del Perfil vigente, para elegir o descartar una a una en Inicio (13/12/2026). */
  choiceTool?: ReactNode;
}

/**
 * Asistente de propuestas de COMPÁS (12/12/2026; CONTRACT-ACTION-PLAN-CATALOG
 * §18). Reúne en Inicio lo que queda por decidir en el expediente y la
 * propuesta de COMPÁS para cada paso. Aceptar registra con autoría y fecha; todo
 * se deshace por su procedimiento ordinario.
 */
export function CompasAssistantPanel({ municipalityName, profile, planPreview, planValidated, newerRevision, onAdoptRevision, onAcceptProfileChoices, onValidateProfile, onApplyPlan, onOpen, choiceTool }: CompasAssistantPanelProps) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function run(action: () => Promise<void>, done: string) {
    setBusy(true); setError(""); setMessage("");
    try { await action(); setMessage(done); }
    catch (e) { setError(e instanceof Error ? e.message : "No se ha podido registrar."); }
    finally { setBusy(false); }
  }

  const profileDone = profile && profile.pending === 0;
  const items: { key: string; title: string; state: string; done: boolean; action?: ReactNode; tool?: ReactNode }[] = [];
  if (newerRevision) {
    items.push({
      key: "revision", title: "Revisión nueva del Perfil",
      state: `«${newerRevision.title}» está creada y en revisión; la vigente sigue siendo la anterior. COMPÁS propone hacerla vigente y preseleccionar sus propuestas${newerRevision.flagged.length ? `. Marcadas para revisar: ${newerRevision.flagged.join(", ")}` : ""}.`,
      done: false,
      action: onAdoptRevision ? <button type="button" disabled={busy} onClick={() => {
        if (!window.confirm(`¿Establecer «${newerRevision.title}» como vigente y registrar la preselección de sus propuestas? La revisión anterior se conserva y se puede volver a ella en «Gestión y versiones».`)) return;
        void run(onAdoptRevision, "Revisión nueva vigente y preselección registrada. Queda validarla.");
      }}>Establecer como vigente y aceptar la preselección</button> : <button type="button" onClick={() => onOpen("perfil")}>Abrir Perfil</button>,
    });
  }
  if (!profile) {
    items.push({ key: "perfil", title: "Perfil de Salud Local", state: "No hay Perfil vigente cargado.", done: false });
  } else {
    items.push({
      key: "eleccion", title: "Elección del equipo técnico",
      state: profileDone ? `${profile.total} de ${profile.total} propuestas resueltas.` : `${profile.pending} de ${profile.total} propuestas sin resolver; COMPÁS las preselecciona.`,
      done: Boolean(profileDone),
      action: !profileDone && onAcceptProfileChoices ? <button type="button" disabled={busy} onClick={() => void run(onAcceptProfileChoices, "Preselección del Perfil registrada.")}>Aceptar preselección COMPÁS</button> : undefined,
      // Elección preceptiva antes de validar: una a una, aquí mismo, mientras el Perfil no esté validado.
      tool: choiceTool && !profile.validated
        ? <details className="compas-assistant__tool" open={!profileDone}><summary>Elegir o descartar una a una</summary>{choiceTool}</details>
        : undefined,
    });
    items.push({
      key: "validacion", title: "Validación técnica del Perfil",
      state: profile.validated ? "Validado por el equipo técnico." : profileDone ? "Listo para validar." : "Se valida cuando no quedan propuestas sin resolver.",
      done: profile.validated,
      action: !profile.validated && profileDone && onValidateProfile ? <button type="button" disabled={busy} onClick={() => {
        if (!window.confirm(`¿Registrar la validación técnica de «${profile.title}» con tu cuenta?`)) return;
        void run(onValidateProfile, "Validación técnica del Perfil registrada.");
      }}>Registrar validación técnica</button> : undefined,
    });
  }
  items.push({
    key: "plan", title: "Del Perfil al Plan de Acción",
    state: planPreview.blocked
      ? planPreview.blocked
      : planPreview.applied.length
        ? `Propuestas pendientes: ${planPreview.applied.join(" ")}`
        : "Tabla, priorización, objetivos, marco de evaluación y necesidades: sin propuestas pendientes.",
    done: !planPreview.blocked && planPreview.applied.length === 0,
    action: !planPreview.blocked && planPreview.applied.length && onApplyPlan
      ? <button type="button" className="tp-panel__open-btn" disabled={busy} onClick={() => void run(onApplyPlan, "Propuestas de COMPÁS aceptadas y guardadas en Firebase.")}>Aceptar las propuestas de COMPÁS</button>
      : planPreview.blocked ? <button type="button" onClick={() => onOpen("priorizacion")}>Abrir Priorización</button> : undefined,
  });
  items.push({
    key: "validar-plan", title: "Validación del Plan de Acción",
    state: planValidated ? `${planValidated} ${planValidated === 1 ? "versión validada" : "versiones validadas"}.` : "Sin versión validada.",
    done: planValidated > 0,
    action: <button type="button" onClick={() => onOpen("plan")}>{planValidated ? "Abrir Plan resultante" : "Revisar y validar el Plan de Acción"}</button>,
  });

  return (
    <section className="workspace-panel compas-assistant" aria-label="Propuestas de COMPÁS">
      <p className="eyebrow">Propuestas de COMPÁS · {municipalityName}</p>
      <h2>Lo que queda por decidir</h2>
      <p className="panel-note">Cada paso llega con una propuesta de COMPÁS. Aceptarla la registra con tu nombre y la fecha; se puede cambiar después en su pantalla y toda decisión se retira y se restaura con historial. COMPÁS no sustituye una decisión del Grupo Motor ni valida por ti.</p>
      <ol className="compas-assistant__steps">
        {items.map(item => (
          <li key={item.key} data-done={item.done}>
            <p><strong>{item.done ? "✓ " : ""}{item.title}</strong> · {item.state}</p>
            {item.action}
            {item.tool}
          </li>
        ))}
      </ol>
      {error && <p className="ep-error" role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <p><button type="button" onClick={() => onOpen("perfil")}>Abrir Perfil</button>{" "}<button type="button" onClick={() => onOpen("priorizacion")}>Abrir Priorización</button></p>
    </section>
  );
}
