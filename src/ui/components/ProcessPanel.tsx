import { useMemo, useState } from "react";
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

interface ProcessPanelProps {
  municipalityName: string;
  milestones: ProcessMilestone[];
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
}

export type ProcessSection = "presentacion" | "hitos" | "registrar";

const EMPTY = { kind: "impulso" as ProcessMilestoneKind, date: "", title: "", place: "", note: "" };

function shortDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function zagraMeetingSlides(slides: Slide[]): Slide[] {
  const cover = slides.find(slide => slide.type === "cover");
  if (!cover || cover.municipality !== "Zagra") return [];
  return [
    cover,
    { type: "journey", items: [
      { label: "Diagnóstico", detail: "Informe de salud y participación local" },
      { label: "Perfil", detail: cover.validatedAt ? "Validación técnica registrada" : "Consultar el estado del Perfil vigente" },
      { label: "28 de octubre", detail: "Acuerdo del Grupo Motor sobre las dos líneas" },
      { label: "17 de diciembre", detail: "Selección de objetivos del Plan de Acción" },
    ] },
    { type: "figures", eyebrow: "Líneas ya acordadas", title: "Objetivos de partida para el Plan", source: "Propuestas para la sesión · catálogo de COMPÁS",
      figures: [
        { id: "ENV-L-OE3.1", value: "ENV-L-OE3.1", unit: "Envejecimiento saludable", title: "Incrementar la práctica de ejercicio físico en personas mayores de 55 años", period: "", source: "", comparisons: [] },
        { id: "BEM-OE4.1", value: "BEM-OE4.1", unit: "Bienestar emocional y salud mental", title: "Actualizar anualmente el mapa de activos para la salud de cada UGC", period: "", source: "", comparisons: [] },
      ],
    },
    { type: "figures", eyebrow: "Grupo Motor de Zagra · 17 de diciembre", title: "Una hora para cerrar la selección", source: "Guion de trabajo · Proceso de Zagra",
      figures: [
        { id: "recorrido", value: "10", unit: "minutos", title: "Recapitular el recorrido", period: "", source: "", comparisons: [] },
        { id: "perfil", value: "15", unit: "minutos", title: "Revisar la selección del Perfil", period: "", source: "", comparisons: [] },
        { id: "objetivos", value: "20", unit: "minutos", title: "Aceptar o cambiar los objetivos", period: "", source: "", comparisons: [] },
        { id: "cierre", value: "15", unit: "minutos", title: "Cerrar el acta y descargar el Plan", period: "", source: "", comparisons: [] },
      ],
    },
  ];
}

export function ProcessPanel({ milestones, slides, historicalSlides, authorName, onChange, savedPresentation, onSavePresentation, onGoToCycle, section }: ProcessPanelProps) {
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

  const meetingSlides = zagraMeetingSlides(slides);
  if (section === "presentacion") return (
    <div className="process-panel process-panel--presentation">
      {meetingSlides.length > 0 && <button type="button" className="primary-button" onClick={() => setPresenting("zagra-meeting")}>Presentar la reunión del Grupo Motor</button>}
      <button type="button" className={meetingSlides.length ? "secondary-button" : "primary-button"} onClick={() => setPresenting("current")}>{meetingSlides.length ? "Consultar el recorrido completo" : "Presentar el recorrido y la próxima reunión"}</button>
      {!meetingSlides.length && slides.some(slide => slide.type === "meeting") && <button type="button" className="secondary-button" onClick={() => setPresenting("meeting")}>
        Ir a la próxima reunión
      </button>}
      {historicalSlides && <button type="button" className="secondary-button" onClick={() => setPresenting("historical")}>
        Presentar la revisión anterior · {historicalSlides.length} diapositivas
      </button>}
      <p className="panel-note">
        {slides.length} diapositivas con el recorrido registrado, los materiales del expediente y una propuesta de trabajo para la próxima reunión.
      </p>
      {(onSavePresentation || savedPresentation) && <div className="process-deck">
        <h3>Presentación del expediente</h3>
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
          {savedPresentation && <button type="button" className="secondary-button" disabled={savingPresentation} onClick={() => {
            if (window.confirm("¿Retirar la presentación guardada de este expediente?")) void changePresentation();
          }}>Retirar presentación</button>}
        </div>}
        {presentationMessage && <p role="status">{presentationMessage}</p>}
        {presentationError && <p role="alert" className="process-form__error">{presentationError}</p>}
      </div>}
      {presenting && (
        <ProcessPresentation
          slides={presenting === "zagra-meeting" ? meetingSlides : presenting === "historical" && historicalSlides ? historicalSlides : slides}
          initialIndex={presenting === "meeting" ? slides.findIndex(slide => slide.type === "meeting-page" || slide.type === "meeting") : 0}
          onClose={() => setPresenting(null)}
          onGoToCycle={() => { setPresenting(null); onGoToCycle(); }}
        />
      )}
    </div>
  );

  if (section === "hitos") return (
    <div className="process-panel">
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
                {onChange && <button type="button" className="secondary-button" onClick={() => remove(m)}>Eliminar</button>}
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
