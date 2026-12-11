// Servidor: no imprimir cuerpos, IDs, tokens, textos ni valores de los expedientes.
// Vigilancia diaria y actualización automática (CONTRACT-PROFILE-UPDATER §12 y §12 bis).
import { createHash } from "node:crypto";
import type { MunicipalityWorkspace } from "../src/domain/workspace";
import { monitorWorkspace } from "../src/application/health-profile/profileMonitor";
import { retrieveTerritorialStatistics } from "../src/application/territorial-statistics/retrieveTerritorialStatistics";
import type { TerritorialStatisticsSnapshot } from "../src/domain/territorial-statistics/TerritorialStatistics";
import { latestSnapshot } from "../src/application/territorial-statistics/snapshots";
import { planAutoUpdate, shouldSaveDownload } from "../src/application/health-profile/profileAutoUpdate";

type Fields=Record<string,{stringValue?:string;integerValue?:string}>;
type Doc={name:string;fields?:Fields;updateTime?:string};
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
 if(!task){task=(async()=>{let last:unknown;for(let attempt=0;attempt<2;attempt++){try{const r=await fetch(url,{signal:AbortSignal.timeout(90000),headers:{Accept:"application/json"}});if(!r.ok)throw new Error("HTTP "+r.status);return await r.json();}catch(e){last=e;}}throw last;})();fetchCache.set(url,task);if(fetchCache.size>48)fetchCache.delete(fetchCache.keys().next().value!);}
 return task;
}
const hash=(value:unknown)=>createHash("sha256").update(JSON.stringify(value)).digest("hex");
const docName=(path:string)=>"projects/compas-98dd7/databases/(default)/documents"+path;
const now=()=>[{fieldPath:"savedAt",setToServerValue:"REQUEST_TIME"}];
/** Mismo protocolo que RemoteWorkspace: fragmentos primero; el manifiesto, al final y solo si nadie lo cambió. */
async function saveWorkspace(id:string,ws:MunicipalityWorkspace,manifest:Doc):Promise<string>{
 const raw=JSON.stringify(ws);const size=180000;const chunks:string[]=[];
 for(let i=0;i<raw.length;i+=size)chunks.push(raw.slice(i,i+size));
 if(!chunks.length||chunks.length>400)throw new Error("Workspace size");
 const snap=Date.now()+"-"+crypto.randomUUID();const base="/relas_scopes/"+segment(id);
 for(let i=0;i<chunks.length;i+=8){
  const writes=chunks.slice(i,i+8).map((content,k)=>({update:{name:docName(base+"/workspace_versions/"+snap+"/chunks/"+String(i+k).padStart(6,"0")),fields:{index:{integerValue:String(i+k)},content:{stringValue:content},savedBy:{stringValue:MONITOR}}},updateTransforms:now()}));
  await request(":commit",{method:"POST",body:JSON.stringify({writes})});
 }
 const fields={schema:{stringValue:"compas-workspace-chunks/v1"},municipalityId:{stringValue:id},snapshotId:{stringValue:snap},chunkCount:{integerValue:String(chunks.length)},characterLength:{integerValue:String(raw.length)},workspaceUpdatedAt:{stringValue:ws.updatedAt},savedBy:{stringValue:MONITOR}};
 // La condición de fecha de actualización rechaza el guardado si otro equipo guardó entretanto.
 await request(":commit",{method:"POST",body:JSON.stringify({writes:[{update:{name:docName(base+"/workspace/current"),fields},updateTransforms:now(),currentDocument:{updateTime:manifest.updateTime}}]})});
 return snap;
}
const MONITOR="compas-profile-monitor";
/** Hora de Madrid. La vigilancia solo escribe en los expedientes de madrugada, cuando nadie los tiene abiertos. */
const madridHour=(d:Date)=>Number(new Intl.DateTimeFormat("es-ES",{timeZone:"Europe/Madrid",hour:"2-digit",hourCycle:"h23"}).format(d));
const WRITE_WINDOW_END=7;
const writeAllowed=()=>process.env.COMPAS_MONITOR_FORCE_WRITE==="true"||madridHour(new Date())<WRITE_WINDOW_END;
async function run(){
 if(!token)throw new Error("Credencial de monitor ausente.");
 const scopes=await list("/relas_scopes");const deleted=new Set((await list("/compas_deleted_scopes")).map(d=>d.name.split("/").at(-1)));
 let checked=0,failed=0,skipped=0,updated=0;
 // Tres expedientes a la vez: la pasada cabe holgada en la hora que dura el token del monitor.
 const processScope=async(scope:Doc)=>{
  const id=scope.name.split("/").at(-1)!;
  if(deleted.has(id)||field(scope,"type")!=="municipio"){skipped++;return;}
  const base="/relas_scopes/"+segment(id);
  try{
   const manifest=await request(base+"/workspace/current") as Doc|null;
   if(!manifest){skipped++;return;}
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
   // Actualización automática (CONTRACT-PROFILE-UPDATER §12 bis): descarga completa y revisión en borrador.
   let auto:{actions:string[];savedDownload:boolean;revisionTitle?:string}|undefined;
   let reportWs=ws,reportRevision=revision;
   if(process.env.COMPAS_MONITOR_AUTO_UPDATE!=="false"&&!writeAllowed()){
    auto={actions:["Fuera del horario de escritura (00:00-07:00, hora de Madrid): se comprueba, pero no se guarda nada en el expediente."],savedDownload:false};
   }else if(process.env.COMPAS_MONITOR_AUTO_UPDATE!=="false"){
    let candidate=fresh;
    const kept=latestSnapshot(ws.territorialStatistics);
    // La consulta diaria va sin malla: para decidir se da por buena la malla guardada; si hay que guardar, se descarga entera.
    if(fresh&&code&&shouldSaveDownload(kept,{...fresh,grid:kept?.grid},code,id)===true){
     // Lo que se guarda lleva la malla, como una descarga hecha desde Diagnóstico.
     try{candidate=await retrieveTerritorialStatistics({municipalityId:id,municipalityName:identity.name,ineCode:code,fetchJson:official,retrievedBy:"Vigilancia programada de COMPÁS"});}catch{candidate=undefined;}
    }
    const plan=planAutoUpdate(ws,candidate,new Date(),()=>crypto.randomUUID());
    auto={actions:plan.actions,savedDownload:false};
    if(plan.workspace){
     const latest=await request(base+"/workspace/current") as Doc|null;
     if(!latest||field(latest,"snapshotId")!==revision||await request("/compas_deleted_scopes/"+segment(id))){skipped++;return;}
     reportRevision=await saveWorkspace(id,plan.workspace,latest);
     reportWs=plan.workspace;
     auto={actions:plan.actions,savedDownload:plan.savedDownload,revisionTitle:plan.revisionTitle};
     if(plan.savedDownload&&candidate)fresh=candidate;
     updated++;
    }
   }
   const prior=await request(base+"/profile_monitor/current") as Doc|null;
   const old=prior?JSON.parse(field(prior,"report")??"{}"):undefined;
   const fingerprint=hash({repository:reportWs.repository,evidence:reportWs.evidenceStore,healthReport:reportWs.healthReport,originals:reportWs.documentOriginals?.map(o=>hash(o))});
   const report={...monitorWorkspace(reportWs,reportRevision,fresh,new Date().toISOString(),old,fingerprint),...(auto?{autoUpdate:auto}:{})};
   const current=await request(base+"/workspace/current") as Doc|null;
   if(!current||field(current,"snapshotId")!==reportRevision||await request("/compas_deleted_scopes/"+segment(id))){skipped++;return;}
   // Informe derivado. El expediente solo se escribe arriba, con la actualización automática.
   await request(base+"/profile_monitor/current",{method:"PATCH",body:JSON.stringify({fields:{report:{stringValue:JSON.stringify(report)},checkedAt:{stringValue:report.checkedAt},workspaceRevision:{stringValue:reportRevision}}})});
   checked++;
  }catch{failed++;}
 };
 const queue=[...scopes];
 await Promise.all(Array.from({length:Math.min(3,queue.length)},async()=>{for(let scope=queue.shift();scope;scope=queue.shift())await processScope(scope);}));
 console.log("Monitor: "+checked+" comprobados; "+updated+" actualizados; "+skipped+" omitidos; "+failed+" incidencias.");
 if(failed)process.exitCode=1;
}
run().catch(()=>{console.error("No se pudo ejecutar el monitor de perfiles.");process.exitCode=1;});
