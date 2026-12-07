import { useState } from "react";
import { CompasCover } from "./HomePortada";
import { sha256Hex } from "../../application/document-ingestion/sha256";
import { municipalChoiceInfographicHtml } from "../../application/action-plan/municipalChoiceInfographic";
import {
  createMunicipalChoiceConsultation, impliedMarks, municipalChoiceDictionary, municipalChoiceIsCurrent, municipalChoicePresentationIsStale,
  readMunicipalChoice, unmark, MUNICIPAL_CHOICE_QUESTIONS,
  type MunicipalChoiceConsultation, type MunicipalChoiceLine, type MunicipalChoiceOffer,
  type MunicipalChoiceProfile, type MunicipalChoiceResult,
} from "../../application/action-plan/municipalChoice";
import "./MunicipalChoice.css";

/**
 * «<Municipio> elige» (CONTRACT-ACTION-PLAN-CATALOG §15).
 * - MunicipalChoiceSpace: espacio informativo dentro del Plan de Acción.
 * - MunicipalChoicePanel: proyecto de consulta en el Gestor de Encuestas.
 */

const RECOMMENDATION_TYPES = ["Conocer", "Contrastar", "Abordar"] as const;

function downloadDictionary(consultation: MunicipalChoiceConsultation) {
  const url = URL.createObjectURL(new Blob([municipalChoiceDictionary(consultation)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${consultation.id}_DataDictionary.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

const day = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

function basisText(offer: MunicipalChoiceOffer) {
  const n = offer.lines.length;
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
  const untyped = profile.recommendations.filter(r => !RECOMMENDATION_TYPES.includes(r.type as typeof RECOMMENDATION_TYPES[number]));
  return <section className="mce-block" aria-labelledby="mce-profile">
    <h4 id="mce-profile" className="mce-eyebrow">Lo que dice el Perfil de Salud Local</h4>
    <p className="mce-source">{profile.title}{profile.period && ` · ${profile.period}`} · {profile.validated
      ? "revisión validada por el equipo técnico"
      : "revisión en elaboración, todavía sin validar"}</p>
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
      <div className="mce-recommendations">
        {RECOMMENDATION_TYPES.map(type => {
          const items = profile.recommendations.filter(r => r.type === type);
          return items.length > 0 && <div key={type} className="mce-recommendations__group">
            <h6>{type}</h6>
            <ul className="mce-list">{items.map(r => <li key={r.id}><span className="mce-list__id">{r.id}</span><span>{r.text}</span></li>)}</ul>
          </div>;
        })}
        {untyped.length > 0 && <div className="mce-recommendations__group">
          <h6>Sin tipo declarado</h6>
          <ul className="mce-list">{untyped.map(r => <li key={r.id}><span className="mce-list__id">{r.id}</span><span>{r.text}</span></li>)}</ul>
        </div>}
      </div>
    </div>}
    <p className="mce-note">Texto literal del Perfil vigente.{profile.validated && " Las propuestas que el equipo técnico descartó no se muestran."}</p>
  </section>;
}

/** Vista previa del cuestionario: aplica la implicación específico → general → línea. No guarda nada. */
export function MunicipalChoiceBallot({ lines }: { lines: readonly MunicipalChoiceLine[] }) {
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const implied = impliedMarks(lines, marked);
  const q = MUNICIPAL_CHOICE_QUESTIONS;
  const toggle = (code: string, checked: boolean) =>
    setMarked(current => checked ? new Set([...impliedMarks(lines, current), code]) : unmark(lines, impliedMarks(lines, current), code));
  const box = (code: string, label: string) => <label className="mce-ballot__choice">
    <input type="checkbox" checked={implied.has(code)} onChange={event => toggle(code, event.currentTarget.checked)} /> {label}
  </label>;
  const single = lines.length === 1;
  return <form className="mce-ballot" aria-label="Vista previa del cuestionario" onSubmit={event => event.preventDefault()}>
    {!single && <p className="mce-ballot__question">{q.lines} <span>{q.linesNote}</span></p>}
    {lines.map(line => <fieldset key={line.moduleId} className="mce-ballot__line">
      <legend>{single ? line.title : box(line.moduleId, line.title)}</legend>
      {line.strategicObjective && <p className="mce-ballot__strategic">{line.strategicObjective}</p>}
      {(single || implied.has(line.moduleId)) && <>
        <p className="mce-ballot__question">{q.generals(line.title)} <span>{q.generalsNote}</span></p>
        <ul>{line.generals.map(general => <li key={general.code}>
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
  const [height, setHeight] = useState(900);
  if (!consultation.presentation) return <p>Esta consulta se preparó sin la presentación del Perfil.</p>;
  const base = typeof window === "undefined" ? undefined : new URL(`${import.meta.env.BASE_URL}branding/`, window.location.href).href;
  const html = municipalChoiceInfographicHtml(consultation.presentation.municipalityName, consultation.presentation.profile, base);
  return <iframe className="mce-redcap-preview" title="Presentación del Perfil en REDCap" sandbox="allow-same-origin"
    srcDoc={`<!doctype html><meta charset="utf-8"><body style="margin:0;background:#fff">${html}</body>`}
    style={{ height }} onLoad={event => {
      const doc = event.currentTarget.contentDocument;
      if (doc) setHeight(doc.documentElement.scrollHeight + 8);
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

/** Espacio «<Municipio> elige» dentro del Plan de Acción. Informativo: no modifica el Plan. */
export function MunicipalChoiceSpace({ municipalityName, profile, offer, blockedReason, consultations, onOpenManager }: {
  municipalityName: string;
  profile?: MunicipalChoiceProfile;
  offer?: MunicipalChoiceOffer;
  /** Motivo por el que no se puede preparar la consulta (priorización desactualizada, sin líneas). */
  blockedReason?: string;
  consultations: readonly MunicipalChoiceConsultation[];
  onOpenManager: () => void;
}) {
  const latest = consultations.at(-1);
  const current = latest && offer && municipalChoiceIsCurrent(latest, latest.municipalityId, offer) ? latest : undefined;
  return <article className="hp mce" aria-labelledby="mce-title">
    <CompasCover
      title={`${municipalityName} elige`}
      titleId="mce-title"
      level={3}
      context="04 · Planificar · consulta ciudadana"
      subtitle="Resultados del Perfil de Salud Local y consulta sobre las líneas y objetivos del Plan de Acción"
      side={<p className="hp-cover__mission">Presenta el Perfil vigente con su texto literal y la consulta que se recoge en REDCap. El resultado informa al Grupo Motor; no modifica el Plan.</p>}
    />
    <ProfileInfographic profile={profile} />
    <section className="mce-block" aria-labelledby="mce-question">
      <h4 id="mce-question" className="mce-eyebrow">Qué se pregunta</h4>
      {blockedReason || !offer
        ? <p role="status">{blockedReason ?? "No hay líneas que ofrecer."}</p>
        : <>
          <p>{basisText(offer)} Quien elige un objetivo específico elige también su objetivo general y su línea.</p>
          <MunicipalChoiceBallot key={offer.lines.map(l => `${l.moduleId}@${l.moduleVersion}`).join("|")} lines={offer.lines} />
          <p className="mce-note">Vista previa del cuestionario. Aquí no se guarda ninguna respuesta: se recogen en REDCap.</p>
        </>}
    </section>
    <section className="mce-block" aria-labelledby="mce-collection">
      <h4 id="mce-collection" className="mce-eyebrow">Recogida en REDCap</h4>
      {!latest && <p>La consulta todavía no se ha preparado en el Gestor de Encuestas.</p>}
      {latest && !current && <p role="status">La última consulta preparada ({day(latest.createdAt)}) no corresponde a las líneas que se ofrecen ahora. Prepara una nueva en el Gestor de Encuestas.</p>}
      {current && <>
        <p>Consulta preparada el {day(current.createdAt)}.{current.url
          ? <> Enlace de la encuesta: <a href={current.url} target="_blank" rel="noreferrer">{current.url}</a></>
          : " Falta registrar el enlace público de la encuesta."}</p>
        {current.result
          ? <MunicipalChoiceResults consultation={current} result={current.result} />
          : <p>Todavía no se ha leído ninguna exportación de respuestas.</p>}
      </>}
      <p><button type="button" className="tp-panel__open-btn" onClick={onOpenManager}>Abrir en el Gestor de Encuestas</button></p>
    </section>
  </article>;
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
    <button type="button" onClick={() => downloadDictionary(consultation)}>Descargar diccionario REDCap</button>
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
      <button type="submit" disabled={busy}>Guardar enlace</button>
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
export function MunicipalChoicePanel({ municipalityId, municipalityName, profile, offer, blockedReason, consultations, onSave, onOpenPlan, onOpenPrioritization }: {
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
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [openId, setOpenId] = useState<string>();
  const isCurrent = (c: MunicipalChoiceConsultation) => Boolean(offer && municipalChoiceIsCurrent(c, municipalityId, offer));
  const profileChanged = (c: MunicipalChoiceConsultation) => municipalChoicePresentationIsStale(c, profile);
  const currentConsultation = [...consultations].reverse().find(c => isCurrent(c) && !profileChanged(c));
  const hasCurrent = Boolean(currentConsultation);
  async function save(consultation: MunicipalChoiceConsultation) {
    if (!onSave) return;
    setBusy(true);
    try { await onSave(consultation); } finally { setBusy(false); }
  }
  return <section className="workspace-panel" aria-label={`${municipalityName} elige`}>
    <p>Consulta ciudadana sobre las líneas, los objetivos generales y los específicos del Plan de Acción. Se recoge en REDCap y su recuento informa al Grupo Motor; no modifica el Plan.</p>
    {blockedReason || !offer
      ? <>
        <p role="status">{blockedReason ?? "No hay líneas que ofrecer."}</p>
        {onOpenPrioritization && <p><button type="button" onClick={onOpenPrioritization}>{offer?.basis === "catalogo" && !offer.profileApproval
          ? "Registrar la aprobación del Perfil por el Grupo Motor"
          : "Revisar la decisión del Grupo Motor"}</button></p>}
      </>
      : <>
        <p>{basisText(offer)}</p>
        {!onSave
          ? <p>La preparación de consultas requiere permiso de edición sobre el expediente.</p>
          : !hasCurrent && <button type="button" disabled={busy} onClick={async () => {
            try {
              const consultation = createMunicipalChoiceConsultation(municipalityId, offer, undefined, { municipalityName, ...(profile ? { profile } : {}) });
              await save(consultation);
              setOpenId(consultation.id);
              setMessage("Consulta guardada. Puedes descargar de nuevo su diccionario cuando lo necesites.");
              downloadDictionary(consultation);
            } catch (error) {
              setMessage(error instanceof Error ? error.message : "No se pudo guardar la consulta.");
            }
          }}>Preparar la consulta y descargar el diccionario REDCap</button>}
      </>}
    {currentConsultation && <p className="mce-ready">
      Consulta preparada el {day(currentConsultation.createdAt)}.{" "}
      <button type="button" onClick={() => downloadDictionary(currentConsultation)}>Descargar diccionario REDCap</button>
    </p>}
    {message && <p role="status">{message}</p>}
    {consultations.length > 0 && <h4 className="mce-eyebrow">Consultas preparadas</h4>}
    {[...consultations].reverse().map(consultation => {
      const current = isCurrent(consultation);
      return <details key={consultation.id} open={consultation.id === openId || (current && !openId) || undefined}>
        <summary>{day(consultation.createdAt)} · {consultation.lines.length === 1 ? "1 línea" : `${consultation.lines.length} líneas`} · {consultation.result
          ? `${consultation.result.completed} respuestas leídas` : "sin respuestas leídas"}{current ? "" : " · no vigente"}</summary>
        <ConsultationEntry consultation={consultation} current={current} profileChanged={profileChanged(consultation)} busy={busy} onSave={onSave && save} />
      </details>;
    })}
    <p><button type="button" className="tp-panel__open-btn" onClick={onOpenPlan}>Ver «{municipalityName} elige» en el Plan de Acción</button></p>
  </section>;
}
