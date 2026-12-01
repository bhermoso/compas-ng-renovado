// Servidor: no imprimir cuerpos, IDs, tokens, textos ni valores de los expedientes.
import { createHash } from "node:crypto";
import type { MunicipalityWorkspace } from "../src/domain/workspace";
import { monitorWorkspace } from "../src/application/health-profile/profileMonitor";
import { retrieveTerritorialStatistics } from "../src/application/territorial-statistics/retrieveTerritorialStatistics";
import type { TerritorialStatisticsSnapshot } from "../src/domain/territorial-statistics/TerritorialStatistics";

type Fields=Record<string,{stringValue?:string;integerValue?:string}>;
type Doc={name:string;fields?:Fields};
type Reply=Doc&{documents?:Doc[];nextPageToken?:string};
const root="https://firestore.googleapis.com/v1/projects/compas-98dd7/databases/(default)/documents";
const token=process.env.COMPAS_MONITOR_TOKEN;
const field=(d:Doc,k:string)=>d.fields?.[k]?.stringValue;
const integer=(d:Doc,k:string)=>Number(d.fields?.[k]?.integerValue);
const segment=(v:string)=>encodeURIComponent(v);
async function request(path:string,init?:RequestInit):Promise<Reply|null>{
 const res=await fetch(root+path,{...init,headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},signal:AbortSignal.timeout(60000)});
 if(res.status===404&&!init)return null;
 if(!res.ok)throw new Error("Firestore HTTP "+res.status);
 return res.json();
}
async function list(path:string):Promise<Doc[]>{
 const docs:Doc[]=[];let page="";
 do{const r=await request(path+"?pageSize=20"+(page?"&pageToken="+segment(page):""));docs.push(...(r?.documents??[]));page=r?.nextPageToken??"";}while(page);
 return docs;
}
const fetchCache=new Map<string,Promise<unknown>>();
async function official(url:string):Promise<unknown>{
 let task=fetchCache.get(url);
 if(!task){task=(async()=>{const r=await fetch(url,{signal:AbortSignal.timeout(25000),headers:{Accept:"application/json"}});if(!r.ok)throw new Error("HTTP "+r.status);return r.json();})();fetchCache.set(url,task);if(fetchCache.size>48)fetchCache.delete(fetchCache.keys().next().value!);}
 return task;
}
const hash=(value:unknown)=>createHash("sha256").update(JSON.stringify(value)).digest("hex");
async function run(){
 if(!token)throw new Error("Credencial de monitor ausente.");
 const scopes=await list("/relas_scopes");const deleted=new Set((await list("/compas_deleted_scopes")).map(d=>d.name.split("/").at(-1)));
 let checked=0,failed=0,skipped=0;
 for(const scope of scopes){
  const id=scope.name.split("/").at(-1)!;
  if(deleted.has(id)||field(scope,"type")!=="municipio"){skipped++;continue;}
  const base="/relas_scopes/"+segment(id);
  try{
   const manifest=await request(base+"/workspace/current") as Doc|null;
   if(!manifest){skipped++;continue;}
   const revision=field(manifest,"snapshotId");
   const count=integer(manifest,"chunkCount");
   if(field(manifest,"schema")!=="compas-workspace-chunks/v1"||field(manifest,"municipalityId")!==id||!revision||!Number.isInteger(count)||count<1||count>400)throw new Error("Manifest invalid");
   const chunks=(await list(base+"/workspace_versions/"+segment(revision)+"/chunks")).sort((a,b)=>integer(a,"index")-integer(b,"index"));
   if(chunks.length!==count||chunks.some((c,i)=>integer(c,"index")!==i||field(c,"content")===undefined))throw new Error("Chunks invalid");
   const raw=chunks.map(c=>field(c,"content")).join("");
   if(raw.length!==integer(manifest,"characterLength"))throw new Error("Length invalid");
   const ws=JSON.parse(raw) as MunicipalityWorkspace;
   if(ws.municipality?.identity?.id!==id)throw new Error("Scope invalid");
   const identity=ws.municipality.identity;
   const code=identity.ineCode;
   let fresh:TerritorialStatisticsSnapshot|undefined;
   if(code&&/^\d{5}$/.test(code)){try{fresh=await retrieveTerritorialStatistics({municipalityId:id,municipalityName:identity.name,ineCode:code,fetchJson:official,includeGrid:false});}catch{/* Sin consulta; el informe declara cobertura parcial. */}}
   const prior=await request(base+"/profile_monitor/current") as Doc|null;
   const old=prior?JSON.parse(field(prior,"report")??"{}"):undefined;
   const fingerprint=hash({repository:ws.repository,evidence:ws.evidenceStore,healthReport:ws.healthReport,originals:ws.documentOriginals?.map(o=>hash(o))});
   const report=monitorWorkspace(ws,revision,fresh,new Date().toISOString(),old,fingerprint);
   const current=await request(base+"/workspace/current") as Doc|null;
   if(!current||field(current,"snapshotId")!==revision||await request("/compas_deleted_scopes/"+segment(id))){skipped++;continue;}
   // Solo metadatos derivados. Ninguna escritura en workspace, perfiles u originales.
   await request(base+"/profile_monitor/current",{method:"PATCH",body:JSON.stringify({fields:{report:{stringValue:JSON.stringify(report)},checkedAt:{stringValue:report.checkedAt},workspaceRevision:{stringValue:revision}}})});
   checked++;
  }catch{failed++;}
 }
 console.log("Monitor: "+checked+" comprobados; "+skipped+" omitidos; "+failed+" incidencias.");
 if(failed)process.exitCode=1;
}
run().catch(()=>{console.error("No se pudo ejecutar el monitor de perfiles.");process.exitCode=1;});
