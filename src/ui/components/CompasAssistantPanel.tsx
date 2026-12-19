import { useState, type ReactNode } from "react";
import "./CompasAssistantPanel.css";
import { PLANNING_CYCLE_STEPS } from "./planningCycleSteps";
import { CompasGlossary, TermHint } from "./CompasTerms";
import type { CompasTermId } from "../../domain/glossary/compasTerms";

export interface AssistantProfileStep {
  title: string;
  pending: number;
  total: number;
  validated: boolean;
  /** Incumplimientos de la estructura del Perfil (seis páginas de datos, siete apartados). */
  structureIssues?: string[];
}

/** Qué resuelve el bloqueo del paso «Del Perfil al Plan de Acción». */
export type PlanBlockResolution = "perfil" | "eleccion" | "tabla" | "grupo-motor" | "lectura" | "priorizacion";

export type AssistantView = "repositorio" | "perfil" | "priorizacion" | "plan" | "plan-local" | "agenda" | "evaluacion";

interface CompasAssistantPanelProps {
  municipalityName: string;
  /** El expediente tiene incorporado el Informe sobre la situación de salud. */
  healthReport?: boolean;
  profile?: AssistantProfileStep;
  /** Lo que aplicaría el asistente sobre el Plan, calculado sin guardar. */
  planPreview: { applied: string[]; blocked?: string; resolve?: PlanBlockResolution; description?: string };
  planValidated: number;
  /** La última versión validada del Plan se basó en otra decisión del Grupo Motor. */
  planStale?: boolean;
  /** Actuaciones registradas en la agenda. */
  agendaCount?: number;
  /** Rondas de evaluación registradas y si hay una evaluación final validada. */
  evaluation?: { rounds: number; finalValidated: boolean };
  /** Revisión nueva del Perfil, creada a partir de la vigente y todavía no vigente (13/12/2026). */
  newerRevision?: { title: string; flagged: string[] };
  /** Ausentes: sin permiso de escritura. */
  onAdoptRevision?: () => Promise<void>;
  onAcceptProfileChoices?: () => Promise<void>;
  onValidateProfile?: () => Promise<void>;
  onApplyPlan?: () => Promise<void>;
  onOpen: (view: AssistantView) => void;
  /** Abre Priorización en la decisión del Grupo Motor. */
  onOpenGroupMotor?: () => void;
  /** Menú de elección del Perfil vigente, para elegir o descartar una a una en Inicio (13/12/2026). */
  choiceTool?: ReactNode;
  /** Tabla de correspondencias del Perfil vigente, para declararla y validarla en Inicio (13/12/2026). */
  correspondenceTool?: ReactNode;
  /** Priorización propuesta por COMPÁS, para verla antes de aceptarla (19/12/2026). */
  proposal?: ReadonlyArray<{ title: string; recommendationIds: readonly string[]; motive?: string; wholeLine: boolean;
    generals: ReadonlyArray<{ label: string; specifics: ReadonlyArray<{ code: string; label: string }> }> }>;
  /** Confirmación de lo último registrado desde una herramienta que ya no se muestra (14/12/2026). */
  notice?: string;
}

interface RouteItem { key: string; title: string; state: string; done: boolean; action?: ReactNode; tool?: ReactNode }

/** Fase del ciclo de Inicio a la que pertenece cada paso: número, verbo y color de la portada. */
const cyclePhase = (phase: number) => ({ n: PLANNING_CYCLE_STEPS[phase - 1].n, verb: PLANNING_CYCLE_STEPS[phase - 1].verb, phase });
/** Términos que explica cada paso del recorrido (punto 5 del plan del 15/12/2026). */
const STEP_TERMS: Record<string, readonly CompasTermId[]> = {
  informe: ["informe"],
  revision: ["revision", "perfil-vigente", "actualizador"],
  perfil: ["perfil", "regla-n1"],
  validacion: ["validacion-tecnica", "nucleo", "conclusiones", "recomendaciones", "version-institucional"],
  plan: ["tabla-correspondencias", "propuesta-compas", "grupo-motor", "priorizacion", "municipio-elige"],
  "validar-plan": ["plan-accion"],
  pls: ["plan-local"],
  implantacion: ["agenda", "actuaciones-tipo"],
  evaluacion: ["evaluacion"],
};
const PHASE: Record<string, { n: string; verb: string; phase: number | "pls" }> = {
  informe: cyclePhase(1),
  revision: cyclePhase(2),
  perfil: cyclePhase(2),
  eleccion: cyclePhase(2),
  validacion: cyclePhase(2),
  plan: cyclePhase(3),
  "validar-plan": cyclePhase(4),
  pls: { n: "PLS", verb: "Compilar", phase: "pls" },
  implantacion: cyclePhase(5),
  evaluacion: cyclePhase(6),
};

/**
 * Recorrido asistido del expediente (CONTRACT-ACTION-PLAN-CATALOG §18 y §21).
 * Reúne en Inicio todo el ciclo, del Informe a la evaluación. Cada paso sin
 * terminar ofrece cómo avanzar: la propuesta de COMPÁS para aceptar, la
 * herramienta para decidir allí mismo o el botón que lleva a la pantalla donde
 * se resuelve. Aceptar registra con autoría y fecha; todo se deshace por su
 * procedimiento ordinario.
 */
export function CompasAssistantPanel({
  municipalityName, healthReport, profile, planPreview, planValidated, planStale = false, agendaCount = 0, evaluation, newerRevision,
  onAdoptRevision, onAcceptProfileChoices, onValidateProfile, onApplyPlan, onOpen, onOpenGroupMotor, correspondenceTool, notice, proposal,
}: CompasAssistantPanelProps) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const canWrite = Boolean(onApplyPlan || onAcceptProfileChoices || onValidateProfile || onAdoptRevision);

  async function run(action: () => Promise<void>, done: string) {
    setBusy(true); setError(""); setMessage("");
    try { await action(); setMessage(done); }
    catch (e) { setError(e instanceof Error ? e.message : "No se ha podido registrar."); }
    finally { setBusy(false); }
  }
  const open = (view: AssistantView, label: string) => <button type="button" onClick={() => onOpen(view)}>{label}</button>;

  // Las conclusiones y recomendaciones se aceptan con el Perfil: nada que resolver antes de validar (v3.5.0).
  const profileDone = Boolean(profile);
  const items: RouteItem[] = [];

  // 1. Informe sobre la situación de salud.
  if (healthReport !== undefined) items.push({
    key: "informe", title: "Informe sobre la situación de salud",
    state: healthReport ? "Incorporado." : "No está incorporado. Es la base del Perfil: se incorpora en Diagnóstico territorial.",
    done: healthReport,
    ...(healthReport ? {} : { action: open("repositorio", "Incorporar el Informe") }),
  });

  // 2. Perfil: revisión nueva, elección y validación.
  if (newerRevision) {
    items.push({
      key: "revision", title: "Revisión nueva del Perfil",
      state: `«${newerRevision.title}» está creada y en revisión; la vigente sigue siendo la anterior. COMPÁS propone hacerla vigente; después se valida${newerRevision.flagged.length ? `. Marcadas para revisar: ${newerRevision.flagged.join(", ")}` : ""}.`,
      done: false,
      action: onAdoptRevision ? <button type="button" disabled={busy} onClick={() => {
        if (!window.confirm(`¿Establecer «${newerRevision.title}» como vigente? No se registra ninguna elección. La revisión anterior se conserva y se puede volver a ella en «Gestión y versiones».`)) return;
        void run(onAdoptRevision, "Revisión nueva vigente. Queda validarla.");
      }}>Establecer como vigente</button> : open("perfil", "Abrir Gestión y versiones del Perfil"),
    });
  }
  if (!profile) {
    items.push({
      key: "perfil", title: "Perfil de Salud Local",
      state: "No hay Perfil vigente. El Perfil se elabora fuera de COMPÁS y se incorpora con su PDF y su paquete JSON de resultados; desde ahí sigue el recorrido.",
      done: false, action: open("perfil", "Incorporar el Perfil"),
    });
  } else {
    // Sin paso de elección: las conclusiones y recomendaciones se aceptan con el Perfil (Art. 16 ter, v3.5.0).
    items.push({
      key: "validacion", title: "Validación técnica del Perfil",
      state: profile.validated
        ? profile.structureIssues?.length ? `Validado por el equipo técnico, con la estructura incompleta: ${profile.structureIssues.join(" ")}` : "Validado por el equipo técnico."
        : profileDone ? profile.structureIssues?.length ? `No se puede validar todavía: ${profile.structureIssues.join(" ")} Se completa en una revisión nueva, desde el Actualizador.` : "Listo para validar: revisa el documento y registra la validación." : "Revisa el documento y registra la validación.",
      done: profile.validated,
      action: profile.validated ? undefined : profileDone && profile.structureIssues?.length ? open("perfil", "Abrir el Perfil") : profileDone && onValidateProfile ? <>
        {open("perfil", "Revisar el documento")}{" "}
        <button className="accion accion--decision" type="button" disabled={busy} onClick={() => {
          const warning = profile.structureIssues?.length ? `\n\nAviso: ${profile.structureIssues.join(" ")}` : "";
          if (!window.confirm(`¿Registrar la validación técnica de «${profile.title}» con tu cuenta?${warning}`)) return;
          void run(onValidateProfile, "Validación técnica del Perfil registrada.");
        }}>Registrar validación técnica</button>
      </> : open("perfil", "Abrir el Perfil"),
    });
  }

  // 3. Del Perfil al Plan de Acción: tabla, priorización, objetivos, marco y necesidades.
  const planAction = (): { action?: ReactNode; tool?: ReactNode } => {
    if (!planPreview.blocked) return planPreview.applied.length
      ? { action: <>
        {onApplyPlan
          ? <button type="button" className="tp-panel__open-btn accion accion--decision" disabled={busy} onClick={() => void run(onApplyPlan, "Propuestas de COMPÁS aceptadas y guardadas en Firebase.")}>Aceptar las propuestas de COMPÁS</button>
          : null}{" "}{open("plan", "Ver la propuesta en Plan de acción")}
      </>, ...(proposal?.length ? { tool: <details className="compas-assistant__tool">
        <summary>Ver la propuesta de Plan de Acción de COMPÁS ({proposal.length} {proposal.length === 1 ? "línea" : "líneas"})</summary>
        <ol className="compas-assistant__proposal">{proposal.map(line => <li key={line.title}>
          <strong>{line.title}</strong>{line.recommendationIds.length > 0 && <> · desde {line.recommendationIds.join(", ")}</>}
          {line.motive && <p>{line.motive}</p>}
          <ul>{line.generals.map(g => <li key={g.label}>{g.label}{g.specifics.length > 0 && <ul>{g.specifics.map(sp => <li key={sp.code}>{sp.code} · {sp.label}</li>)}</ul>}</li>)}</ul>
          {line.wholeLine && <p className="compas-assistant__note">La recomendación apunta a la línea sin precisar objetivos: entran todos los del catálogo.</p>}
        </li>)}</ol>
        <p>Es un borrador del Plan de Acción que COMPÁS deriva de las recomendaciones del Perfil. Aceptarlo genera el Plan con sus objetivos, indicadores y herramientas de medición. Priorizar sigue siendo del Grupo Motor: puede adoptar estas líneas u otras en Priorización.</p>
      </details> } : {}) }
      : {};
    switch (planPreview.resolve) {
      case "tabla": return correspondenceTool
        ? { tool: <details className="compas-assistant__tool" open><summary>Declarar la tabla de correspondencias aquí</summary>{correspondenceTool}</details> }
        : { action: open("priorizacion", "Declarar la tabla en Priorización") };
      case "grupo-motor": return { action: onOpenGroupMotor
        ? <button className="accion accion--decision" type="button" onClick={onOpenGroupMotor}>Confirmar o actualizar la decisión del Grupo Motor</button>
        : open("priorizacion", "Abrir la decisión del Grupo Motor") };
      case "perfil": return { action: open("perfil", "Incorporar el Perfil") };
      case "eleccion": return { action: open("perfil", "Abrir la elección del Perfil") };
      case "lectura": return { action: open("perfil", "Abrir el Perfil vigente") };
      default: return { action: open("priorizacion", "Abrir Priorización") };
    }
  };
  items.push({
    key: "plan", title: "Del Perfil al Plan de Acción",
    state: planPreview.blocked
      ? planPreview.blocked
      : planPreview.applied.length
        ? `Propuestas pendientes: ${planPreview.applied.join(" ")}`
        : planPreview.description ?? "Tabla, priorización, objetivos, marco de evaluación y necesidades: sin propuestas pendientes.",
    done: !planPreview.blocked && planPreview.applied.length === 0,
    ...planAction(),
  });

  // 4. Plan de Acción, Plan Local de Salud, implantación y evaluación.
  const planReady = !planPreview.blocked && planPreview.applied.length === 0;
  items.push({
    key: "validar-plan", title: "Validación del Plan de Acción",
    state: planValidated && planStale
      ? "La última versión validada se basó en otra decisión del Grupo Motor: revisa el Plan resultante con la decisión vigente y valida una versión nueva."
      : planValidated
      ? `${planValidated} ${planValidated === 1 ? "versión validada" : "versiones validadas"}.`
      : planReady ? "Sin versión validada: revisa el Plan resultante y valídalo." : "Sin versión validada. Se valida cuando el paso anterior está completo.",
    done: planValidated > 0 && !planStale,
    action: open("plan", planValidated && !planStale ? "Abrir Plan resultante" : "Revisar y validar el Plan de Acción"),
  });
  items.push({
    key: "pls", title: "Plan Local de Salud",
    state: planValidated && planStale ? "Se compone con el Plan de Acción validado, que corresponde a una decisión anterior del Grupo Motor: valida antes el Plan vigente." : planValidated ? "Integra el Perfil, el Plan de Acción validado con su cuadro de mando integral y la gobernanza, participación y evaluación. Las agendas van en anexos." : "Se compone solo cuando hay un Plan de Acción validado: valida antes el Plan.",
    done: planValidated > 0 && !planStale,
    action: planValidated ? open("plan-local", "Abrir el Plan Local de Salud") : open("plan", "Revisar y validar el Plan de Acción"),
  });
  items.push({
    key: "implantacion", title: "Implantación",
    state: agendaCount
      ? `${agendaCount} ${agendaCount === 1 ? "actuación registrada" : "actuaciones registradas"} en la agenda.`
      : "Sin actuaciones en la agenda: añádelas desde el catálogo de actuaciones-tipo; cada una genera su ficha.",
    done: agendaCount > 0,
    action: open("agenda", agendaCount ? "Abrir la agenda" : "Abrir el catálogo de actuaciones-tipo"),
  });
  items.push({
    key: "evaluacion", title: "Evaluación",
    state: !planValidated ? "Requiere un Plan de Acción validado: valida antes el Plan."
      : evaluation?.finalValidated ? "Evaluación final validada."
      : evaluation?.rounds ? `${evaluation.rounds} ${evaluation.rounds === 1 ? "evaluación registrada" : "evaluaciones registradas"}; queda la evaluación final.`
      : "Sin evaluaciones registradas: el marco de evaluación del Plan validado guía la primera.",
    done: Boolean(evaluation?.finalValidated),
    action: planValidated ? open("evaluacion", "Abrir Evaluación") : open("plan", "Revisar y validar el Plan de Acción"),
  });

  const next = items.find(item => !item.done);
  const doneCount = items.filter(item => item.done).length;
  return (
    <section className="compas-assistant" aria-label="Recorrido asistido del expediente">
      <header className="compas-assistant__head">
        <p className="compas-assistant__eyebrow">Propuestas de COMPÁS · {municipalityName}</p>
        <h2 className="compas-assistant__title">Recorrido asistido del expediente</h2>
        <p className="compas-assistant__count"><strong>{doneCount} de {items.length}</strong> pasos completos</p>
      </header>
      <p className="compas-assistant__note">Cada paso pendiente ofrece cómo avanzar: la propuesta de COMPÁS para aceptar, la herramienta para decidir aquí mismo o el acceso a la pantalla donde se resuelve. Aceptar registra tu nombre y la fecha; toda decisión se retira y se restaura con historial. COMPÁS no sustituye una decisión del Grupo Motor ni valida por ti.</p>
      {notice && <p className="compas-assistant__message" role="status">{notice}</p>}
      {next
        ? <p className="compas-assistant__next" role="status"><strong>Siguiente paso:</strong> {next.title}.</p>
        : <p className="compas-assistant__next compas-assistant__next--done" role="status"><strong>Recorrido completo:</strong> todos los pasos del ciclo están resueltos.</p>}
      {!canWrite && <p className="compas-assistant__note">Para registrar decisiones hace falta recuperar el expediente compartido con permiso de edición.</p>}
      <ol className="compas-assistant__steps">
        {items.map(item => {
          const phase = PHASE[item.key];
          const status = item.done ? "Hecho" : item === next ? "Siguiente" : "Pendiente";
          return (
            <li key={item.key} data-done={item.done} data-next={item === next} className={`compas-assistant__step compas-assistant__step--${phase.phase}`}>
              <span className="compas-assistant__phase" aria-hidden="true"><span className="compas-assistant__n">{phase.n}</span><span className="compas-assistant__verb">{phase.verb}</span></span>
              <div className="compas-assistant__body">
                <p className="compas-assistant__step-title"><strong>{item.title}</strong></p>
                <p className="compas-assistant__state">{item.state}</p>
                <TermHint ids={STEP_TERMS[item.key] ?? []} />
                {item.action && <div className="compas-assistant__actions">{item.action}</div>}
                {item.tool}
              </div>
              <span className={`compas-assistant__status compas-assistant__status--${item.done ? "done" : item === next ? "next" : "pending"}`}>{item.done ? "✓ " : ""}{status}</span>
            </li>
          );
        })}
      </ol>
      <CompasGlossary />
      {error && <p className="ep-error" role="alert">{error}</p>}
      {message && <p className="compas-assistant__message" role="status">{message}</p>}
    </section>
  );
}
