import { useEffect, useMemo, useState } from "react";
import type { ExternalProfileLibrary } from "../../domain/health-profile/ExternalHealthProfile";
import type { TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";
import { latestSnapshot, retrieveTerritorialStatistics } from "../../application/territorial-statistics";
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
  return <details className="exp-freshness"><summary aria-label={`Vigencia del expediente: Estadística: ${statsLabel}; Perfil: ${profileLabel}; Formatos: ${formatLabel}`} title="Vigencia del expediente · abrir detalle"><span className="exp-freshness__signal" data-state={live.state} title={`Estadística: ${statsLabel}`}><i aria-hidden="true"/><span>Datos</span></span><span className="exp-freshness__signal" data-state={needs?"changed":unknown?"incomplete":"same"} title={`Perfil: ${profileLabel}`}><i aria-hidden="true"/><span>Perfil</span></span><span className="exp-freshness__signal" data-state={editorial?.state==="changes"?"changed":"incomplete"} title={`Formatos: ${formatLabel}`}><i aria-hidden="true"/><span>Formatos</span></span><span aria-hidden="true" className="exp-freshness__chevron">⌄</span></summary>
    <div className="exp-freshness__body"><p>{live.detail} {live.at && "Consulta: "+new Date(live.at).toLocaleString("es-ES")}</p><button type="button" disabled={live.state==="checking"} onClick={()=>setRun(n=>n+1)}>Comprobar ahora</button>
    <p>Descarga guardada: {saved?.retrievedAt.slice(0,10) ?? "ninguna"}. Perfil: {active?.title ?? "ninguno"} · {active?.status==="validated"?"validado":active?"en revisión":"sin validar"}.</p>
    <ul>{profile.checks.map(c=><li key={c.kind}>{c.kind}: {c.state==="changes"?"diferencias":c.state==="unchanged"?"sin diferencias":"no comprobable"}</li>)}</ul>
    <p>La lectura navegable y el PDF generado utilizan la misma estructura de la revisión seleccionada; el Perfil en datos usa sus resultados. Se cotejan campos editoriales, no cada cifra ni el PDF impreso. Originales externos: custodia separada. La consulta no modifica el expediente.</p></div>
  </details>;
}
