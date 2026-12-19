import { useState } from "react";
import { ZAGRA_APPROVED_MODULES, validateZagraApprovedPlan, withZagraStrategicObjective, zagraApprovedRows, zagraWorksheetContext } from "../../domain/action-plan-catalog/ZagraApprovedPlan";
import { evaluationChoiceOptions, preselectedChoice, frameworkFromChoices, EVALUATION_RESPONSIBLES, PRESELECTED_RESPONSIBLE } from "../../domain/action-plan-catalog/evaluationChoices";
import type { EvaluationObjectiveChoice, PLSEvaluationFramework, UnaddressedNeed } from "../../domain/health-plan/LocalHealthPlanDocument";
import type { PlanDocument } from "../../domain/action-plan-catalog/PlanDocument";
import { worksheetKey, type IndicatorWorksheet } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import type { AgendaActuation } from "../../domain/agenda/AgendaActuation";
import { IndicatorWorksheetEditor } from "./IndicatorWorksheetEditor";

const optionsByModule = ZAGRA_APPROVED_MODULES.map(module => ({module, options: module.generalObjectives.flatMap(g => g.specificObjectives.map(s => evaluationChoiceOptions(module,s)))}));

export function ZagraPlanRegistration({decisionId, authorName, blockedReason, registered, worksheets, agendaActuations, unaddressedNeeds, onValidate, onWorksheetChange, onGoToAgenda}: {
  decisionId?: string; authorName: string; blockedReason?: string; registered?: PlanDocument;
  worksheets: IndicatorWorksheet[]; agendaActuations: AgendaActuation[]; unaddressedNeeds?: UnaddressedNeed[];
  onValidate?: (doc: PlanDocument) => Promise<boolean>;
  onWorksheetChange?: (sheet: IndicatorWorksheet) => void; onGoToAgenda: () => void;
}) {
  const [choices,setChoices] = useState<Record<string,EvaluationObjectiveChoice>>(() => Object.fromEntries(optionsByModule.flatMap(({options}) => options.map(o=>[o.code,preselectedChoice(o)]))));
  const [responsibles,setResponsibles] = useState<Record<string,string>>(() => Object.fromEntries(optionsByModule.map(({module})=>[module.id,PRESELECTED_RESPONSIBLE])));
  const [reviewed,setReviewed] = useState(false);
  const [name,setName] = useState(authorName);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  function updateChoice(code:string,key:keyof EvaluationObjectiveChoice,value:string) { setChoices(old=>({...old,[code]:{...old[code],[key]:value}}));setReviewed(false); }
  async function save() {
    if (!decisionId || blockedReason || !onValidate || !reviewed || busy || registered) return;
    setBusy(true);setMessage("");
    try {
      const frameworks: Record<string,PLSEvaluationFramework|undefined> = Object.fromEntries(optionsByModule.map(({module,options})=>[module.id,frameworkFromChoices(options,Object.fromEntries(options.map(o=>[o.code,choices[o.code]])),responsibles[module.id])]));
      const doc = validateZagraApprovedPlan(decisionId,name,new Date().toISOString(),frameworks,{worksheets,agendaActuations,unaddressedNeeds});
      if (!(await onValidate(doc))) throw new Error("No se pudo confirmar la escritura en Firebase.");
      setMessage("Plan validado y guardado en el expediente compartido.");
    } catch (e) {setMessage(e instanceof Error?e.message:String(e));} finally {setBusy(false);}
  }
  async function download(format: "docx"|"pdf") {
    if (!registered) return;
    try { setBusy(true);const {downloadPlanDocument}=await import("../../application/action-plan/exportPlanDocument"); await downloadPlanDocument(withZagraStrategicObjective(registered),format); }
    catch(e){setMessage(e instanceof Error?e.message:String(e));} finally{setBusy(false);}
  }
  return <section className="workspace-panel zagra-plan-registration" aria-label="Validación del Plan de acción de Zagra">
    <h3>Registrar y validar el Plan de acción</h3>
    <p>Acuerdo del Grupo Motor del 17/12/2026 · 1 objetivo estratégico, 2 líneas, 4 objetivos generales, 8 específicos y 8 indicadores. El acta queda pendiente de incorporar. La validación técnica conserva exactamente esta estructura.</p>
    {registered ? <>
      <p role="status"><strong>Plan vigente validado y registrado.</strong> {new Date(registered.generatedAt).toLocaleString("es-ES")} · {registered.validatedBy}</p>
      <div className="backup-panel__actions"><button className="accion accion--consulta" type="button" disabled={busy} onClick={()=>download("docx")}>Descargar Plan validado · Word</button><button className="accion accion--consulta" type="button" disabled={busy} onClick={()=>download("pdf")}>Descargar Plan validado · PDF</button></div>
      {registered.evaluationFramework && <details><summary>Marco de evaluación validado</summary><p>{registered.evaluationFramework.evaluationResponsible}</p><ul>{registered.evaluationFramework.evaluationQuestions.map(q=><li key={q}>{q}</li>)}</ul><p>{registered.evaluationFramework.evaluationMoments.join("; ")}</p><p style={{whiteSpace:"pre-line"}}>{registered.evaluationFramework.baselineNote}</p></details>}
    </> : <>
      <p className="panel-note">Revisa las opciones de evaluación de COMPÁS antes de validar. No se asignan valores basales, metas ni compromisos de la UGC. Las fichas de medición se completan durante la preparación de la implantación.</p>
      {blockedReason && <p role="alert" className="phase-blocked-notice">{blockedReason}</p>}
      <div style={{display:"grid",gap:"8px"}}>
      {optionsByModule.map(({module,options})=><details key={module.id} className="pcm-fold-block"><summary><strong>Marco de evaluación · {module.title}</strong></summary>
        <p><label>Responsable de evaluación de la línea <select value={responsibles[module.id]} onChange={e=>{setResponsibles(old=>({...old,[module.id]:e.target.value}));setReviewed(false);}}>{EVALUATION_RESPONSIBLES.map(r=><option key={r}>{r}</option>)}</select></label></p>
        <div style={{display:"grid",gap:"12px"}}>{options.map(o=><fieldset key={o.code} style={{display:"grid",gap:"6px",minWidth:0}}><legend>{o.indicator}</legend>
          {([ ["question","Pregunta de evaluación",o.questions], ["moment","Momento de medición",o.moments], ["baseline","Línea base",o.baselines] ] as const).map(([field,label,values])=><label key={field} style={{display:"grid",gap:"3px",minWidth:0}}>{label}<select style={{maxWidth:"100%"}} value={choices[o.code]?.[field]??""} onChange={e=>updateChoice(o.code,field,e.target.value)}>{values.map(v=><option key={v}>{v}</option>)}</select></label>)}
        </fieldset>)}</div>
      </details>)}
      </div>
      <p><label>Persona que realiza la validación técnica <input value={name} onChange={e=>{setName(e.target.value);setReviewed(false);}}/></label></p>
      <p><label><input type="checkbox" checked={reviewed} onChange={e=>setReviewed(e.target.checked)}/> He revisado y acepto el marco de evaluación de los ocho indicadores.</label></p>
      <button type="button" className="primary-button" disabled={busy||!reviewed||!name.trim()||!decisionId||!!blockedReason||!onValidate} onClick={save}>{busy?"Guardando…":"Validar y guardar versión actual"}</button>
    </>}
    {message && <p role="status">{message}</p>}
    {onWorksheetChange && <details><summary>Fichas de los ocho indicadores aprobados</summary>
      <p className="panel-note">Estas fichas pertenecen al Plan aprobado, no al catálogo anterior. Completa los instrumentos, valores y responsables cuando se acuerden.</p>
      {zagraApprovedRows.map(row=>{const ctx=zagraWorksheetContext(row);return <IndicatorWorksheetEditor key={worksheetKey(ctx)} module={row.module} context={ctx} sheet={worksheets.find(w=>worksheetKey(w.context)===worksheetKey(ctx))} reviewNotice={row.specific.indicator.suggestedSource+" · "+row.specific.indicator.limitation} onChange={onWorksheetChange} agendaActuations={agendaActuations} onGoToAgenda={onGoToAgenda}/>;})}
    </details>}
  </section>;
}
