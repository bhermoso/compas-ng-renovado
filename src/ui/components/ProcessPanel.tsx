import { meetingPresentation } from "../../application/process/meetingPresentations";
import type { MeetingDecisionState } from "../../application/process/meetingPresentation";
import { useMemo, useState } from "react";
import type { ConfirmedProcessMilestone } from "../../application/process/zagraConfirmedMilestones";
import {
  PROCESS_MILESTONE_KINDS, milestoneKindLabel, sortMilestones,
  type ProcessMilestone, type ProcessMilestoneKind,
} from "../../domain/process/ProcessMilestone";
import type { Slide } from "../../application/process/processPresentation";
import {
  MAX_PROCESS_PRESENTATION_BYTES, readProcessPresentationPackage, type ProcessPresentationPackage,
  type StoredProcessPresentation,
} from "../../domain/process/ProcessPresentationPackage";
import { ProcessPresentation } from "./ProcessPresentation";

import type { ExternalHealthProfile } from "../../domain/health-profile/ExternalHealthProfile";

interface ProcessPanelProps {
  profile?: ExternalHealthProfile;
  approvedProfileSessionDate?: string;
  municipalityName: string;
  milestones: ProcessMilestone[];
  pendingConfirmedMilestones?: readonly ConfirmedProcessMilestone[];
  slides: Slide[];
  historicalSlides?: Slide[];
  authorName: string;
  /** Sin permiso de escritura, los hitos se consultan pero no se editan. */
  onChange?: (next: ProcessMilestone[]) => void;
  savedPresentation?: StoredProcessPresentation;
  onSavePresentation?: (presentation: ProcessPresentationPackage | undefined) => Promise<void>;
  onGoToCycle: () => void;
  /** Sección de la página de Proceso que se muestra. */
  section: ProcessSection;
  zagraSelection?: ReadonlySet<string>;
  zagraPlanConfirmed?: boolean;
  /** Estado del expediente para el cierre del guion del Grupo Motor sin Plan aprobado. */
  decisionState?: MeetingDecisionState;
  onZagraSelectionChange?: (selection: Set<string>) => void;
}

export type ProcessSection = "presentacion" | "hitos" | "registrar";

const EMPTY = { kind: "impulso" as ProcessMilestoneKind, date: "", title: "", place: "", note: "" };

function shortDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function ProcessPanel({ profile, approvedProfileSessionDate, milestones, pendingConfirmedMilestones = [], slides, historicalSlides, authorName, onChange, savedPresentation, onSavePresentation, onGoToCycle, section, zagraSelection, onZagraSelectionChange, zagraPlanConfirmed = false, decisionState }: ProcessPanelProps) {
  const [draft, setDraft] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [presenting, setPresenting] = useState<"historical" | "current" | "meeting" | "zagra-meeting" | null>(null);
  const [savingPresentation, setSavingPresentation] = useState(false);
  const [presentationMessage, setPresentationMessage] = useState("");
  const [presentationError, setPresentationError] = useState("");
  const ordered = useMemo(() => sortMilestones(milestones), [milestones]);

  const add = () => {
    if (!onChange) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) { setError("Indica la fecha del hito."); return; }
    if (!draft.title.trim()) { setError("Indica un título para el hito."); return; }
    const milestone: ProcessMilestone = {
      id: crypto.randomUUID(), kind: draft.kind, date: draft.date, title: draft.title.trim(),
      ...(draft.place.trim() ? { place: draft.place.trim() } : {}),
      ...(draft.note.trim() ? { note: draft.note.trim() } : {}),
      createdAt: new Date().toISOString(),
      ...(authorName ? { createdBy: authorName } : {}),
    };
    onChange([...milestones, milestone]);
    setDraft(EMPTY);
    setError(null);
  };

  const remove = (m: ProcessMilestone) => {
    if (!onChange) return;
    if (!window.confirm(`¿Eliminar el hito «${m.title}» (${shortDate(m.date)})?`)) return;
    onChange(milestones.filter((x) => x.id !== m.id));
  };

  async function changePresentation(file?: File) {
    if (!onSavePresentation) return;
    setSavingPresentation(true);
    setPresentationMessage("");
    setPresentationError("");
    try {
      if (file && file.size > MAX_PROCESS_PRESENTATION_BYTES) throw new Error("El archivo supera el límite de 64 kB.");
      const presentation = file ? readProcessPresentationPackage(await file.text()) : undefined;
      await onSavePresentation(presentation);
      setPresentationMessage(file ? "Presentación guardada en el expediente compartido." : "Presentación retirada del expediente.");
    } catch (error) {
      setPresentationError(error instanceof Error ? error.message : String(error));
    } finally {
      setSavingPresentation(false);
    }
  }

  const meeting = useMemo(() => meetingPresentation(slides, profile, approvedProfileSessionDate, { ...decisionState, milestones }), [slides, profile, approvedProfileSessionDate, decisionState, milestones]);
  const meetingSlides = meeting?.slides ?? [];
  const DeckContainer = meetingSlides.length ? "details" : "div";
  if (section === "presentacion") return (
    <div className="process-panel process-panel--presentation">
      {meetingSlides.length > 0 ? <>
        <button type="button" className="primary-button" onClick={() => setPresenting("zagra-meeting")}>Presentación del Grupo Motor · {meeting!.session} · {meetingSlides.length} diapositivas</button>
        <p className="panel-note">{meeting!.planApproved ? `Recorrido, resultados del Perfil, epidemiología con periodos y fuentes, participación, activos y ${zagraPlanConfirmed ? "Plan de acción aprobado" : "propuesta única de Plan de Acción"}.` : meeting!.contents}</p>
        <button type="button" className="secondary-button accion accion--consulta" onClick={onGoToCycle}>{!meeting!.planApproved ? "Abrir Priorización" : zagraPlanConfirmed ? "Abrir el Plan de acción" : "Abrir la propuesta del Plan de Acción"}</button>
      </> : <>
        <button type="button" className="primary-button" onClick={() => setPresenting("current")}>Presentar el recorrido y la próxima reunión</button>
        {slides.some(slide => slide.type === "meeting") && <button type="button" className="secondary-button" onClick={() => setPresenting("meeting")}>Ir a la próxima reunión</button>}
        {historicalSlides && <button type="button" className="secondary-button" onClick={() => setPresenting("historical")}>Presentar la revisión anterior · {historicalSlides.length} diapositivas</button>}
        <p className="panel-note">{slides.length} diapositivas con el recorrido registrado, los materiales del expediente y una propuesta de trabajo para la próxima reunión.</p>
      </>}
      {meetingSlides.length > 0 && <details className="zpt__previous-plan"><summary>Archivo documental del proceso (no es el guion de la reunión)</summary>
        <button type="button" className="secondary-button accion accion--consulta" onClick={() => setPresenting("current")}>Consultar recorrido documentado</button>
        {historicalSlides && <button type="button" className="secondary-button accion accion--consulta" onClick={() => setPresenting("historical")}>Consultar revisión anterior</button>}
      </details>}
      {(onSavePresentation || savedPresentation) && <DeckContainer className="process-deck">
        {meetingSlides.length ? <summary>Archivo: documento de presentación incorporado al expediente</summary> : <h3>Presentación del expediente</h3>}
        {savedPresentation && <p className="panel-note">
          {slides.some(slide => slide.type === "documentary-page" && !slide.historicalSource)
            ? `Asociada a «${savedPresentation.profileTitle}».`
            : `La presentación guardada corresponde a «${savedPresentation.profileTitle}».`}
        </p>}
        {!savedPresentation && <p className="panel-note">Sin presentación propia: se proyecta la que COMPÁS compone con el expediente.</p>}
        {onSavePresentation && <div className="process-deck__actions">
          <label>{savedPresentation ? "Reemplazar presentación (JSON)" : "Cargar presentación (JSON)"}
            <input type="file" accept=".json,application/json" disabled={savingPresentation} onChange={event => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void changePresentation(file);
            }} />
          </label>
          {savedPresentation && <button type="button" className="secondary-button accion accion--borrado" disabled={savingPresentation} onClick={() => {
            if (window.confirm("¿Retirar la presentación guardada de este expediente?")) void changePresentation();
          }}>Retirar presentación</button>}
        </div>}
        {presentationMessage && <p role="status">{presentationMessage}</p>}
        {presentationError && <p role="alert" className="process-form__error">{presentationError}</p>}
      </DeckContainer>}
      {presenting && (
        <ProcessPresentation
          slides={presenting === "zagra-meeting" ? meetingSlides : presenting === "historical" && historicalSlides ? historicalSlides : slides}
          confirmedSelection={presenting === "zagra-meeting" && zagraPlanConfirmed && !!meeting?.planApproved}
          initialIndex={presenting === "meeting" ? slides.findIndex(slide => slide.type === "meeting-page" || slide.type === "meeting") : 0}
          {...(presenting === "zagra-meeting" && meeting?.planApproved && zagraSelection && onZagraSelectionChange ? { controlledSelection: zagraSelection, onSelectionChange: onZagraSelectionChange } : {})}
          onClose={() => setPresenting(null)}
          onGoToCycle={() => { setPresenting(null); onGoToCycle(); }}
        />
      )}
    </div>
  );

  if (section === "hitos") return (
    <div className="process-panel">
      {pendingConfirmedMilestones.length > 0 && <section aria-label="Hitos confirmados pendientes de incorporar">
        <h3>Hitos confirmados pendientes de incorporar al expediente</h3>
        <ol className="process-milestones">
          {pendingConfirmedMilestones.map(m => <li key={m.id} className={`process-milestone process-milestone--${m.kind}`}>
            <span className="process-milestone__date">{shortDate(m.date)}</span>
            <span className="process-milestone__body"><strong>{m.title}</strong><span className="process-milestone__note">{m.note}</span></span>
          </li>)}
        </ol>
        {onChange ? <button type="button" className="primary-button accion accion--decision" onClick={() => {
          const createdAt = new Date().toISOString();
          onChange([...milestones, ...pendingConfirmedMilestones.map(m => ({...m, createdAt, ...(authorName ? {createdBy: authorName} : {})}))]);
        }}>Registrar los hitos confirmados</button> : <p className="panel-note">La incorporación al expediente requiere acceso de edición.</p>}
      </section>}
      {ordered.length === 0
        ? <p className="empty-state">Todavía no hay hitos registrados.</p>
        : (
          <ol className="process-milestones">
            {ordered.map((m) => (
              <li key={m.id} className={`process-milestone process-milestone--${m.kind}`}>
                <span className="process-milestone__date">{shortDate(m.date)}</span>
                <span className="process-milestone__body">
                  <span className="process-milestone__kind">{milestoneKindLabel(m.kind)}</span>
                  <strong>{m.title}</strong>
                  {m.place && <span>{m.place}</span>}
                  {m.note && <span className="process-milestone__note">{m.note}</span>}
                </span>
                {onChange && <button type="button" className="secondary-button accion accion--borrado" onClick={() => remove(m)}>Eliminar</button>}
              </li>
            ))}
          </ol>
        )}
    </div>
  );

  if (!onChange) return <p className="panel-note">Hace falta permiso de edición del expediente para registrar hitos.</p>;
  return (
    <div className="process-panel">
      <fieldset className="process-form">
        <legend>Registrar un hito</legend>
        <label>Tipo
          <select value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as ProcessMilestoneKind })}>
            {PROCESS_MILESTONE_KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
          </select>
        </label>
        <label>Fecha<input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></label>
        <label className="process-form__wide">Título<input type="text" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>
        <label className="process-form__wide">Lugar (opcional)<input type="text" value={draft.place} onChange={(e) => setDraft({ ...draft, place: e.target.value })} /></label>
        <label className="process-form__full">Nota (opcional)<textarea rows={2} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} /></label>
        {error && <p className="process-form__error" role="alert">{error}</p>}
        <button type="button" className="primary-button" onClick={add}>Añadir hito</button>
      </fieldset>
    </div>
  );
}
