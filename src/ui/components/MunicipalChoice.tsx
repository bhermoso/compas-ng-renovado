import { recommendationLabel, recommendationParts } from "../../application/health-profile/profileStructure";
import { useState, type ReactNode } from "react";
import { CompasCover } from "./HomePortada";
import { sha256Hex } from "../../application/document-ingestion/sha256";
import { municipalChoiceInfographicHtml } from "../../application/action-plan/municipalChoiceInfographic";
import {
  createMunicipalChoiceConsultation, currentMunicipalChoice, impliedMarks, municipalChoiceAsksLines, municipalChoiceBlockedReason, municipalChoiceCodes, municipalChoiceDictionary, municipalChoicePresentationIsStale,
  municipalChoiceSelection,
  readMunicipalChoice, unmark, MUNICIPAL_CHOICE_QUESTIONS,
  type MunicipalChoiceConsultation, type MunicipalChoiceLine, type MunicipalChoiceOffer,
  type MunicipalChoiceProfile, type MunicipalChoiceResult,
} from "../../application/action-plan/municipalChoice";
import type { ProposedMarks } from "../../application/action-plan/recommendationLineCorrespondence";
import "./MunicipalChoice.css";

/**
 * «<Municipio> elige» (CONTRACT-ACTION-PLAN-CATALOG §15).
 * - MunicipalChoiceSpace: espacio informativo dentro del Plan de Acción.
 * - MunicipalChoicePanel: proyecto de consulta en el Gestor de Encuestas.
 */


function downloadDictionary(consultation: MunicipalChoiceConsultation, fileName = `${consultation.id}_DataDictionary.csv`) {
  const url = URL.createObjectURL(new Blob([municipalChoiceDictionary(consultation)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

const day = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

function basisText(offer: MunicipalChoiceOffer) {
  const n = offer.lines.length;
  if (offer.catalogScope === "catalogo-completo") return `Elección ciudadana abierta · ${selectionCounts(offer.lines)} del catálogo completo. Incluye las opciones no priorizadas.`;
  if (offer.proposalVersion) return `Propuesta única de Plan de Acción de Zagra · ${selectionCounts(offer.lines)}. Las marcas son de trabajo; no constituyen aprobación del Plan.`;
  if (offer.basis === "grupo-motor") {
    return `Modalidad de preselección del Grupo Motor y consulta popular. ${n === 1
      ? "El Grupo Motor adoptó una línea en su priorización y la consulta ofrece solo esa línea."
      : `El Grupo Motor adoptó ${n} líneas en su priorización y la consulta ofrece solo esas líneas.`}`;
  }
  return `Modalidad de elección popular${offer.profileApproval ? `, tras la aprobación del Perfil por el Grupo Motor en su sesión del ${day(offer.profileApproval.sessionDate)}` : ""}. La consulta ofrece las ${n} líneas del catálogo.`;
}

function ProfileInfographic({ profile }: { profile?: MunicipalChoiceProfile }) {
  if (!profile) {
    return <section className="mce-block" aria-labelledby="mce-profile">
      <h4 id="mce-profile" className="mce-eyebrow">Lo que dice el Perfil de Salud Local</h4>
      <p>No hay un Perfil de Salud Local vigente en este expediente. Se incorpora en «Perfil de Salud Local».</p>
    </section>;
  }
  return <section className="mce-block" aria-labelledby="mce-profile">
    <h4 id="mce-profile" className="mce-eyebrow">Lo que dice el Perfil de Salud Local</h4>
    <p className="mce-source">{profile.title}{profile.period && ` · ${profile.period}`} · {profile.validated
      ? "revisión validada por el equipo técnico"
      : "revisión vigente pendiente de validación técnica"}</p>
    {profile.figures.length > 0 && <dl className="mce-figures" aria-label="Cifras clave">
      {profile.figures.map((figure, i) => <div key={i} className="mce-figure">
        <dt className="mce-figure__value">{figure.value}{figure.unit && <small> {figure.unit}</small>}</dt>
        <dd className="mce-figure__text">{figure.sentence}</dd>
        {figure.citation && <dd className="mce-figure__source">{figure.citation}</dd>}
      </div>)}
    </dl>}
    {profile.overallReading.length > 0 && <div className="mce-reading">
      <h5>Lectura de conjunto</h5>
      {profile.overallReading.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
    </div>}
    {profile.conclusions.length > 0 && <div>
      <h5>Conclusiones</h5>
      <ol className="mce-list">
        {profile.conclusions.map(c => <li key={c.id}><span className="mce-list__id">{c.id}</span><span>{c.text}</span></li>)}
      </ol>
    </div>}
    {profile.recommendations.length > 0 && <div>
      <h5>Recomendaciones</h5>
      {/* Misma disposición que las conclusiones; el tipo, como etiqueta. */}
      <ol className="mce-list">
        {profile.recommendations.map(r => <li key={r.id}><span className="mce-list__id">{r.id}</span>
          <span>{r.type && <span className="mce-list__tag">{r.type}</span>}{recommendationParts(r).title ?? r.text}</span></li>)}
      </ol>
    </div>}
    <p className="mce-note">Texto literal del Perfil vigente; de cada recomendación se muestra su título.{profile.validated && " Las propuestas que el equipo técnico descartó no se muestran."}</p>
  </section>;
}

/** Vista previa del cuestionario: aplica la implicación específico → general → línea. No guarda nada. */
export function MunicipalChoiceBallot({ lines, askLines = lines.length > 1, useLineTitles = false }: { lines: readonly MunicipalChoiceLine[]; askLines?: boolean; useLineTitles?: boolean }) {
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const implied = impliedMarks(lines, marked);
  const q = MUNICIPAL_CHOICE_QUESTIONS;
  const toggle = (code: string, checked: boolean) =>
    setMarked(current => checked ? new Set([...impliedMarks(lines, current), code]) : unmark(lines, impliedMarks(lines, current), code));
  const box = (code: string, label: string) => <label className="mce-ballot__choice">
    <input type="checkbox" checked={implied.has(code)} onChange={event => toggle(code, event.currentTarget.checked)} /> {label}
  </label>;

  return <form className="mce-ballot" aria-label="Vista previa del cuestionario" onSubmit={event => event.preventDefault()}>
    {askLines && <p className="mce-ballot__question">{q.lines} <span>{q.linesNote}</span></p>}
    {lines.map(line => <fieldset key={line.moduleId} className="mce-ballot__line">
      <legend>{line.title}</legend>
      {askLines ? box(line.moduleId, useLineTitles ? line.title : line.strategicObjective || line.title) : line.strategicObjective && <p className="mce-ballot__strategic">{line.strategicObjective}</p>}
      {line.strategicSource && <p className="panel-note">{line.strategicSource}</p>}
      {line.generals.length > 0 && (!askLines || implied.has(line.moduleId)) && <>
        <p className="mce-ballot__question">{q.generals(line.title)} <span>{q.generalsNote}</span></p>
        <ul>{line.generals.map(general => <li key={general.code}>
          {general.blockTitle && <p className="mce-select__strategic"><strong>{general.blockTitle}</strong></p>}
          {box(general.code, general.label)}
          {implied.has(general.code) && general.specifics.length > 0 && <>
            <p className="mce-ballot__question">{q.specifics(general.label)} <span>{q.specificsNote}</span></p>
            <ul>{general.specifics.map(specific => <li key={specific.code}>{box(specific.code, specific.label)}</li>)}</ul>
          </>}
        </li>)}</ul>
      </>}
    </fieldset>)}
  </form>;
}

/** Personas y porcentaje sobre las respuestas completas, con una barra de un solo tono. */
function Votes({ votes, total }: { votes: number; total: number }) {
  const pct = total ? Math.round(votes / total * 100) : 0;
  return <td><div className="mce-votes">
    <span className="mce-votes__bar" aria-hidden="true"><span style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} /></span>
    <span className="mce-votes__value">{votes}{total ? <small> · {pct} %</small> : null}</span>
  </div></td>;
}

/** Vista de la presentación tal como la mostrará REDCap, con los logos de esta instalación. */
export function RedcapPresentationPreview({ consultation }: { consultation: MunicipalChoiceConsultation }) {
  if (!consultation.presentation) return <p>Esta consulta se preparó sin la presentación del Perfil.</p>;
  return <ProfilePresentationFrame municipalityName={consultation.presentation.municipalityName} profile={consultation.presentation.profile} />;
}

/** Resumen infográfico del Perfil: primera página de la encuesta en REDCap. */
function ProfilePresentationFrame({ municipalityName, profile }: { municipalityName: string; profile?: MunicipalChoiceProfile }) {
  const [height, setHeight] = useState(900);
  const base = typeof window === "undefined" ? undefined : new URL(`${import.meta.env.BASE_URL}branding/`, window.location.href).href;
  const html = municipalChoiceInfographicHtml(municipalityName, profile, base);
  return <iframe className="mce-redcap-preview" title="Presentación del Perfil en REDCap" sandbox="allow-same-origin"
    srcDoc={`<!doctype html><meta charset="utf-8"><body style="margin:0;background:#fff">${html}</body>`}
    style={{ height }} onLoad={event => {
      const frame = event.currentTarget;
      const doc = frame.contentDocument;
      if (!doc) return;
      // Dentro de un desplegable cerrado el marco no tiene medida (0 px): se vuelve
      // a medir cuando el contenido cambia de tamaño, también al abrirlo.
      const measure = () => { const contentHeight = doc.body.scrollHeight; if (contentHeight > 0) setHeight(contentHeight + 8); };
      measure();
      const Observer = (frame.contentWindow as (Window & typeof globalThis) | null)?.ResizeObserver;
      if (Observer) new Observer(measure).observe(doc.body);
    }} />;
}

export function MunicipalChoiceResults({ consultation, result }: { consultation: MunicipalChoiceConsultation; result: MunicipalChoiceResult }) {
  const total = result.completed;
  return <div className="mce-results">
    <p>{result.completed} respuestas completas · {result.ignored} registros sin completar, no contados · {result.abstentions} sin ninguna marca. Exportación «{result.sourceFile}», leída el {day(result.readAt)}.</p>
    <table>
      <caption>Personas que eligen cada línea y objetivo. Elegir un objetivo específico cuenta también para su objetivo general y su línea.</caption>
      <thead><tr><th scope="col">Línea u objetivo</th><th scope="col">Personas</th></tr></thead>
      {consultation.lines.map((line, i) => <tbody key={line.moduleId}>
        <tr className="mce-results__line"><th scope="row">{line.title}</th><Votes votes={result.lineVotes[i]} total={total} /></tr>
        {line.generals.map((general, j) => [
          <tr key={general.code} className="mce-results__general"><td>{general.label}</td><Votes votes={result.generalVotes[i][j]} total={total} /></tr>,
          ...general.specifics.map((specific, k) => <tr key={specific.code} className="mce-results__specific">
            <td>{specific.label}</td><Votes votes={result.specificVotes[i][j][k]} total={total} />
          </tr>),
        ])}
      </tbody>)}
    </table>
    {result.observations.length > 0 && <details>
      <summary>Observaciones ({result.observations.length})</summary>
      <ul>{result.observations.map((observation, i) => <li key={i}>{observation}</li>)}</ul>
    </details>}
  </div>;
}

/** Árbol de lo que se puede preguntar: líneas, objetivo estratégico, generales y específicos con su indicador. */
export function MunicipalChoiceSelector({ lines, marked, onChange, disabled, proposal, specificSelection = false, readOnly = false }: {
  lines: readonly MunicipalChoiceLine[];
  marked: ReadonlySet<string>;
  onChange: (marked: Set<string>) => void;
  disabled?: boolean;
  /** Propuesta de partida según la tabla de correspondencias validada (§15 bis). */
  proposal?: ProposedMarks;
  /** En la propuesta única de Zagra, marcar un padre marca todos sus específicos. */
  specificSelection?: boolean;
  /** Catálogo completo: muestra todas las opciones sin permitir recortar la oferta ciudadana. */
  readOnly?: boolean;
}) {
  const implied = impliedMarks(lines, marked);
  const toggle = (code: string, checked: boolean) => {
    if (!specificSelection) {
      onChange(checked ? new Set([...implied, code]) : unmark(lines, implied, code));
      return;
    }
    const line = lines.find(l => l.moduleId === code);
    const general = lines.flatMap(l => l.generals).find(g => g.code === code);
    const codes = line ? line.generals.flatMap(g => g.specifics.map(s => s.code)) : general ? general.specifics.map(s => s.code) : [code];
    const next = new Set(marked);
    for (const id of codes) if (checked) next.add(id); else next.delete(id);
    onChange(next);
  };
  const box = (code: string, label: string, className = "") => readOnly ? <span className={`mce-select__choice ${className}`}>{label}</span> : <label className={`mce-select__choice ${className}`}>
    <input type="checkbox" checked={implied.has(code)} disabled={disabled} onChange={event => toggle(code, event.currentTarget.checked)} /> <span>{label}</span>
    {proposal?.marked.has(code) && <small className="mce-select__reason">Propuesta: {(proposal.reasons.get(code) ?? []).join(", ")}</small>}
  </label>;
  return <div className="mce-select">
    {!readOnly && <p className="mce-select__tools">
      {proposal && proposal.marked.size > 0 && <button type="button" disabled={disabled} onClick={() => onChange(new Set(proposal.marked))}>Aplicar la propuesta</button>}
      <button type="button" disabled={disabled} onClick={() => onChange(municipalChoiceCodes(lines))}>Marcar todo</button>
      <button type="button" disabled={disabled} onClick={() => onChange(new Set())}>Desmarcar todo</button>
    </p>}
    {lines.map(line => {
      const content = <>
      {line.strategicObjective && <p className="mce-select__strategic"><strong>Objetivo estratégico.</strong> {line.strategicObjective}</p>}
      <ul>{line.generals.map(general => <li key={general.code}>
        {general.blockTitle && <p className="mce-select__strategic"><strong>{general.blockTitle}</strong></p>}
        {box(general.code, general.label, "mce-select__choice--general")}
        {general.source && <small className="panel-note">{general.source}</small>}
        {general.specifics.length > 0 && <ul>{general.specifics.map(specific => <li key={specific.code}>
          {box(specific.code, specific.label)}
          {specific.source && <small className="panel-note">{specific.source}</small>}
          {specific.localScope && <small className="panel-note">Ámbito local: {specific.localScope}</small>}
          {specific.indicator && <p className="mce-select__indicator">Indicador: {specific.indicator}{specific.indicatorSource && <> · {specific.indicatorSource}</>}</p>}
          {specific.comparison && <small className="panel-note">Fuente de medición y comparación: {specific.comparison}</small>}
          {specific.caution && <small className="panel-note">Alcance: {specific.caution}</small>}
        </li>)}</ul>}
      </li>)}</ul>
      </>;
      return readOnly ? <details key={line.moduleId} className="mce-select__line mce-select__line--catalog">
        <summary><strong>{line.title}</strong><small>{line.generals.length} generales · {line.generals.reduce((n,g)=>n+g.specifics.length,0)} específicos</small></summary>
        {content}
      </details> : <fieldset key={line.moduleId} className="mce-select__line">
        <legend>{box(line.moduleId, line.title, "mce-select__choice--line")}</legend>
        {content}
      </fieldset>;
    })}
  </div>;
}

function selectionCounts(lines: readonly MunicipalChoiceLine[]) {
  const generals = lines.reduce((n, l) => n + l.generals.length, 0);
  const specifics = lines.reduce((n, l) => n + l.generals.reduce((m, g) => m + g.specifics.length, 0), 0);
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  return `${plural(lines.length, "línea", "líneas")}, ${plural(generals, "objetivo general", "objetivos generales")} y ${plural(specifics, "objetivo específico", "objetivos específicos")}`;
}

/**
 * Espacio «<Municipio> elige» dentro del Plan de Acción: presenta el Perfil,
 * permite elegir qué se pregunta y genera el diccionario REDCap. El resultado
 * informa al Grupo Motor; no modifica el Plan.
 */
export function MunicipalChoiceSpace({
  municipalityId, municipalityName, profile, offer, blockedReason, consultations, onSave, onOpenManager, onOpenGroupMotorDecision, approvalSlot,
  lineSources = {}, decision, proposal, proposalBasis, correspondenceSlot, controlledSelection, onControlledSelectionChange,
}: {
  municipalityId: string;
  municipalityName: string;
  profile?: MunicipalChoiceProfile;
  offer?: MunicipalChoiceOffer;
  /** Motivo por el que no se puede generar el diccionario (priorización no vigente, falta la aprobación del Perfil). */
  blockedReason?: string;
  consultations: readonly MunicipalChoiceConsultation[];
  /** Guarda la consulta en el expediente; sin él no se puede generar el diccionario. */
  onSave?: (consultation: MunicipalChoiceConsultation) => Promise<void>;
  onOpenManager: () => void;
  onOpenGroupMotorDecision?: () => void;
  /** Registro de la aprobación del Perfil por el Grupo Motor, cuando es lo que falta. */
  approvalSlot?: ReactNode;
  /** Prioridades de la decisión vigente que vinculan cada línea (por identificador de línea). */
  lineSources?: Record<string, string[]>;
  /** Decisión vigente del Grupo Motor en que se apoya la oferta. */
  decision?: { decidedAt: string; decidedBy: string };
  /** Propuesta de partida: lo que la tabla de correspondencias validada relaciona con el Perfil vigente (§15 bis). */
  proposal?: ProposedMarks;
  /** Quién validó la tabla que sostiene la propuesta y cuándo. */
  proposalBasis?: { validatedBy: string; validatedAt: string };
  /** Edición de la tabla de correspondencias. */
  correspondenceSlot?: ReactNode;
  /** La selección de la propuesta de Zagra se comparte con Plan y Proceso. */
  controlledSelection?: ReadonlySet<string>;
  onControlledSelectionChange?: (selection: Set<string>) => void;
}) {
  const defaultCurrent = currentMunicipalChoice(consultations, municipalityId, offer);
  const completeCatalog = offer?.catalogScope === "catalogo-completo";
  // Una consulta nueva no parte con todo marcado (decisión del responsable, 09/12/2026): parte
  // de la propuesta de la tabla de correspondencias validada, o sin marcas si no la hay (§15 bis).
  const [localMarked, setLocalMarked] = useState<Set<string>>(() =>
    defaultCurrent ? municipalChoiceCodes(defaultCurrent.lines) : new Set(proposal?.marked ?? []));
  const marked = completeCatalog && offer ? municipalChoiceCodes(offer.lines) : controlledSelection ?? localMarked;
  const setMarked = onControlledSelectionChange ?? setLocalMarked;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const selection = offer ? municipalChoiceSelection(offer, marked) : undefined;
  const current = offer?.proposalVersion ? currentMunicipalChoice(consultations, municipalityId, selection) : defaultCurrent;
  const approvalMissing = offer?.basis === "catalogo" && !offer.profileApproval;
  const sameAsCurrent = Boolean(current && selection && !municipalChoicePresentationIsStale(current, profile) &&
    JSON.stringify(current.lines) === JSON.stringify(selection.lines));
  const cannotGenerate = blockedReason ?? (!onSave
    ? "Para generar el diccionario hace falta recuperar el expediente compartido con permiso de edición."
    : !selection?.lines.length ? "Marca al menos una línea u objetivo." : municipalChoiceBlockedReason(selection));
  // Borrador del diccionario (19/12/2026): si solo falta la aprobación del Perfil por el Grupo Motor,
  // se puede preparar y probar el proyecto REDCap antes de la sesión. No se guarda ni se publica.
  const onlyApprovalMissing = Boolean(cannotGenerate && selection?.lines.length && onSave && cannotGenerate === municipalChoiceBlockedReason(selection) &&
    municipalChoiceBlockedReason({ ...selection, profileApproval: selection.profileApproval ?? ({} as NonNullable<typeof selection.profileApproval>) }) === undefined);
  function downloadDraft() {
    if (!selection) return;
    const draft = { id: `borrador_${municipalityId}`, kind: "municipio-elige", municipalityId, createdAt: new Date().toISOString(), ...selection,
      presentation: { municipalityName, ...(profile ? { profile } : {}) } } as MunicipalChoiceConsultation;
    const safe = municipalityName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-");
    downloadDictionary(draft, `${safe}-elige_BORRADOR_DataDictionary.csv`);
    setMessage("Borrador descargado: sirve para crear y probar el proyecto en REDCap. No se guarda en el expediente ni se publica; el diccionario definitivo se genera cuando el Grupo Motor apruebe el Perfil.");
  }
  async function generate() {
    if (!offer || !selection || !onSave) return;
    setBusy(true);
    setMessage("");
    try {
      const consultation = createMunicipalChoiceConsultation(municipalityId, selection, undefined, { municipalityName, ...(profile ? { profile } : {}) });
      await onSave(consultation);
      downloadDictionary(consultation);
      setMessage("Diccionario generado y descargado. La consulta queda guardada en el expediente.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo generar el diccionario.");
    } finally {
      setBusy(false);
    }
  }
  // El botón de generar se ve siempre (decisión del responsable, 10/12/2026), arriba y junto a la selección.
  const generateControls = (where: "top" | "bottom") => offer && <div className={`mce-generate mce-generate--${where}`}>
    <p>{selection?.lines.length ? <>{completeCatalog ? "Se ofrecerán todas las opciones: " : "Se preguntará por "}<strong>{selectionCounts(selection.lines)}</strong>.</> : "No hay nada marcado."}</p>
    {current && <p>Diccionario generado el {day(current.createdAt)}{sameAsCurrent ? completeCatalog ? " con todo el catálogo vigente" : " con esta misma selección" : ""}.{" "}
      <button className="accion accion--consulta" type="button" onClick={() => downloadDictionary(current)}>Descargar de nuevo</button></p>}
    <button type="button" className="tp-panel__open-btn accion accion--edicion" disabled={busy || Boolean(cannotGenerate)} onClick={() => void generate()}>
      {current && !sameAsCurrent ? completeCatalog ? "Generar un diccionario nuevo del catálogo completo" : "Generar un diccionario nuevo con esta selección" : "Generar el diccionario REDCap"}
    </button>
    {cannotGenerate && <p className="mce-note">{cannotGenerate}</p>}
    {onlyApprovalMissing && <p><button className="accion accion--consulta" type="button" onClick={downloadDraft}>Descargar borrador del diccionario REDCap (para preparar el proyecto; no publicable)</button></p>}
    {where === "bottom" && message && <p role="status">{message}</p>}
  </div>;
  return <article className="hp mce" aria-labelledby="mce-title">
    <CompasCover
      title={`${municipalityName} elige`}
      titleId="mce-title"
      level={3}
      context="04 · Planificar · consulta ciudadana"
      subtitle="Resultados del Perfil de Salud Local y consulta sobre las líneas y objetivos del Plan de Acción"
      side={<p className="hp-cover__mission">Presenta el Perfil vigente con su texto literal y la consulta que se recoge en REDCap. El resultado informa al Grupo Motor; no modifica el Plan.</p>}
    />
    {generateControls("top")}
    <ProfileInfographic profile={profile} />
    <section className="mce-block" aria-labelledby="mce-question">
      <h4 id="mce-question" className="mce-eyebrow">1 · Qué se pregunta</h4>
      {!offer
        ? <>
          <p role="status">{blockedReason ?? "No hay líneas que ofrecer."}</p>
          {onOpenGroupMotorDecision && <p><button type="button" onClick={onOpenGroupMotorDecision}>Revisar la decisión del Grupo Motor</button></p>}
        </>
        : <>
          <p className="mce-basis">{basisText(offer)}</p>
          {completeCatalog ? <p className="mce-origin">Se ofrecen todas las líneas y objetivos del catálogo de COMPÁS, incluidas las opciones no priorizadas y las parejas revisadas para Zagra. Las respuestas informan al Grupo Motor: no cambian su acuerdo ni aprueban el Plan.</p> : offer.proposalVersion ? <p className="mce-origin">Las dos líneas y sus objetivos proceden de la propuesta para el Grupo Motor del 17 de diciembre. La consulta no modifica acuerdos registrados ni aprueba el Plan.</p> : offer.basis === "grupo-motor"
            ? <div className="mce-origin">
              <p>Por qué se ofrece{offer.lines.length === 1 ? " esta línea" : "n estas líneas"}{decision ? ` (decisión registrada por ${decision.decidedBy}, sesión del ${day(decision.decidedAt)})` : ""}:</p>
              <ul>{offer.lines.map(line => <li key={line.moduleId}><strong>{line.title}</strong>
                {" · adoptada por el Grupo Motor"}{(lineSources[line.moduleId] ?? []).length > 0 && `; se apoya en: ${lineSources[line.moduleId].map(recommendationLabel).join("; ")}`}</li>)}</ul>
              {onOpenGroupMotorDecision && <p><button type="button" className="mce-deps__link" onClick={onOpenGroupMotorDecision}>Revisar la decisión del Grupo Motor</button></p>}
            </div>
            : <p className="mce-origin">Este expediente no tiene una decisión del Grupo Motor registrada; por eso se ofrecen todas las líneas del catálogo.
              {onOpenGroupMotorDecision && <> <button type="button" className="mce-deps__link" onClick={onOpenGroupMotorDecision}>Ir a la decisión del Grupo Motor</button></>}</p>}
          {approvalMissing && <div className="mce-approval">
            <p role="status">{profile && !profile.validated
              ? "Primero, el equipo técnico debe validar el Perfil vigente en «Perfil de Salud Local → Gestión y versiones». Después se puede registrar la aprobación del Grupo Motor."
              : "Para generar el diccionario falta registrar que el Grupo Motor aprobó el Perfil vigente."}</p>
            {approvalSlot ?? (onOpenGroupMotorDecision && <p><button className="accion accion--decision" type="button" onClick={onOpenGroupMotorDecision}>Registrar la aprobación del Perfil por el Grupo Motor</button></p>)}
          </div>}
          {offer.lines.length > 0 && <>
            <p>{completeCatalog ? "El cuestionario incluye todo el catálogo. Cada participante elige libremente las líneas y objetivos. Los indicadores acompañan a los específicos como referencia técnica; no se preguntan." : "Marca lo que quieres preguntar. Elegir un objetivo específico incluye su objetivo general y su línea. Los indicadores acompañan a cada objetivo específico; no se preguntan."}</p>
            {!completeCatalog && <p className="mce-note">{offer.proposalVersion ? "La preselección es la misma que en «Plan resultante» y «Proceso». Puedes modificarla aquí: los cambios se reflejan en ambas vistas. Marcar un objetivo general o línea marca todos sus específicos." : proposal && offer && municipalChoiceSelection(offer, proposal.marked).lines.length === 0 && proposal.marked.size > 0
              ? "La tabla de correspondencias solo relaciona las recomendaciones con líneas. Con líneas ya adoptadas por el Grupo Motor, la consulta pregunta por objetivos: la propuesta necesita que la tabla relacione objetivos específicos."
              : proposal && proposal.marked.size > 0 && proposalBasis
              ? `Propuesta de partida: lo que la tabla de correspondencias, validada por ${proposalBasis.validatedBy} el ${day(proposalBasis.validatedAt)}, relaciona con las recomendaciones del Perfil vigente. Cada marca propuesta indica de qué recomendación procede. Puedes cambiarla antes de generar el diccionario.`
              : "No hay propuesta de partida: falta una tabla de correspondencias validada para el Perfil vigente, o la tabla no relaciona sus recomendaciones con las líneas ofrecidas."}</p>}
            {correspondenceSlot && <details className="mce-presentation">
              <summary>Tabla de correspondencias entre recomendaciones del Perfil y líneas</summary>
              {correspondenceSlot}
            </details>}
            <MunicipalChoiceSelector lines={offer.lines} marked={marked} onChange={setMarked} disabled={busy} readOnly={completeCatalog} specificSelection={Boolean(offer.proposalVersion)} {...(proposal ? { proposal } : {})} />
          </>}
          {generateControls("bottom")}
        </>}
    </section>
    {selection && selection.lines.length > 0 && <section className="mce-block" aria-labelledby="mce-preview">
      <h4 id="mce-preview" className="mce-eyebrow">2 · Vista previa del cuestionario</h4>
      <details className="mce-presentation" open>
        <summary>Primera página: resumen del Perfil de Salud Local</summary>
        <p className="mce-note">El diccionario lo incluye al principio del cuestionario, con las cifras clave, la lectura de conjunto, las conclusiones y las recomendaciones del Perfil vigente. En REDCap los logos se cargan desde la web publicada de COMPÁS.</p>
        <ProfilePresentationFrame municipalityName={municipalityName} profile={profile} />
      </details>
      <MunicipalChoiceBallot key={[...municipalChoiceCodes(selection.lines)].join("|")} lines={selection.lines} askLines={municipalChoiceAsksLines(selection)} useLineTitles={completeCatalog} />
      <p className="mce-note">Así lo verá quien responda en REDCap, después de la presentación del Perfil. Aquí no se guarda ninguna respuesta.</p>
    </section>}
    <section className="mce-block" aria-labelledby="mce-collection">
      <h4 id="mce-collection" className="mce-eyebrow">3 · Recogida en REDCap</h4>
      <RedcapLookHelp />
      {!current
        ? <p>Cuando generes el diccionario, crea con él el instrumento en REDCap. Las respuestas se leen en el Gestor de Encuestas.</p>
        : <>
          <p>{current.url
            ? <>Enlace de la encuesta: <a href={current.url} target="_blank" rel="noreferrer">{current.url}</a></>
            : "Falta registrar el enlace público de la encuesta en el Gestor de Encuestas."}</p>
          {current.result
            ? <MunicipalChoiceResults consultation={current} result={current.result} />
            : <p>Todavía no se ha leído ninguna exportación de respuestas.</p>}
        </>}
      <p><button type="button" className="tp-panel__open-btn accion accion--consulta" onClick={onOpenManager}>Abrir en el Gestor de Encuestas</button></p>
    </section>
  </article>;
}

/** Ajustes de la encuesta en REDCap que no van en el diccionario y dan el aspecto final. */
export function RedcapLookHelp() {
  return <details className="mce-help">
    <summary>Cómo dejar la encuesta con buen aspecto en REDCap</summary>
    <p>El diccionario ya trae la presentación del Perfil, la introducción, una tarjeta por línea, las preguntas destacadas y el cierre. Lo demás se ajusta en el proyecto:</p>
    <ol>
      <li>En <strong>Online Designer</strong>, activa el instrumento como encuesta y desactiva la numeración automática de preguntas.</li>
      <li>En <strong>Survey Settings</strong>, elige un tema claro con el azul <code>#0074c8</code> como color principal y sube el logo del municipio o de la RELAS.</li>
      <li>En <strong>Question display format</strong>, elige <em>One section per page</em>: cada línea queda en su página.</li>
      <li>Activa la barra de progreso y escribe un texto de agradecimiento al terminar.</li>
    </ol>
    <p className="mce-note">Los nombres de estas opciones pueden variar con la versión de REDCap.</p>
  </details>;
}

/** Instrucciones para exportar de REDCap el CSV que lee COMPÁS. */
export function RedcapExportHelp({ consultationId }: { consultationId: string }) {
  return <details className="mce-help">
    <summary>Cómo exportar las respuestas de REDCap</summary>
    <ol>
      <li>En el proyecto de REDCap, abre <strong>Data Exports, Reports, and Stats</strong>.</li>
      <li>En <strong>All data (all records and fields)</strong>, pulsa <strong>Export Data</strong>.</li>
      <li>Elige <strong>CSV / Microsoft Excel (raw data)</strong>: datos brutos, no etiquetas.</li>
      <li>En las opciones de anonimización, no quites los campos de texto libre si quieres conservar las observaciones.</li>
      <li>Descarga el CSV y súbelo aquí tal como lo descarga REDCap.</li>
    </ol>
    <p>COMPÁS cuenta solo las respuestas completas (<code>{consultationId}_complete</code> = 2). Las que quedaron a medias figuran como «sin completar, no contados». Si llegan más respuestas, exporta de nuevo y sustituye el recuento.</p>
    <p><strong>Errores habituales</strong></p>
    <ul>
      <li>No abras ni guardes el CSV con Excel: con configuración en español lo guarda separado por punto y coma y COMPÁS lo rechaza.</li>
      <li>«Valores incompatibles»: se exportó con etiquetas. Vuelve a exportar en <em>raw data</em>.</li>
      <li>«No corresponde a esta consulta»: el proyecto de REDCap no se creó con el diccionario de esta consulta.</li>
      <li>«Duplicado»: el proyecto es longitudinal o tiene instrumentos repetibles. Debe tener un solo formulario, sin eventos.</li>
    </ul>
  </details>;
}

function ConsultationEntry({ consultation, current, profileChanged, busy, onSave }: {
  consultation: MunicipalChoiceConsultation;
  current: boolean;
  profileChanged: boolean;
  busy: boolean;
  onSave?: (consultation: MunicipalChoiceConsultation) => Promise<void>;
}) {
  const [preview, setPreview] = useState<MunicipalChoiceResult>();
  const [message, setMessage] = useState("");
  const [reading, setReading] = useState(false);
  async function save(next: MunicipalChoiceConsultation, done: string) {
    if (!onSave) return;
    try {
      await onSave(next);
      setMessage(done);
      return true;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo guardar.");
    }
  }
  return <div className="mce-entry">
    {!current && <p role="status">No corresponde a las líneas que se ofrecen ahora. Se conserva como registro.</p>}
    <p>{consultation.basis === "grupo-motor" ? "Líneas adoptadas por el Grupo Motor" : "Todas las líneas del catálogo"}: {consultation.lines.map(l => l.title).join(" · ")}</p>
    {current && profileChanged && <p role="status">El Perfil vigente no es el que presenta esta encuesta. Para presentar el vigente, prepara una consulta nueva.</p>}
    <details>
      <summary>Presentación del Perfil en la encuesta</summary>
      <p className="mce-note">El diccionario la incluye como campo descriptivo al principio del instrumento. En REDCap los logos se cargan desde la web publicada de COMPÁS.</p>
      <RedcapPresentationPreview consultation={consultation} />
    </details>
    <button className="accion accion--consulta" type="button" onClick={() => downloadDictionary(consultation)}>{current
      ? "Descargar diccionario REDCap"
      : `Descargar el diccionario de esta consulta anterior (${day(consultation.createdAt)})`}</button>
    {onSave && current && <form onSubmit={async event => {
      event.preventDefault();
      const value = String(new FormData(event.currentTarget).get("redcap-url") ?? "").trim();
      try {
        const url = new URL(value);
        if (url.protocol !== "https:" || url.username || url.password) throw new Error("Introduce el enlace público HTTPS de la encuesta.");
        await save({ ...consultation, url: url.href }, "Enlace guardado.");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "No se pudo guardar el enlace.");
      }
    }}>
      <label>Enlace público de la encuesta REDCap <input name="redcap-url" type="url" required defaultValue={consultation.url} disabled={busy} /></label>
      <button className="accion accion--edicion" type="submit" disabled={busy}>Guardar enlace</button>
    </form>}
    {onSave && <RedcapExportHelp consultationId={consultation.id} />}
    {onSave && <label className="pcm-consultation-rule">
      Leer la exportación CSV de REDCap (nombres y valores brutos)
      <input type="file" accept=".csv,text/csv" disabled={busy || reading} onChange={async event => {
        const input = event.currentTarget;
        const file = input.files?.[0];
        input.value = "";
        if (!file) return;
        setPreview(undefined);
        setMessage("");
        setReading(true);
        try {
          const content = await file.arrayBuffer();
          const result = readMunicipalChoice(consultation, new TextDecoder().decode(content), file.name);
          setPreview({ ...result, sourceSha256: await sha256Hex(content) });
        } catch (error) {
          setMessage(error instanceof Error ? error.message : "No se pudo leer el CSV.");
        } finally {
          setReading(false);
        }
      }} />
    </label>}
    {preview && <>
      <MunicipalChoiceResults consultation={consultation} result={preview} />
      <p>Revisa que ninguna observación contenga datos personales antes de guardar el recuento en el expediente.</p>
      <button type="button" disabled={busy} onClick={async () => {
        if (await save({ ...consultation, result: preview }, "Recuento guardado. Se muestra en el Plan de Acción.")) setPreview(undefined);
      }}>{consultation.result ? "Sustituir el recuento guardado" : "Guardar el recuento"}</button>
    </>}
    {!preview && consultation.result && <MunicipalChoiceResults consultation={consultation} result={consultation.result} />}
    {message && <p role="status">{message}</p>}
  </div>;
}

/** Proyecto de consulta «<Municipio> elige» en el Gestor de Encuestas. */
export function MunicipalChoicePanel({ municipalityId, municipalityName, profile, offer, blockedReason, consultations, onSave, onOpenPlan, onOpenPrioritization, onOpenProfile, decisionDate }: {
  municipalityId: string;
  municipalityName: string;
  profile?: MunicipalChoiceProfile;
  offer?: MunicipalChoiceOffer;
  blockedReason?: string;
  consultations: readonly MunicipalChoiceConsultation[];
  onSave?: (consultation: MunicipalChoiceConsultation) => Promise<void>;
  onOpenPlan: () => void;
  /** Lleva a «Priorización», donde se resuelve lo que bloquea la consulta. */
  onOpenPrioritization?: () => void;
  onOpenProfile?: () => void;
  /** Fecha de sesión de la decisión vigente del Grupo Motor. */
  decisionDate?: string;
}) {
  const [busy, setBusy] = useState(false);
  const latest = currentMunicipalChoice(consultations, municipalityId, offer);
  const previous = [...consultations].reverse().filter(c => c !== latest);
  const summaryOf = (c: MunicipalChoiceConsultation) => `${c.basis === "grupo-motor" ? "preselección del Grupo Motor" : "elección popular"} · ${c.lines.map(l => l.title).join(", ")} · ${c.result
    ? `${c.result.completed} respuestas leídas` : "sin respuestas leídas"}`;
  const profileChanged = (c: MunicipalChoiceConsultation) => municipalChoicePresentationIsStale(c, profile);
  const currentConsultation = latest && !profileChanged(latest) ? latest : undefined;
  async function save(consultation: MunicipalChoiceConsultation) {
    if (!onSave) return;
    setBusy(true);
    try { await onSave(consultation); } finally { setBusy(false); }
  }
  const link = (label: string, onClick?: () => void) => onClick && <button type="button" className="mce-deps__link" onClick={onClick}>{label}</button>;
  return <section className="workspace-panel" aria-label={`${municipalityName} elige`}>
    <p>Consulta ciudadana sobre las líneas, los objetivos generales y los específicos del Plan de Acción. Se recoge en REDCap y su recuento informa al Grupo Motor; no modifica el Plan.</p>
    <h4 className="mce-eyebrow">De qué depende en COMPÁS</h4>
    <ol className="mce-deps">
      <li><strong>Perfil de Salud Local vigente.</strong>{" "}
        {profile ? `${profile.title} · ${profile.validated ? "validado por el equipo técnico" : "pendiente de validación técnica"}.` : "No hay Perfil vigente."}{" "}
        {link("Ver el Perfil", onOpenProfile)}</li>
      <li><strong>Decisión del Grupo Motor.</strong>{" "}
        {offer?.catalogScope === "catalogo-completo" ? offer.profileApproval ? `Perfil aprobado en la sesión del ${day(offer.profileApproval.sessionDate)}. La consulta abierta es independiente de las líneas adoptadas.` : offer.priorityId ? "La consulta cita la priorización vigente del Grupo Motor y pregunta por todo el catálogo." : "Para la consulta abierta falta registrar la aprobación del Perfil. La priorización del Grupo Motor se conserva." : offer?.proposalVersion && !offer.priorityId ? "Propuesta técnica pendiente de confirmar la priorización registrada." : offer?.basis === "grupo-motor"
          ? `Priorización vigente${decisionDate ? ` (sesión del ${day(decisionDate)})` : ""}: ${offer.lines.length ? offer.lines.map(l => l.title).join(", ") : "sin líneas del catálogo"}.`
          : offer?.basis === "catalogo"
            ? offer.profileApproval
              ? `Sin priorización. El Grupo Motor aprobó el Perfil en su sesión del ${day(offer.profileApproval.sessionDate)}.`
              : "Sin priorización y sin aprobación del Perfil registrada."
            : "La priorización registrada ya no está vigente."}{" "}
        {link("Ver en Priorización", onOpenPrioritization)}</li>
      <li><strong>Plan de Acción.</strong>{" "}
        {offer ? offer.catalogScope === "catalogo-completo" ? `Catálogo completo: ${selectionCounts(offer.lines)}; la preselección del Plan no limita las preguntas.` : offer.proposalVersion ? `Propuesta de trabajo compartida: ${selectionCounts(offer.lines)}. Qué se pregunta se elige en «${municipalityName} elige».` : `Se ofrece${offer.lines.length === 1 ? " 1 línea" : `n ${offer.lines.length} líneas`}; qué se pregunta se elige en «${municipalityName} elige».` : "No hay oferta."}{" "}
        {link("Abrir en el Plan", onOpenPlan)}</li>
    </ol>
    {blockedReason || !offer
      ? <>
        <p role="status">{blockedReason ?? "No hay líneas que ofrecer."}</p>
        {onOpenPrioritization && <p><button className="accion accion--decision" type="button" onClick={onOpenPrioritization}>{offer?.basis === "catalogo" && !offer.profileApproval
          ? "Registrar la aprobación del Perfil por el Grupo Motor"
          : "Revisar la decisión del Grupo Motor"}</button></p>}
      </>
      : <>
        <p>{basisText(offer)}</p>
        <p><button type="button" className="tp-panel__open-btn accion accion--consulta" onClick={onOpenPlan}>{offer.catalogScope === "catalogo-completo" ? "Consultar catálogo completo y generar el diccionario" : "Elegir qué se pregunta y generar el diccionario"}</button></p>
      </>}
    <h4 className="mce-eyebrow">Consulta vigente</h4>
    {latest
      ? <>
        <p className="mce-ready">
          {currentConsultation ? "Diccionario vigente" : "Diccionario"} generado el {day(latest.createdAt)} · {summaryOf(latest)}.{" "}
          {currentConsultation && <button className="accion accion--consulta" type="button" onClick={() => downloadDictionary(currentConsultation)}>Descargar diccionario · {municipalityName} elige</button>}
        </p>
        <ConsultationEntry consultation={latest} current profileChanged={profileChanged(latest)} busy={busy} onSave={onSave && save} />
      </>
      : <p>No hay ninguna consulta preparada para {offer?.basis === "grupo-motor" ? "la priorización vigente del Grupo Motor" : "la oferta actual"}. Se genera en el Plan de Acción.</p>}
    {previous.length > 0 && <details className="mce-previous">
      <summary>Consultas anteriores, no vigentes ({previous.length})</summary>
      <p className="mce-note">Se prepararon con otra priorización, otra oferta u otro formato. Se conservan como registro: no sirven para la consulta actual.</p>
      {previous.map(consultation => <details key={consultation.id}>
        <summary>Anterior · {day(consultation.createdAt)} · {summaryOf(consultation)}</summary>
        <ConsultationEntry consultation={consultation} current={false} profileChanged={profileChanged(consultation)} busy={busy} onSave={onSave && save} />
      </details>)}
    </details>}
  </section>;
}
