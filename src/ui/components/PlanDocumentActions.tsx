import type { AgendaActuation } from "../../domain/agenda/AgendaActuation";
import type { EvaluationRound } from "../../domain/evaluation";
import { useMemo, useState } from "react";
import { useAuthorName } from "../context/AuthorName";
import { planDocumentParagraphs } from "../../application/action-plan/exportPlanDocument";
import { presentText } from "../../application/documents/editorialTheme";
import type { DefinitiveActionPlanModuleProjection } from "../../domain/action-plan-catalog/DefinitiveActionPlanProjection";
import { buildPlanDocument, canRemoveValidatedPlan, latestValidatedPlan, objectiveCodes, planHasEvaluation, validatePlanDocument, type PlanDocument } from "../../domain/action-plan-catalog/PlanDocument";
import type { IndicatorWorksheet } from "../../domain/action-plan-catalog/IndicatorWorksheet";
import type { ProfilePlanLinkDetail } from "../../application/action-plan/profilePlanLinks";
import { evaluationFrameworkStatus } from "../../domain/action-plan-catalog/PlanPreparationDraft";
import type { ValidationWithdrawal } from "../../domain/validation/ValidationWithdrawal";

/** Versions stored in the complete municipal expediente, not Firestore's immutable RELAS audit. */
// Fecha y hora legibles (15/12/2026): «15/12/2026, 14:40:08», no la marca ISO.
const when=(iso:string)=>{const d=new Date(iso);return Number.isNaN(d.getTime())?iso:d.toLocaleString("es-ES");};

export function PlanDocumentActions({municipalityId,municipalityName,active,versions=[],worksheets=[],agendaActuations=[],profilePlanLinks,currentPrioritySelectionId,currentModuleVersions,evaluationRounds=[],onValidate,onDeleteVersion,withdrawn=[],onWithdrawVersion,onRestoreVersion}:{
 agendaActuations?:AgendaActuation[];
 municipalityId:string;
 /** Nombre del municipio para la línea «Ámbito», en lugar de su identificador. */
 municipalityName?:string;
 active:DefinitiveActionPlanModuleProjection[];
 versions?:PlanDocument[];
 worksheets?:IndicatorWorksheet[];
 profilePlanLinks?:ProfilePlanLinkDetail[];
 currentPrioritySelectionId?:string;
 currentModuleVersions?: PlanDocument["moduleVersions"];
 evaluationRounds?:readonly EvaluationRound[];
 onValidate?:(document:PlanDocument)=>boolean|Promise<boolean>;
 onDeleteVersion?:(document:PlanDocument)=>Promise<boolean>;
 /** Versiones cuya validación se retiró, restaurables. */
 withdrawn?:Array<ValidationWithdrawal & {kind:"action-plan"}>;
 onWithdrawVersion?:(document:PlanDocument)=>Promise<boolean>;
 onRestoreVersion?:(withdrawalId:string)=>Promise<boolean>;
}){
 const authorName=useAuthorName();
 const [name,setName]=useState(authorName);
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const saved=versions.filter(d=>d.schemaVersion===1&&d.municipalityId===municipalityId&&d.status==="validated")
  .sort((a,b)=>b.generatedAt.localeCompare(a.generatedAt));
 const latest=latestValidatedPlan(versions,municipalityId);
 const catalogueChanged = currentModuleVersions !== undefined && latest?.moduleVersions?.some(previous =>
  !currentModuleVersions.some(current => current.moduleId === previous.moduleId && current.version === previous.version));

 async function download(format:"docx"|"pdf", document?:PlanDocument){
  setBusy(true);setMessage("");
  try{
   const {downloadPlanDocument}=await import("../../application/action-plan/exportPlanDocument");
   await downloadPlanDocument(document ?? buildPlanDocument(municipalityId,active,new Date().toISOString(),{worksheets,agendaActuations,profilePlanLinks}),format);
  }catch{setMessage("No se pudo descargar el documento. Inténtalo de nuevo.");}
  finally{setBusy(false);}
 }

 async function validate(){
  if(busy)return;
  setBusy(true);setMessage("");
  try{
   const version=validatePlanDocument(municipalityId,active,name,new Date().toISOString(),{worksheets,agendaActuations,profilePlanLinks});
   if(!(await onValidate?.(version)))throw new Error("No se pudo guardar la versión validada. Conserva una copia del expediente y vuelve a intentarlo.");
   setMessage("Versión validada añadida al expediente. Comprueba la confirmación de Firebase en la barra de sincronización.");
  }catch(e){setMessage((e as Error).message);}
  finally{setBusy(false);}
 }

 async function remove(document:PlanDocument){
  if(!onDeleteVersion||busy||!canRemoveValidatedPlan(versions,municipalityId,document,evaluationRounds))return;
  if(!window.confirm(
   `¿Eliminar la versión validada del Plan de Acción de ${when(document.generatedAt)}, validada por ${document.validatedBy ?? "autoría no indicada"}?\n\nEsta operación elimina esa copia antigua del expediente compartido. La última versión validada y el historial de auditoría RELAS no se modifican. No se puede deshacer.`
  ))return;
  setBusy(true);setMessage("Comprobando y eliminando la versión en Firebase…");
  try{
   const confirmed=await onDeleteVersion(document);
   setMessage(confirmed
    ? "Versión antigua eliminada y cambio confirmado en Firebase. La última versión validada permanece disponible."
    : "No se ha confirmado la eliminación. La versión anterior permanece en el expediente.");
  }catch(error){
   setMessage(error instanceof Error ? `No se ha eliminado la versión: ${error.message}` : "No se ha eliminado la versión. Comprueba Firebase.");
  }finally{setBusy(false);}
 }

 async function change(run:()=>Promise<boolean>,question:string,working:string,done:string){
  if(busy||!window.confirm(question))return;
  setBusy(true);setMessage(working);
  try{setMessage((await run())?done:"No se ha confirmado el cambio en Firebase.");}
  catch(error){setMessage(error instanceof Error?error.message:"No se ha confirmado el cambio en Firebase.");}
  finally{setBusy(false);}
 }

 // El Plan de Acción se genera solo a partir de las líneas y objetivos incluidos, y se lee en pantalla (13/12/2026).
 const draftDocument=useMemo(()=>active.some(x=>x.rows.length)
  ? buildPlanDocument(municipalityId,active,new Date().toISOString(),{worksheets,agendaActuations,profilePlanLinks}) : undefined,
  [municipalityId,active,worksheets,agendaActuations,profilePlanLinks]);
 const shown=draftDocument??latest;
 // En pantalla, el mismo texto que el Word y el PDF: fechas legibles y el nombre del ámbito (15/12/2026).
 const shownParagraphs=shown?planDocumentParagraphs(shown).map(p=>({...p,text:presentText(/^Ámbito: /.test(p.text)&&municipalityName?`Ámbito: ${municipalityName}`:p.text)})):[];
 return <section className="workspace-panel plan-document-actions" aria-label="Documento independiente del Plan">
  <h3>Documento independiente del Plan de Acción</h3>
  <p>El borrador actual se descarga sin validar. Las versiones validadas se conservan por separado.</p>
  {latest&&<p>Última validación: {when(latest.generatedAt)} · {latest.validatedBy}</p>}
  {latest?.prioritySelectionId && latest.prioritySelectionId !== currentPrioritySelectionId &&
   <p role="status" className="phase-blocked-notice">La última versión validada se basó en otra decisión de Priorización. La copia sigue disponible. Revisa el borrador con la decisión vigente antes de generar una nueva versión.</p>}
  {catalogueChanged && <p role="status" className="phase-blocked-notice">Una línea de la última versión validada ha cambiado de versión o ha dejado de estar adoptada. Revisa el borrador con el catálogo vigente.</p>}
  {(()=>{
   const lines=active.map(({module,draft,rows})=>({id:module.id,title:module.title,status:evaluationFrameworkStatus(draft?.evaluationFramework,objectiveCodes(rows))}));
   const pending=lines.filter(l=>l.status.state!=="complete");
   return <>
    {lines.length>0&&<div className="plan-document-framework" aria-label="Marco de evaluación por línea">
     <p><strong>Marco de evaluación</strong> · exigible para validar: en cada línea, pregunta, momento de medición y línea base de cada objetivo incluido, y responsable de evaluación.</p>
     <ul>{lines.map(l=><li key={l.id}>{l.title}: {l.status.state==="complete"?"completo":l.status.state==="missing"?"sin definir":`incompleto, falta ${l.status.missing.join(", ")}`}</li>)}</ul>
     {pending.length>0&&<p role="alert" className="phase-blocked-notice">No se puede validar hasta completar el marco de {pending.length===1?"la línea":"las líneas"} {pending.map(l=>`«${l.title}»`).join(", ")}.
      Se completa en «Líneas e indicadores» con el botón «Aceptar preselección COMPÁS del marco» de cada línea, o desde Inicio con «Aceptar las propuestas de COMPÁS».</p>}
    </div>}
    <label>Persona que valida técnicamente<input value={name} onChange={e=>setName(e.target.value)}/></label>
    <button className="accion accion--decision" type="button" disabled={busy||!onValidate||!active.length||pending.length>0} onClick={validate}>Validar y guardar versión actual</button>
   </>;
  })()}
  <div className="backup-panel__actions">
   <button className="accion accion--consulta" type="button" disabled={busy||!active.some(x=>x.rows.length)} onClick={()=>download("docx",undefined)}>Descargar borrador actual · Word</button>
   <button className="accion accion--consulta" type="button" disabled={busy||!active.some(x=>x.rows.length)} onClick={()=>download("pdf",undefined)}>Descargar borrador actual · PDF</button>
   {latest&&<>
    <button className="accion accion--consulta" type="button" disabled={busy} onClick={()=>download("docx",latest)}>Descargar última versión validada · Word</button>
    <button className="accion accion--consulta" type="button" disabled={busy} onClick={()=>download("pdf",latest)}>Descargar última versión validada · PDF</button>
   </>}
  </div>
  {shown&&<article className="plan-document-view" aria-label="Plan de Acción en pantalla">
   <p className="panel-note">{draftDocument
    ? `Plan de Acción generado con las líneas y los objetivos incluidos${latest?`. Última versión validada: ${when(latest.generatedAt).split(",")[0]}, por ${latest.validatedBy??"autoría no indicada"}`:". Todavía sin versión validada"}.`
    : `Última versión validada: ${when(latest!.generatedAt).split(",")[0]}, por ${latest!.validatedBy??"autoría no indicada"}.`}</p>
   {shownParagraphs.map((p,i)=>p.heading
    ? <h4 key={i}>{p.text}</h4>
    : <p key={i} style={{whiteSpace:"pre-line"}}>{p.text}</p>)}
  </article>}
  <details className="plan-document-versions">
   <summary>Gestionar versiones validadas ({saved.length}{withdrawn.length?` · ${withdrawn.length} retiradas`:""})</summary>
   <p className="panel-note">Cada copia histórica puede descargarse. La validación de cualquier versión se puede retirar y restaurar, salvo si una evaluación hace referencia a ella. Eliminar, que no se puede deshacer, solo se permite con las versiones anteriores a la más reciente.</p>
   {saved.length===0&&<p>No hay versiones validadas guardadas en este expediente.</p>}
   <ol className="plan-document-versions__list">
    {saved.map((version,index)=><li key={`${version.generatedAt}:${version.validatedBy??""}:${index}`} className="plan-document-versions__row">
     <div>
      <strong>Versión de {when(version.generatedAt)}</strong>
      <span> · {version.validatedBy??"Sin autoría registrada"}{version===latest?" · Última versión validada":""}</span>
     </div>
     <div className="backup-panel__actions">
      <button type="button" disabled={busy} onClick={()=>download("pdf",version)} aria-label={`Descargar PDF de versión ${when(version.generatedAt)}`}>PDF</button>
      <button type="button" disabled={busy} onClick={()=>download("docx",version)} aria-label={`Descargar Word de versión ${when(version.generatedAt)}`}>Word</button>
      {version===latest
       ? <small>No se elimina: versión más reciente</small>
       : planHasEvaluation(version,evaluationRounds)
        ? <small>Protegida: versión referenciada por una evaluación</small>
       : !canRemoveValidatedPlan(versions,municipalityId,version,evaluationRounds)
        ? <small>Versión duplicada o ambigua: requiere revisión</small>
       : onDeleteVersion
        ? <button type="button" disabled={busy} className="plan-document-versions__delete accion accion--borrado"
           aria-label={`Eliminar versión validada de ${when(version.generatedAt)}`}
           onClick={()=>void remove(version)}>Eliminar versión</button>
        : <small>Solo lectura</small>}
      {onWithdrawVersion&&!planHasEvaluation(version,evaluationRounds)&&<button className="accion accion--borrado" type="button" disabled={busy}
        aria-label={`Retirar la validación de la versión de ${when(version.generatedAt)}`}
        onClick={()=>void change(()=>onWithdrawVersion(version),
         `¿Retirar la validación de la versión de ${when(version.generatedAt)}, validada por ${version.validatedBy??"autoría no indicada"}?\n\nDeja de contar como versión validada y se conserva entre las retiradas, desde donde se puede restaurar tal como estaba.`,
         "Retirando la validación…","Validación retirada y confirmada en Firebase. La versión se puede restaurar.")}>Retirar validación</button>}
     </div>
    </li>)}
   </ol>
   {withdrawn.length>0&&<>
    <h4>Versiones con la validación retirada</h4>
    <ol className="plan-document-versions__list">
     {withdrawn.map(w=><li key={w.id} className="plan-document-versions__row">
      <div><strong>Versión de {when(w.plan.generatedAt)}</strong>
       <span> · validada por {w.plan.validatedBy??"autoría no indicada"}; retirada por {w.withdrawnBy} el {new Date(w.withdrawnAt).toLocaleString("es-ES")}</span></div>
      <div className="backup-panel__actions">
       <button type="button" disabled={busy} onClick={()=>download("pdf",w.plan)} aria-label={`Descargar PDF de versión retirada ${when(w.plan.generatedAt)}`}>PDF</button>
       {onRestoreVersion&&<button className="accion accion--decision" type="button" disabled={busy}
         aria-label={`Restaurar la versión de ${when(w.plan.generatedAt)}`}
         onClick={()=>void change(()=>onRestoreVersion(w.id),`¿Restaurar la validación de la versión de ${when(w.plan.generatedAt)}? Vuelve tal como estaba.`,
          "Restaurando la versión…","Versión restaurada y confirmada en Firebase.")}>Restaurar</button>}
      </div>
     </li>)}
    </ol>
   </>}
  </details>
  <p role="status">{message}</p>
 </section>;
}
