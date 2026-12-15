import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";
import { blockingFailures, latestSnapshot } from "../territorial-statistics/snapshots";
import { diagnoseProfileMaintenance } from "./profileFreshness";
import { DATA_PAGE_HEADINGS, parseProfileStructure } from "./profileStructure";
import { pendingProposals } from "./profileChoices";
import { findUnpublishedValueConflicts } from "./profileCustodyAudit";

const key = (o: TerritorialStatisticsSnapshot["observations"][number]) => JSON.stringify([o.indicatorId,o.level,o.territoryCode,o.period,o.unit,o.sourceId,o.seriesCode??""]);
export function compareMonitorSources(saved: TerritorialStatisticsSnapshot|undefined, fresh: TerritorialStatisticsSnapshot|undefined): "changed"|"same"|"incomplete" {
 if(!saved||!fresh||saved.municipalityId!==fresh.municipalityId||saved.ineCode!==fresh.ineCode||fresh.retrievedAt<saved.retrievedAt)return "incomplete";
 const before=new Map(saved.observations.map(o=>[key(o),o.value]));
 const after=new Map(fresh.observations.map(o=>[key(o),o.value]));
 if(fresh.observations.some(o=>o.value!==null&&before.get(key(o))!==o.value))return "changed";
 if(blockingFailures(fresh).length||!fresh.observations.length||saved.catalogVersion!==fresh.catalogVersion||[...before].some(([k,v])=>v!==null&&after.get(k)!==v))return "incomplete";
 return "same";
}
export function monitorWorkspace(ws:MunicipalityWorkspace, workspaceRevision:string, fresh:TerritorialStatisticsSnapshot|undefined, checkedAt:string, previous?:{evidenceFingerprint?:string;profileId?:string;evidenceChanged?:boolean}, evidenceFingerprint?:string){
 const library=ws.externalProfileLibrary??{profiles:[],attachments:[]};
 const p=library.profiles.find(p=>p.id===library.activeId&&!p.archivedAt);
 const saved=latestSnapshot(ws.territorialStatistics);
 const sourceState=compareMonitorSources(saved,fresh);
 const d=diagnoseProfileMaintenance(library,ws.territorialStatistics,fresh,sourceState);
 const structure=p?parseProfileStructure(p.text):undefined;
 const reviewIssues:string[]=[];
 if(p){
   reviewIssues.push(...profileStructureIssues(structure));
   if(!structure?.conclusions.length||!structure.recommendations.length)reviewIssues.push("Conclusiones o recomendaciones no reconocidas.");
   if(p.status==="validated"&&pendingProposals(p).length)reviewIssues.push("Propuestas sin elección en revisión validada.");
   if(p.attachmentIds.some(id=>!library.attachments.some(a=>a.id===id)))reviewIssues.push("Referencias a originales ausentes.");
   if(findUnpublishedValueConflicts(p.text).length)reviewIssues.push("Posible contradicción sobre valores no publicados.");
   if(!ws.healthReport)reviewIssues.push("No consta Informe de Salud.");
   if(!ws.repository?.documents.some(doc=>doc.kind==="localiza-salud"&&doc.status!=="archived"&&doc.status!=="rejected")&&!ws.thematicPrioritisationStudy&&!ws.thematicPrioritisation&&!["ibseStudy","dukeStudy","predimedStudy","sf12Study","suenoStudy","cageStudy","auditcStudy","ipaqStudy","ghq12Study","phq9Study","psqiStudy","fagerstromStudy","sbqStudy"].some(k=>Boolean(ws[k as keyof MunicipalityWorkspace])))reviewIssues.push("N+1: comprobar estudios, activos o participación; cobertura automática parcial.");
 }
 const evidenceChanged=!!(previous?.evidenceFingerprint&&evidenceFingerprint&&(previous.evidenceFingerprint!==evidenceFingerprint||(previous.profileId===(p?.id??"")&&previous.evidenceChanged)));
 // Un cambio documental es una señal, no prueba que el contenido no esté incorporado.
 const state=!p?"no-profile":d.state==="review"||reviewIssues.length||evidenceChanged?"review":"partial";
 return {schema:"compas-profile-monitor/v1",checkedAt,workspaceRevision,profileId:p?.id??"",profileStatus:p?.status??"none",state,sourceState,sourceFailures:fresh?.failures.length??0,savedAt:saved?.retrievedAt??"",consultedAt:fresh?.retrievedAt??"",recommended:d.recommended,provisionalChanges:d.provisionalChanges,reviewFlagCount:d.flags.length,reviewIssues,evidenceChanged,evidenceFingerprint:evidenceFingerprint??"",pendingRevisions:d.stored.pendingRevisions,coverage:"INE/IECA sin malla; estructura y custodia parciales; no certifica razonamiento, fuentes no estructuradas ni salidas impresas."};
}
/** Lo que hizo la actualización automática en esa pasada (CONTRACT-PROFILE-UPDATER §12 bis). */
export interface MonitorAutoUpdate { actions:string[]; savedDownload:boolean; revisionTitle?:string }
export type ProfileMonitorReport=ReturnType<typeof monitorWorkspace>&{autoUpdate?:MonitorAutoUpdate};

/** El cliente no confunde un informe mal formado con una comprobación válida. */
export function parseMonitorReport(raw:unknown):ProfileMonitorReport|undefined {
 if(typeof raw!=="string")return undefined;
 try{
  const r=JSON.parse(raw) as ProfileMonitorReport;
  const strings=(v:unknown):v is string[]=>Array.isArray(v)&&v.every(x=>typeof x==="string");
  if(!r||r.schema!=="compas-profile-monitor/v1"||!Number.isFinite(Date.parse(r.checkedAt))||typeof r.workspaceRevision!=="string"||!r.workspaceRevision||typeof r.profileId!=="string"||!["review","validated","none"].includes(r.profileStatus)||!["review","partial","no-profile"].includes(r.state)||!["same","changed","incomplete"].includes(r.sourceState)||!strings(r.reviewIssues)||!strings(r.recommended)||!strings(r.provisionalChanges)||typeof r.evidenceChanged!=="boolean"||typeof r.evidenceFingerprint!=="string"||typeof r.coverage!=="string"||typeof r.savedAt!=="string"||typeof r.consultedAt!=="string"||![r.sourceFailures,r.reviewFlagCount,r.pendingRevisions].every(v=>Number.isInteger(v)&&v>=0))return undefined;
  const a=r.autoUpdate;
  if(a!==undefined&&(!a||!strings(a.actions)||typeof a.savedDownload!=="boolean"||(a.revisionTitle!==undefined&&typeof a.revisionTitle!=="string")))return undefined;
  return r;
 }catch{return undefined;}
}

/**
 * Estructura del Art. 16 quater y 17 ter (15/12/2026). Se comprueba por el rótulo de cada parte, no
 * por su número ni por un recuento:
 * - páginas de datos 2 a 5 (Contexto y población, Ejes de desigualdad, Condiciones de vida, Servicios,
 *   o sus rótulos anteriores a la v2.5.0) en el texto; la portada y «Salud y bienestar» se componen
 *   también con los resultados del Perfil y existen siempre;
 * - apartados del cuerpo: Punto de partida, Conclusiones, Lo que no sabemos, Recomendaciones del
 *   Perfil, Paso al Plan de Acción y Autoría y validación. «Convergencias y divergencias» puede
 *   omitirse cuando no hay cuestiones compartidas (Art. 16 quater, apartado 3).
 * Antes se exigían seis rótulos de página y siete números de apartado, y avisaba de Perfiles bien
 * construidos (Fuente Vaqueros omite con razón el apartado 3; en Padul la portada y la salud salen de
 * los resultados).
 */
const DATA_PAGES: readonly [string, RegExp][] = [
  ["Contexto y población", DATA_PAGE_HEADINGS.whoLivesHere],
  ["Ejes de desigualdad", DATA_PAGE_HEADINGS.inequality],
  ["Condiciones de vida", DATA_PAGE_HEADINGS.livingConditions],
  ["Servicios", DATA_PAGE_HEADINGS.services],
];
const BODY: readonly [string, RegExp][] = [
  ["Punto de partida", /punto de partida/i],
  ["Conclusiones", /^(\d+\.\s*)?conclusiones/i],
  ["Lo que no sabemos", /lo que no sabemos/i],
  ["Recomendaciones del Perfil", /^(\d+\.\s*)?recomendaciones/i],
  ["Paso al Plan de Acción", /paso al plan/i],
  ["Autoría y validación", /autor[ií]a/i],
];
export function profileStructureIssues(structure:ReturnType<typeof parseProfileStructure>|undefined):string[]{
 const titles=(structure?.sections??[]).map(s=>s.title.trim());
 const issues:string[]=[];
 const pages=DATA_PAGES.filter(([,re])=>!titles.some(t=>re.test(t))).map(([name])=>`«${name}»`);
 if(pages.length)issues.push(`${pages.length===1?"Falta la página de datos":"Faltan las páginas de datos"} ${pages.join(", ")}.`);
 const body=BODY.filter(([,re])=>!titles.some(t=>re.test(t))).map(([name])=>`«${name}»`);
 if(body.length)issues.push(`${body.length===1?"Falta el apartado":"Faltan los apartados"} ${body.join(", ")} del cuerpo.`);
 return issues;
}
