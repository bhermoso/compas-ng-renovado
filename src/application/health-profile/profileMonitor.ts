import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";
import { latestSnapshot } from "../territorial-statistics/snapshots";
import { diagnoseProfileMaintenance } from "./profileFreshness";
import { parseProfileStructure } from "./profileStructure";
import { pendingProposals } from "./profileChoices";
import { findUnpublishedValueConflicts } from "./profileCustodyAudit";

const key = (o: TerritorialStatisticsSnapshot["observations"][number]) => JSON.stringify([o.indicatorId,o.level,o.territoryCode,o.period,o.unit,o.sourceId,o.seriesCode??""]);
export function compareMonitorSources(saved: TerritorialStatisticsSnapshot|undefined, fresh: TerritorialStatisticsSnapshot|undefined): "changed"|"same"|"incomplete" {
 if(!saved||!fresh||saved.municipalityId!==fresh.municipalityId||saved.ineCode!==fresh.ineCode||fresh.retrievedAt<saved.retrievedAt)return "incomplete";
 const before=new Map(saved.observations.map(o=>[key(o),o.value]));
 const after=new Map(fresh.observations.map(o=>[key(o),o.value]));
 if(fresh.observations.some(o=>o.value!==null&&before.get(key(o))!==o.value))return "changed";
 if(fresh.failures.length||!fresh.observations.length||saved.catalogVersion!==fresh.catalogVersion||[...before].some(([k,v])=>v!==null&&after.get(k)!==v))return "incomplete";
 return "same";
}
export function monitorWorkspace(ws:MunicipalityWorkspace, workspaceRevision:string, fresh:TerritorialStatisticsSnapshot|undefined, checkedAt:string, previous?:{evidenceFingerprint?:string;profileId?:string}, evidenceFingerprint?:string){
 const library=ws.externalProfileLibrary??{profiles:[],attachments:[]};
 const p=library.profiles.find(p=>p.id===library.activeId&&!p.archivedAt);
 const saved=latestSnapshot(ws.territorialStatistics);
 const sourceState=compareMonitorSources(saved,fresh);
 const d=diagnoseProfileMaintenance(library,ws.territorialStatistics,fresh,sourceState);
 const structure=p?parseProfileStructure(p.text):undefined;
 const reviewIssues:string[]=[];
 if(p){
   const sections=structure?.sections??[];
   const pages=sections.filter(s=>/ en datos$|^(Contexto y población|Ejes de desigualdad|Condiciones de vida|Servicios|Salud y bienestar)$/i.test(s.title));
   if(pages.length!==6)reviewIssues.push("Seis páginas de datos no reconocidas inequívocamente.");
   const body=sections.filter(s=>/^[1-7]\.\s/.test(s.title));
   if(new Set(body.map(s=>s.title[0])).size!==7)reviewIssues.push("Siete apartados no reconocidos inequívocamente.");
   if(!structure?.conclusions.length||!structure.recommendations.length)reviewIssues.push("Conclusiones o recomendaciones no reconocidas.");
   if(p.status==="validated"&&pendingProposals(p).length)reviewIssues.push("Propuestas sin elección en revisión validada.");
   if(p.attachmentIds.some(id=>!library.attachments.some(a=>a.id===id)))reviewIssues.push("Referencias a originales ausentes.");
   if(findUnpublishedValueConflicts(p.text).length)reviewIssues.push("Posible contradicción sobre valores no publicados.");
   if(!ws.healthReport)reviewIssues.push("No consta Informe de Salud.");
   if(!ws.thematicPrioritisationStudy&&!ws.thematicPrioritisation&&!["ibseStudy","dukeStudy","predimedStudy","sf12Study","suenoStudy","cageStudy","auditcStudy","ipaqStudy","ghq12Study","phq9Study","psqiStudy","fagerstromStudy","sbqStudy"].some(k=>Boolean(ws[k as keyof MunicipalityWorkspace])))reviewIssues.push("N+1: comprobar estudios, activos o participación; cobertura automática parcial.");
 }
 const evidenceChanged=!!(previous?.evidenceFingerprint&&evidenceFingerprint&&previous.evidenceFingerprint!==evidenceFingerprint);
 // Un cambio documental es una señal, no prueba que el contenido no esté incorporado.
 const state=!p?"no-profile":d.state==="review"||reviewIssues.length||evidenceChanged?"review":"partial";
 return {schema:"compas-profile-monitor/v1",checkedAt,workspaceRevision,profileId:p?.id??"",profileStatus:p?.status??"none",state,sourceState,sourceFailures:fresh?.failures.length??0,savedAt:saved?.retrievedAt??"",consultedAt:fresh?.retrievedAt??"",recommended:d.recommended,provisionalChanges:d.provisionalChanges,reviewFlagCount:d.flags.length,reviewIssues,evidenceChanged,evidenceFingerprint:evidenceFingerprint??"",pendingRevisions:d.stored.pendingRevisions,coverage:"INE/IECA sin malla; estructura y custodia parciales; no certifica razonamiento, fuentes no estructuradas ni salidas impresas."};
}
export type ProfileMonitorReport=ReturnType<typeof monitorWorkspace>;
