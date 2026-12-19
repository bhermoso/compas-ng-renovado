import { useEffect, useMemo, useRef, useState } from "react";
import type { ExternalProfileLibrary } from "../../domain/health-profile/ExternalHealthProfile";
import type { TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";
import { annotateMirroredSources, latestSnapshot, retrieveTerritorialStatistics, withIneMirror } from "../../application/territorial-statistics";
import { PROFILE_UPDATE_LABEL } from "../../application/health-profile/profileUpdater";
import { diagnoseProfileMaintenance } from "../../application/health-profile/profileFreshness";
import { explainProfileSignal } from "../../application/health-profile/profileSignalExplanation";
import type { readProfileMonitor } from "../../infrastructure/relas/ProfileMonitorRemote";
import "./ExpedienteFreshness.css";

type Live = { state: "checking" | "incomplete" | "changed" | "same"; detail: string; at?: string; snapshot?: TerritorialStatisticsSnapshot };
const cache = new Map<string, { at: number; value: TerritorialStatisticsSnapshot }>();
const inFlight = new Map<string, Promise<TerritorialStatisticsSnapshot>>();
const keyOf = (o: TerritorialStatisticsSnapshot["observations"][number]) => JSON.stringify([o.indicatorId,o.level,o.territoryCode,o.period,o.unit,o.sourceId,o.seriesCode ?? ""]);
export function compareStatisticalSnapshots(saved: TerritorialStatisticsSnapshot | undefined, fresh: TerritorialStatisticsSnapshot): Live {
  const at = fresh.retrievedAt;
  if (!saved) return { state: "incomplete", detail: "Sin descarga guardada para comparar.", at, snapshot: fresh };
  const prior = new Map(saved.observations.map(o => [keyOf(o),o]));
  const current = new Map(fresh.observations.map(o => [keyOf(o),o]));
  const changed = fresh.observations.filter(o => { const p = prior.get(keyOf(o)); return o.value !== null && (!p || p.value !== o.value); });
  const missing = [...prior].filter(([k,o]) => o.value !== null && (!current.has(k) || current.get(k)?.value === null));
  if (changed.length) return { state: "changed", detail: changed.length + " valores nuevos o distintos; " + fresh.failures.length + " incidencias de consulta.", at, snapshot: fresh };
  if (fresh.failures.length || missing.length || !fresh.observations.length || saved.catalogVersion !== fresh.catalogVersion) return { state: "incomplete", detail: "Cobertura incompleta o catálogo distinto; no se puede certificar igualdad.", at, snapshot: fresh };
  return { state: "same", detail: "Sin diferencias en las observaciones consultadas (sin malla geográfica).", at, snapshot: fresh };
}
async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url,{headers:{Accept:"application/json"},signal:AbortSignal.timeout(60000)});
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}
interface Props { onReadShared?: ()=>Promise<{workspace:import('../../domain/workspace').MunicipalityWorkspace;revision:{snapshotId:string}}|null>; municipalityId: string; municipalityName: string; ineCode?: string; library: ExternalProfileLibrary; snapshots?: TerritorialStatisticsSnapshot[]; onOpenUpdater?: (kinds: import("../../application/health-profile/profileUpdater").ProfileUpdateKind[]) => void; onOpenStatistics?: () => void; onReadMonitor?: ()=>ReturnType<typeof readProfileMonitor>; }
export function ExpedienteFreshness({municipalityId,municipalityName,ineCode,library,snapshots,onOpenUpdater,onOpenStatistics,onReadMonitor,onReadShared}: Props) {
  const saved = latestSnapshot(snapshots);
  const code = ineCode ?? saved?.ineCode;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [monitor,setMonitor] = useState<Awaited<ReturnType<typeof readProfileMonitor>>>();
  const [includeOriginals,setIncludeOriginals] = useState(false);
  const [exporting,setExporting] = useState(false);
  const [exportError,setExportError] = useState('');
  async function exportBrief(){
    if(!onReadShared||exporting)return;
    setExporting(true);setExportError('');
    try{
      const shared=await onReadShared();
      if(!shared)throw new Error('No hay expediente compartido accesible en Firebase.');
      const {buildSharedExternalBrief}=await import('../../application/health-profile/profileExternalBrief');
      const brief=await buildSharedExternalBrief(shared.workspace,shared.revision.snapshotId,municipalityId,live.snapshot,includeOriginals,new Date().toISOString());
      const url=URL.createObjectURL(new Blob([JSON.stringify(brief,null,2)],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download='actualizacion-externa-'+municipalityId+'.json';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
    }catch(e){setExportError(e instanceof Error?e.message:String(e));}finally{setExporting(false);}
  }
  const [run,setRun] = useState(0);
  const [live,setLive] = useState<Live>({state:"checking",detail:"Consultando fuentes oficiales…"});
  useEffect(() => {
    let active = true;
    if (!code || !/^\d{5}$/.test(code)) { setLive({state:"incomplete",detail:"Sin código INE municipal."}); return; }
    const key = municipalityId + "/" + code;
    const cached = cache.get(key);
    if (run === 0 && cached && Date.now()-cached.at < 15*60*1000) { setLive(compareStatisticalSnapshots(saved,cached.value)); return; }
    setLive({state:"checking",detail:"Consultando INE e IECA sin guardar datos…"});
    let task = inFlight.get(key);
    if (!task) {
      const used=new Map<string,string>();
      task = retrieveTerritorialStatistics({municipalityId,municipalityName,ineCode:code,fetchJson:withIneMirror(fetchJson,`${import.meta.env.BASE_URL}data/ine/`,used),includeGrid:false}).then(s=>annotateMirroredSources(s,used));
      inFlight.set(key,task);
      void task.then(value=>{cache.set(key,{at:Date.now(),value});inFlight.delete(key);},()=>inFlight.delete(key));
    }
    void task.then(value=>{if(active)setLive(compareStatisticalSnapshots(saved,value));},e=>{if(active)setLive({state:"incomplete",detail:String(e)});});
    return()=>{active=false;};
  },[municipalityId,municipalityName,code,saved,run]);
  const diagnosis = useMemo(()=>diagnoseProfileMaintenance(library,snapshots,live.snapshot,live.state),[library,snapshots,live]);
  const profile = diagnosis.stored;
  const explanation = useMemo(()=>explainProfileSignal(library,diagnosis,saved?.retrievedAt),[library,diagnosis,saved]);
  const active = library.profiles.find(p=>p.id===library.activeId);
  const needs = diagnosis.state==="review";
  const unknown = diagnosis.state!=="checked";
  const editorial = profile.checks.find(c=>c.kind==="campos-derivados");
  const statsLabel = {checking:"Comprobando",incomplete:"Consulta incompleta",changed:"Novedades estadísticas",same:"Sin diferencias"}[live.state];
  const profileLabel = !active?"Sin Perfil":needs?"Revisar":diagnosis.state==="checking"?"Comprobando":unknown?"Comprobación parcial":"Sin diferencias detectadas";
  const formatLabel = editorial?.state==="changes"?"Revisar campos":"Fuente común (equivalencia no certificada)";
  return <div className="exp-freshness"><button type="button" className="exp-freshness__trigger" aria-haspopup="dialog" aria-label={`Vigencia del expediente: Estadística: ${statsLabel}; Perfil: ${profileLabel}; Formatos: ${formatLabel}`} title="Vigencia del expediente · abrir detalle" onClick={()=>{dialogRef.current?.showModal();if(onReadMonitor){setMonitor(undefined);void onReadMonitor().then(setMonitor);}}}><span className="exp-freshness__signal" data-state={live.state} title={`Estadística: ${statsLabel}`}><i aria-hidden="true"/><span>Datos</span></span><span className="exp-freshness__signal" data-state={needs?"changed":diagnosis.state==="checking"?"checking":unknown?"incomplete":"same"} title={`Perfil: ${profileLabel}`}><i aria-hidden="true"/><span>Perfil</span></span><span className="exp-freshness__signal" data-state={editorial?.state==="changes"?"changed":"incomplete"} title={`Formatos: ${formatLabel}`}><i aria-hidden="true"/><span>Formatos</span></span><span aria-hidden="true" className="exp-freshness__chevron">⌄</span></button>
    <dialog ref={dialogRef} className="exp-freshness__dialog" aria-labelledby="exp-freshness-title" onClick={e=>{if(e.target===e.currentTarget) e.currentTarget.close();}}>
      <section className="exp-freshness__body"><header><h2 id="exp-freshness-title">Vigencia · {municipalityName}</h2><button type="button" aria-label="Cerrar detalle de vigencia" onClick={()=>dialogRef.current?.close()}>Cerrar ×</button></header>
      <h3>Vigilancia programada · Firebase</h3>{!monitor?<p>Sin lectura del monitor.</p>:!monitor.report?<p>{monitor.status==="absent"?"Aún no hay informe programado.":"Informe no accesible."}</p>:<><p>{monitor.status==="current"?"Informe de la revisión compartida actual":"Informe anterior o caducado"} · {new Date(monitor.report.checkedAt).toLocaleString("es-ES")} · {monitor.report.state==="review"?"Revisar":monitor.report.state==="no-profile"?"Sin Perfil":"Cobertura parcial"}</p><p>{monitor.report.sourceState==="changed"?"Novedades estadísticas":monitor.report.sourceState==="same"?"Sin diferencias estadísticas detectadas":"Consulta incompleta"} · {monitor.report.sourceFailures} incidencias.</p>{monitor.report.reviewIssues.length>0&&<ul>{monitor.report.reviewIssues.map(v=><li key={v}>{v}</li>)}</ul>}{monitor.report.autoUpdate&&<><h4>Actualización automática</h4><ul>{monitor.report.autoUpdate.actions.map(v=><li key={v}>{v}</li>)}</ul>{monitor.report.autoUpdate.revisionTitle&&<p>La revisión preparada no es vigente: valídala en «Gestión y versiones» del Perfil.</p>}</>}{monitor.report.evidenceChanged&&<p>Han cambiado fuentes o evidencias desde la anterior comprobación.</p>}<small>{monitor.report.coverage}</small></>}
      <h3>Estadística territorial · {statsLabel}</h3><p>{live.detail} {live.at && "Consulta: "+new Date(live.at).toLocaleString("es-ES")}</p><button type="button" disabled={live.state==="checking"} onClick={()=>setRun(n=>n+1)}>Comprobar ahora</button>
      <p>Descarga guardada: {saved?.retrievedAt.slice(0,10) ?? "ninguna"}.</p>
      <h3>Perfil · {profileLabel}</h3><div className="exp-freshness__explain"><h4>Por qué</h4><ul>{explanation.why.map(w=><li key={w}>{w}</li>)}</ul>{explanation.flagDetails.length>0&&<details><summary>Ver las {explanation.flagDetails.length} marcas una a una</summary><ul>{explanation.flagDetails.map(f=><li key={f}>{f}</li>)}</ul></details>}<h4>Vigilancia programada</h4><p>{explanation.monitor}</p>{explanation.steps.length>0&&<><h4>Cómo se resuelve</h4><ol>{explanation.steps.map(v=><li key={v}>{v}</li>)}</ol></>}</div><p>Comparación con descarga conservada:</p><p>{active?.title ?? "Sin Perfil"} · {active?.status==="validated"?"validado":active?"en revisión":"sin validar"}.</p>
      <ul>{profile.checks.map(c=><li key={c.kind}><strong>{PROFILE_UPDATE_LABEL[c.kind]}</strong>: {c.state==="changes"?"diferencias":c.state==="unchanged"?"sin diferencias":"no comprobable"}{c.state!=="unchanged" && c.details.length>0 && <ul>{c.details.map((d,i)=><li key={i}>{d}</li>)}</ul>}</li>)}</ul>
      {diagnosis.provisional && diagnosis.consultation!=="same" && <><h4>Impacto provisional de la consulta reciente (sin malla)</h4><ul>{diagnosis.provisional.checks.map(c=><li key={c.kind}>{PROFILE_UPDATE_LABEL[c.kind]}: {c.state==="changes"?"diferencias":c.state==="unchanged"?"sin diferencias":"no comprobable"}{c.state!=="unchanged" && c.details.length>0 && <ul>{c.details.map((d,i)=><li key={i}>{d}</li>)}</ul>}</li>)}</ul></>}
      {diagnosis.mustDownload && <p>Primero consulta y conserva una descarga completa en Diagnóstico territorial. La consulta ligera no se puede aplicar.</p>}
      {diagnosis.mustDownload && onOpenStatistics && <button className="accion accion--consulta" type="button" onClick={()=>{dialogRef.current?.close();onOpenStatistics();}}>Abrir estadística territorial</button>}
      {active && onOpenUpdater && <button className="accion accion--consulta" type="button" onClick={()=>{dialogRef.current?.close();onOpenUpdater(diagnosis.recommended);}}>Abrir Actualizador con cambios detectados</button>}
      {active && onReadShared && <><p>Encargo privado: se lee el expediente compartido en Firebase. Incluye contratos, auditoría y plantilla de retorno; no se envía a ningún servicio externo.</p><label><input type="checkbox" checked={includeOriginals} disabled={exporting} onChange={e=>setIncludeOriginals(e.target.checked)}/> Incluir originales adjuntos al Perfil (pueden contener información personal)</label><button type="button" disabled={exporting} onClick={()=>void exportBrief()}>{exporting?'Leyendo expediente compartido…':'Descargar encargo externo y prompt'}</button>{exportError&&<p role="alert">{exportError}</p>}<p>Compartir solo con destinatarios autorizados. Los originales del Diagnóstico se obtienen por separado. No se modifica el Perfil vigente.</p></>}
      <h3>Formatos · {formatLabel}</h3><p>Lectura navegable y PDF generado: estructura de texto común; Perfil en datos: resultados de la revisión. No se ha cotejado cada cifra ni el PDF impreso. Originales externos: custodia separada.</p>
      </section>
    </dialog>
  </div>;
}
