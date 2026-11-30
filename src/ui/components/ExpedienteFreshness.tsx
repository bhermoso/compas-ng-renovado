import { useEffect, useMemo, useRef, useState } from "react";
import type { ExternalProfileLibrary } from "../../domain/health-profile/ExternalHealthProfile";
import type { TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";
import { latestSnapshot, retrieveTerritorialStatistics } from "../../application/territorial-statistics";
import { PROFILE_UPDATE_LABEL } from "../../application/health-profile/profileUpdater";
import { inspectProfileFreshness } from "../../application/health-profile/profileFreshness";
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
  const response = await fetch(url,{headers:{Accept:"application/json"},signal:AbortSignal.timeout(20000)});
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}
interface Props { municipalityId: string; municipalityName: string; ineCode?: string; library: ExternalProfileLibrary; snapshots?: TerritorialStatisticsSnapshot[]; }
export function ExpedienteFreshness({municipalityId,municipalityName,ineCode,library,snapshots}: Props) {
  const saved = latestSnapshot(snapshots);
  const code = ineCode ?? saved?.ineCode;
  const dialogRef = useRef<HTMLDialogElement>(null);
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
      task = retrieveTerritorialStatistics({municipalityId,municipalityName,ineCode:code,fetchJson,includeGrid:false});
      inFlight.set(key,task);
      void task.then(value=>{cache.set(key,{at:Date.now(),value});inFlight.delete(key);},()=>inFlight.delete(key));
    }
    void task.then(value=>{if(active)setLive(compareStatisticalSnapshots(saved,value));},e=>{if(active)setLive({state:"incomplete",detail:String(e)});});
    return()=>{active=false;};
  },[municipalityId,municipalityName,code,saved,run]);
  const profile = useMemo(()=>inspectProfileFreshness(library,snapshots),[library,snapshots]);
  const active = library.profiles.find(p=>p.id===library.activeId);
  const needs = profile.checks.some(c=>c.state==="changes") || profile.flags.length>0;
  const unknown = profile.checks.some(c=>c.state==="unavailable");
  const editorial = profile.checks.find(c=>c.kind==="campos-derivados");
  const statsLabel = {checking:"Comprobando",incomplete:"Consulta incompleta",changed:"Novedades estadísticas",same:"Sin diferencias"}[live.state];
  const profileLabel = !active?"Sin Perfil":needs?"Revisar":unknown?"Comprobación parcial":"Sin diferencias";
  const formatLabel = editorial?.state==="changes"?"Revisar campos":"Fuente común (equivalencia no certificada)";
  return <div className="exp-freshness"><button type="button" className="exp-freshness__trigger" aria-haspopup="dialog" aria-label={`Vigencia del expediente: Estadística: ${statsLabel}; Perfil: ${profileLabel}; Formatos: ${formatLabel}`} title="Vigencia del expediente · abrir detalle" onClick={()=>dialogRef.current?.showModal()}><span className="exp-freshness__signal" data-state={live.state} title={`Estadística: ${statsLabel}`}><i aria-hidden="true"/><span>Datos</span></span><span className="exp-freshness__signal" data-state={needs?"changed":unknown?"incomplete":"same"} title={`Perfil: ${profileLabel}`}><i aria-hidden="true"/><span>Perfil</span></span><span className="exp-freshness__signal" data-state={editorial?.state==="changes"?"changed":"incomplete"} title={`Formatos: ${formatLabel}`}><i aria-hidden="true"/><span>Formatos</span></span><span aria-hidden="true" className="exp-freshness__chevron">⌄</span></button>
    <dialog ref={dialogRef} className="exp-freshness__dialog" aria-labelledby="exp-freshness-title" onClick={e=>{if(e.target===e.currentTarget) e.currentTarget.close();}}>
      <section className="exp-freshness__body"><header><h2 id="exp-freshness-title">Vigencia · {municipalityName}</h2><button type="button" aria-label="Cerrar detalle de vigencia" onClick={()=>dialogRef.current?.close()}>Cerrar ×</button></header>
      <h3>Estadística territorial · {statsLabel}</h3><p>{live.detail} {live.at && "Consulta: "+new Date(live.at).toLocaleString("es-ES")}</p><button type="button" disabled={live.state==="checking"} onClick={()=>setRun(n=>n+1)}>Comprobar ahora</button>
      <p>Descarga guardada: {saved?.retrievedAt.slice(0,10) ?? "ninguna"}.</p>
      <h3>Perfil · {profileLabel}</h3><p>{active?.title ?? "Sin Perfil"} · {active?.status==="validated"?"validado":active?"en revisión":"sin validar"}.</p>
      <ul>{profile.checks.map(c=><li key={c.kind}><strong>{PROFILE_UPDATE_LABEL[c.kind]}</strong>: {c.state==="changes"?"diferencias":c.state==="unchanged"?"sin diferencias":"no comprobable"}{c.state!=="unchanged" && c.details.length>0 && <ul>{c.details.map((d,i)=><li key={i}>{d}</li>)}</ul>}</li>)}</ul>
      {profile.flags.length>0 && <><h4>Marcas para revisión</h4><ul>{profile.flags.map(f=><li key={f}>{f}</li>)}</ul></>}
      {needs && <p>Consulta la vista previa en Perfil de Salud Local → Actualizador de perfiles antes de crear una revisión. No se modifica el Perfil vigente.</p>}
      <h3>Formatos · {formatLabel}</h3><p>Lectura navegable y PDF generado: estructura de texto común; Perfil en datos: resultados de la revisión. No se ha cotejado cada cifra ni el PDF impreso. Originales externos: custodia separada.</p>
      </section>
    </dialog>
  </div>;
}
