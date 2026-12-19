import { useState } from "react";
import type { PlanDocument } from "../../domain/action-plan-catalog/PlanDocument";
import type { IndicatorWorksheet, MeasuredValue } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import type { AgendaActuation } from "../../domain/agenda/AgendaActuation";
import { DocumentModelViewer } from "./PSLCArtifactViewer";
import { CompactDashboard } from "./CompactDashboard";
import { downloadInitialLocalHealthPlan } from "../../application/health-plan/downloadInitialLocalHealthPlan";
import {
  EVALUATION_MOMENT_LABELS, INDICATOR_EVALUATION_STATUS_LABELS,
  type EvaluationMoment, type EvaluationProposal, type EvaluationQuestionAnswer, type EvaluationRound, type IndicatorAssessment, type IndicatorEvaluationStatus, type ObjectiveReading,
} from "../../domain/evaluation";
import {
  NOT_EVALUABLE_REASON_LABELS, allowedStatuses, buildEvaluationReport, chooseProposal, compareIndicator, compareSamples, createEvaluationRound, editRound,
  nextProfileEvidence, nextProfileEvidenceCsv, planEvaluationIndicators,
  planForRound, reviseRound, roundProblems, validateRound, type SeriesComparison,
} from "../../application/evaluation";

const num = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
const signed = (n: number) => `${n > 0 ? "+" : ""}${num(n)}`;
const esDate = (iso: string) => iso ? iso.slice(0, 10).split("-").reverse().join("/") : "";
const valueText = (v?: MeasuredValue) => v ? [num(v.value), v.period && `(${v.period})`, v.n !== undefined && `n = ${v.n}`,
  v.interval && `IC ${num(v.interval.low)}–${num(v.interval.high)}`].filter(Boolean).join(" ") : "—";

interface Props {
  municipalityId: string;
  municipalityName: string;
  validatedPlans: readonly PlanDocument[];
  worksheets?: readonly IndicatorWorksheet[];
  rounds?: readonly EvaluationRound[];
  agendaActuations?: readonly AgendaActuation[];
  allowNewRound?: boolean;
  onRoundsChange: (rounds: EvaluationRound[]) => void;
}

function SeriesTable({ comparisons, unit }: { comparisons: readonly SeriesComparison[]; unit: string }) {
  return <table className="evaluation-series">
    <thead><tr><th>Serie</th><th>Línea base</th><th>Valor del periodo</th><th>Cambio{unit ? ` (${unit})` : ""}</th><th>Meta</th><th>Respecto a la meta</th></tr></thead>
    <tbody>{comparisons.map(c => <tr key={c.series}>
      <td>{c.series}</td>
      <td>{valueText(c.baseline)}</td>
      <td>{c.period ? <>{valueText(c.period)}<br /><small>cerrada el {esDate(c.period.closedAt)}</small></> : "—"}</td>
      <td>{c.change !== undefined ? signed(c.change) : "—"}</td>
      <td>{valueText(c.target)}</td>
      <td>{c.distanceToTarget === undefined ? "—" : c.targetReachedByValue ? "La alcanza por valor" : `Faltan ${num(Math.abs(c.distanceToTarget))}`}</td>
    </tr>)}</tbody>
  </table>;
}

/**
 * Vista Evaluación (CONTRACT-EVALUATION). COMPÁS compara y restringe; el
 * equipo técnico declara la comparabilidad, elige el estado y escribe la lectura
 * de cada objetivo. No evalúa actuaciones ni atribuye el cambio.
 */
export function EvaluationPanel({ municipalityId, municipalityName, validatedPlans, worksheets = [], rounds = [], agendaActuations = [], allowNewRound = true, onRoundsChange }: Props) {
  const own = rounds.filter(r => r.municipalityId === municipalityId);
  const [activeId, setActiveId] = useState<string | undefined>(own.at(-1)?.id);
  const [form, setForm] = useState({ moment: "intermediate" as EvaluationMoment, label: "", cutoffDate: "", responsible: "" });
  const [person, setPerson] = useState("");
  const [proposal, setProposal] = useState<{ kind: EvaluationProposal["kind"]; text: string }>({ kind: "conclusion", text: "" });
  const [showReport, setShowReport] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [message, setMessage] = useState("");
  const active = own.find(r => r.id === activeId);
  const plan = active ? planForRound(active, validatedPlans) : validatedPlans.at(-1);
  const indicators = plan ? planEvaluationIndicators(plan, worksheets) : [];
  const comparisons = new Map(active ? indicators.map(i => [i.link.indicatorWorksheetKey,
    compareIndicator(i.worksheet, active.cutoffDate, i.direction)]) : []);

  const save = (round: EvaluationRound) => onRoundsChange([...rounds.filter(r => r.id !== round.id), round]);
  const edit = (change: (draft: EvaluationRound) => EvaluationRound) => {
    if (!active) return;
    const result = editRound(active, change, new Date().toISOString());
    if (result.ok) save(result.round); else setMessage(result.message);
  };
  const setAssessment = (key: string, patch: Partial<IndicatorAssessment>) =>
    edit(d => ({ ...d, assessments: d.assessments.map(a => a.worksheetKey === key ? { ...a, ...patch } : a) }));
  const setAnswer = (question: string, patch: Partial<EvaluationQuestionAnswer>) => edit(d => {
    const prev = d.questionAnswers?.find(a => a.question === question) ?? { question, objectiveCodes: [], answer: "" };
    return { ...d, questionAnswers: [...(d.questionAnswers ?? []).filter(a => a.question !== question), { ...prev, ...patch }] };
  });
  const decide = (id: string, decision: "chosen" | "discarded") => {
    if (!active) return;
    const result = chooseProposal(active, id, decision, person, new Date().toISOString());
    if (result.ok) { save(result.round); setMessage(""); } else setMessage(result.message);
  };
  const setReading = (objectiveCode: string, patch: Partial<ObjectiveReading>) => edit(d => {
    const prev = d.objectiveReadings.find(r => r.objectiveCode === objectiveCode) ?? { objectiveCode, dataShows: "", interpretation: "", cannotSay: "" };
    return { ...d, objectiveReadings: [...d.objectiveReadings.filter(r => r.objectiveCode !== objectiveCode), { ...prev, ...patch }] };
  });

  if (validatedPlans.length === 0 && own.length === 0) {
    return <section className="workspace-panel evaluation-panel">
      <p className="eyebrow">Evaluación del Plan · {municipalityName}</p>
      <h2>Evaluación del Plan Local de Salud</h2>
      <p className="panel-note">Para evaluar hace falta una versión validada del Plan de Acción. Se valida en «Plan de Acción», «Plan resultante».</p>
    </section>;
  }

  const locked = active?.status === "validated";
  const questions = plan?.evaluationFramework?.evaluationQuestions ?? [];
  const planIndicators = indicators.map(i => ({ worksheetKey: i.link.indicatorWorksheetKey, code: i.link.indicatorDisplayCode ?? i.link.indicatorCode }));
  const problems = active ? roundProblems(active, comparisons, questions, planIndicators) : [];
  const report = active && plan ? buildEvaluationReport({ round: active, plan, municipalityName, worksheets, agendaActuations }) : undefined;
  const objectives = [...new Map(indicators.map(i => [i.link.objectiveCode, i.link.objectiveTitle])).entries()];

  return <section className="workspace-panel evaluation-panel">
    <p className="eyebrow">Evaluación del Plan · {municipalityName}</p>
    <h2>Evaluación del Plan Local de Salud</h2>
    <p className="panel-note">La evaluación pregunta si ha cambiado lo que el Plan de Acción se propuso cambiar, a través de sus indicadores.
      COMPÁS calcula la diferencia con la línea base; el estado de cada indicador y la lectura de cada objetivo son del equipo técnico.
      No se evalúan actuaciones ni se reparte el cambio entre ellas.</p>

    {plan && <CompactDashboard plan={plan} worksheets={worksheets} rounds={rounds} municipalityName={municipalityName} />}
    {own.length > 0 && <label className="evaluation-panel__select">Evaluación
      <select value={activeId ?? ""} onChange={e => { setActiveId(e.target.value); setMessage(""); }}>
        {own.map(r => <option key={r.id} value={r.id}>{r.label} · corte {esDate(r.cutoffDate)} · {r.status === "validated" ? "validada" : "borrador"}</option>)}
      </select>
    </label>}

    {allowNewRound && validatedPlans.length > 0 && <details className="evaluation-panel__new" open={own.length === 0}>
      <summary>Nueva evaluación</summary>
      <div className="evaluation-panel__form">
        <label>Momento<select value={form.moment} onChange={e => setForm({ ...form, moment: e.target.value as EvaluationMoment })}>
          {Object.entries(EVALUATION_MOMENT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select></label>
        <label>Rótulo<input value={form.label} placeholder="Evaluación intermedia 2028" onChange={e => setForm({ ...form, label: e.target.value })} /></label>
        <label>Fecha de corte<input type="date" value={form.cutoffDate} onChange={e => setForm({ ...form, cutoffDate: e.target.value })} /></label>
        <label>Responsable de la evaluación<input value={form.responsible} onChange={e => setForm({ ...form, responsible: e.target.value })} /></label>
        <button type="button" disabled={!form.label.trim() || !form.cutoffDate || !form.responsible.trim()} onClick={() => {
          const latest = validatedPlans.at(-1)!;
          const round = createEvaluationRound({ id: crypto.randomUUID(), municipalityId, ...form, plan: latest, now: new Date().toISOString() });
          save(round); setActiveId(round.id); setForm({ ...form, label: "", cutoffDate: "" }); setMessage("");
        }}>Crear evaluación</button>
      </div>
      <p className="panel-note">Evalúa la última versión validada del Plan de Acción, del {esDate(validatedPlans.at(-1)!.generatedAt)}.
        Solo entran las consolidaciones revisadas y cerradas hasta la fecha de corte.</p>
    </details>}

    {active && <>
      <h3>{active.label}</h3>
      <p className="panel-note">{EVALUATION_MOMENT_LABELS[active.moment]} · Fecha de corte {esDate(active.cutoffDate)} · Responsable: {active.responsible}
        {" · "}Plan de Acción validado, versión del {esDate(active.planGeneratedAt)}
        {active.status === "validated" ? ` · Validada por ${active.validatedBy} el ${esDate(active.validatedAt ?? "")}` : " · Borrador"}</p>
      {!plan && <p role="alert" className="phase-blocked-notice">
        No se puede identificar la versión del Plan que evaluaba esta ronda. Recupera la versión original para consultar el informe, revisar la evaluación o validar.</p>}
      {plan && <>
      {locked && <p className="panel-note">La evaluación está validada y no se modifica. Un cambio exige una revisión nueva.
        <button type="button" onClick={() => { const r = reviseRound(active, crypto.randomUUID(), new Date().toISOString()); save(r); setActiveId(r.id); }}>Crear una revisión</button></p>}

      {objectives.map(([objectiveCode, objectiveTitle]) => {
        const reading = active.objectiveReadings.find(r => r.objectiveCode === objectiveCode);
        return <article key={objectiveCode} className="evaluation-objective">
          <h4>{objectiveCode} · {objectiveTitle}</h4>
          {indicators.filter(i => i.link.objectiveCode === objectiveCode).map(i => {
            const key = i.link.indicatorWorksheetKey;
            const assessment = active.assessments.find(a => a.worksheetKey === key);
            if (!assessment) return <p key={key} role="alert" className="phase-blocked-notice">{i.link.indicatorDisplayCode ?? i.link.indicatorCode} forma parte del Plan de Acción y no está en esta evaluación.
              {locked ? " Crea una revisión para incluirlo." : <> <button type="button" onClick={() => edit(d => ({ ...d, assessments: [...d.assessments, {
                worksheetKey: key, indicatorCode: i.link.indicatorDisplayCode ?? i.link.indicatorCode, objectiveCode: i.link.objectiveCode, level: "result" }] }))}>Añadirlo a la evaluación</button></>}</p>;
            const series = comparisons.get(key) ?? [];
            const allowed = allowedStatuses(active, assessment, series);
            const reasons = [...new Set(series.flatMap(c => c.notEvaluable))];
            return <div key={key} className="evaluation-indicator">
              <p><strong>{assessment.indicatorCode}</strong> · {i.link.indicatorTitle}</p>
              {!i.worksheet && <p className="panel-note">El indicador no tiene ficha: no hay valores que comparar.</p>}
              <SeriesTable comparisons={series} unit={i.unit} />
              {reasons.length > 0 && <ul className="panel-note">{reasons.map(r => <li key={r}>{NOT_EVALUABLE_REASON_LABELS[r]}{series.length > 1 ? " (en alguna serie)" : ""}.</li>)}</ul>}
              {series.some(c => c.hasUnclosedData) && <p className="panel-note">Hay consolidaciones pendientes o provisionales: ese dato no está cerrado y no se evalúa.</p>}
              {series.map(c => ({ c, sam: compareSamples(municipalityId, c.baseline, c.period) })).filter(x => x.sam).map(({ c, sam }) => <details key={c.series} className="evaluation-sam">
                <summary>Composición de las dos muestras · {c.series} (SAM)</summary>
                <p><strong>Línea base.</strong> {sam!.baselineText}</p>
                <p><strong>Periodo.</strong> {sam!.periodText}</p>
                {!sam!.sameAgeRange && <p className="panel-note">Las dos encuestas no declaran las mismas edades.</p>}
                <p>Mayores diferencias de composición entre las dos muestras (% de respuestas):</p>
                <ul>{sam!.differences.slice(0, 5).map(d => <li key={`${d.ageBand}-${d.sex}`}>
                  {d.sex === "male" ? "Hombres" : "Mujeres"} de {d.ageBand}: {num(d.baselinePct)} % en la línea base y {num(d.periodPct)} % en el periodo ({signed(d.diffPp)} puntos)</li>)}</ul>
                <p className="panel-note">SAM describe y no califica. Si estas diferencias impiden comparar, decláralo arriba con su motivo.</p>
              </details>)}
              {allowed.length === 0 ? <p className="panel-note">Indicador de impacto: en una evaluación intermedia figura con su último dato, sin estado.</p> : <div className="evaluation-indicator__decision">
                <label>¿La medición es comparable con la línea base?
                  <select disabled={locked} value={assessment.comparable === undefined ? "" : assessment.comparable ? "yes" : "no"}
                    onChange={e => setAssessment(key, { comparable: e.target.value === "" ? undefined : e.target.value === "yes" })}>
                    <option value="">Sin declarar</option>
                    <option value="yes">Sí: coinciden definición, instrumento, población y método</option>
                    <option value="no">No</option>
                  </select></label>
                {assessment.comparable === false && <label>Por qué no es comparable
                  <textarea disabled={locked} rows={2} value={assessment.notComparableReason ?? ""} onChange={e => setAssessment(key, { notComparableReason: e.target.value })} /></label>}
                <label>Estado
                  <select disabled={locked} value={assessment.status ?? ""} onChange={e => setAssessment(key, {
                    status: (e.target.value || undefined) as IndicatorEvaluationStatus | undefined, statusAt: new Date().toISOString() })}>
                    <option value="">Sin elegir</option>
                    {allowed.map(s => <option key={s} value={s}>{INDICATOR_EVALUATION_STATUS_LABELS[s]}</option>)}
                  </select></label>
                <label>Nota
                  <textarea disabled={locked} rows={2} value={assessment.note ?? ""} onChange={e => setAssessment(key, { note: e.target.value })} /></label>
              </div>}
            </div>;
          })}
          <div className="evaluation-objective__reading">
            <label>Lo que muestran los datos
              <textarea disabled={locked} rows={3} value={reading?.dataShows ?? ""} onChange={e => setReading(objectiveCode, { dataShows: e.target.value })} /></label>
            <label>Lo que se interpreta, sin atribuir el cambio a actuaciones
              <textarea disabled={locked} rows={3} value={reading?.interpretation ?? ""} onChange={e => setReading(objectiveCode, { interpretation: e.target.value })} /></label>
            <label>Lo que no se puede decir
              <textarea disabled={locked} rows={3} value={reading?.cannotSay ?? ""} onChange={e => setReading(objectiveCode, { cannotSay: e.target.value })} /></label>
          </div>
        </article>;
      })}

      <section className="evaluation-panel__questions">
        <h4>Preguntas de evaluación</h4>
        {questions.length === 0
          ? <p className="panel-note">Esta versión del Plan de Acción se validó sin marco de evaluación, antes de que fuera exigible (29/11/2026), y no tiene preguntas. Para tenerlas, completa el marco de cada línea en «Marco de evaluación de la línea» y valida una versión nueva; las evaluaciones nuevas leerán esa.</p>
          : questions.map(q => {
            const a = active.questionAnswers?.find(x => x.question === q);
            return <fieldset key={q}>
              <legend>{q}</legend>
              <div className="evaluation-panel__objectives">{objectives.map(([code]) => <label key={code} className="evaluation-panel__check">
                <input type="checkbox" disabled={locked} checked={a?.objectiveCodes.includes(code) ?? false} onChange={e => setAnswer(q, {
                  objectiveCodes: e.target.checked ? [...(a?.objectiveCodes ?? []), code] : (a?.objectiveCodes ?? []).filter(c => c !== code) })} />{code}</label>)}</div>
              <label>Respuesta (si no hay datos suficientes, se dice)
                <textarea disabled={locked} rows={3} value={a?.answer ?? ""} onChange={e => setAnswer(q, { answer: e.target.value })} /></label>
            </fieldset>;
          })}
      </section>

      <section className="evaluation-panel__proposals">
        <h4>Conclusiones y recomendaciones para el ciclo siguiente</h4>
        <p className="panel-note">El equipo técnico las redacta y después elige o descarta cada una. Solo las elegidas entran en el informe;
          las descartadas se conservan aquí. Las decisiones son del Grupo Motor.</p>
        <label>Persona del equipo técnico que elige o valida<input value={person} onChange={e => setPerson(e.target.value)} /></label>
        {(active.proposals ?? []).length > 0 && <ul className="evaluation-panel__menu">{(active.proposals ?? []).map(p => <li key={p.id}>
          <strong>{p.kind === "conclusion" ? "Conclusión" : "Recomendación"}.</strong> {p.text}
          {p.choice
            ? <span className="panel-note"> · {p.choice.decision === "chosen" ? "Elegida" : "Descartada"} por {p.choice.by} el {esDate(p.choice.at)}</span>
            : !locked && <> <button type="button" onClick={() => decide(p.id, "chosen")}>Elegir</button>
              <button className="accion accion--borrado" type="button" onClick={() => decide(p.id, "discarded")}>Descartar</button>
              <button className="accion accion--borrado" type="button" onClick={() => edit(d => ({ ...d, proposals: (d.proposals ?? []).filter(x => x.id !== p.id) }))}>Quitar</button></>}
        </li>)}</ul>}
        {!locked && <div className="evaluation-panel__form">
          <label>Tipo<select value={proposal.kind} onChange={e => setProposal({ ...proposal, kind: e.target.value as EvaluationProposal["kind"] })}>
            <option value="conclusion">Conclusión</option><option value="recommendation">Recomendación</option></select></label>
          <label>Texto<textarea rows={2} value={proposal.text} onChange={e => setProposal({ ...proposal, text: e.target.value })} /></label>
          <button type="button" disabled={!proposal.text.trim()} onClick={() => {
            edit(d => ({ ...d, proposals: [...(d.proposals ?? []), { id: crypto.randomUUID(), kind: proposal.kind, text: proposal.text.trim() }] }));
            setProposal({ ...proposal, text: "" });
          }}>Añadir al menú</button>
        </div>}
      </section>

      {report && <section className="evaluation-panel__report">
        <h4>Informe de Evaluación</h4>
        <p className="panel-note">Pantalla, Word y PDF son el mismo documento. {active.status === "validated" ? "" : "Mientras no se valide, se rotula como borrador."}</p>
        <button type="button" onClick={() => setShowReport(v => !v)}>{showReport ? "Ocultar el informe" : "Ver el informe"}</button>
        {(["docx", "pdf"] as const).map(format => <button className="accion accion--consulta" key={format} type="button" disabled={downloading} onClick={() => {
          setDownloading(true);
          void downloadInitialLocalHealthPlan(report, format).catch(() => setMessage("No se pudo descargar el informe; vuelve a intentarlo.")).finally(() => setDownloading(false));
        }}>Descargar {format === "docx" ? "Word" : "PDF"}</button>)}
        {showReport && <DocumentModelViewer model={report} label="Informe de Evaluación" />}
      </section>}

      {(() => {
        const evidence = nextProfileEvidence(own, validatedPlans, worksheets);
        return <section className="evaluation-panel__next">
          <h4>Evidencia para el Perfil siguiente</h4>
          {evidence.length === 0
            ? <p className="panel-note">Cuando se valide una evaluación final, sus resultados quedarán aquí, con su procedencia, para quien redacte el Perfil del ciclo siguiente. La evaluación no escribe en el Perfil.</p>
            : <>
              <p className="panel-note">Resultados de la última evaluación final validada ({evidence[0].roundLabel}), para quien redacte el Perfil del ciclo siguiente. El Perfil los lee como antecedente; la evaluación no escribe en él.</p>
              <table className="evaluation-series"><thead><tr><th>Indicador</th><th>Serie</th><th>Línea base</th><th>Valor final</th><th>Cambio</th><th>Estado</th></tr></thead>
                <tbody>{evidence.map(e => <tr key={`${e.indicatorCode}-${e.series}`}><td>{e.indicatorCode}</td><td>{e.series}</td>
                  <td>{num(e.baselineValue)} ({e.baselinePeriod})</td><td>{num(e.periodValue)} ({e.period})</td><td>{signed(e.change)}</td><td>{e.status}</td></tr>)}</tbody></table>
              <button className="accion accion--consulta" type="button" onClick={() => {
                const url = URL.createObjectURL(new Blob(["\ufeff" + nextProfileEvidenceCsv(evidence)], { type: "text/csv;charset=utf-8" }));
                const link = document.createElement("a"); link.href = url; link.download = `evidencia-evaluacion-${municipalityId}.csv`;
                document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
              }}>Descargar la evidencia (CSV)</button>
            </>}
        </section>;
      })()}

      {!locked && <div className="evaluation-panel__validate">
        <h4>Validación</h4>
        {problems.length > 0
          ? <><p>Antes de validar falta:</p><ul>{problems.map((p, k) => <li key={k}>{p.message}</li>)}</ul></>
          : <p>No falta nada. La validación la hace una persona y queda registrada con su nombre y la fecha.</p>}
        {!person.trim() && <p className="panel-note">Escribe arriba quién valida.</p>}
        <button className="accion accion--decision" type="button" disabled={problems.length > 0 || !person.trim()} onClick={() => {
          const result = validateRound(active, comparisons, person, new Date().toISOString(), questions, planIndicators);
          if (result.ok) { save(result.round); setMessage(""); } else setMessage(result.message);
        }}>Validar la evaluación</button>
      </div>}
      {message && <p role="alert">{message}</p>}
      </>}
    </>}
  </section>;
}
