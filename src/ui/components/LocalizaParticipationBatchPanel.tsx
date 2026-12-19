import {useState} from "react";
import type {MunicipalityIdentity} from "../../domain/municipality/MunicipalityContext";
import {previewTerritorialSearch} from "../../application/localiza-assets/localizaTerritoryResult";
import {localizaTerritoryScope} from "../../application/localiza-assets/localizaTerritoryScope";
import type {MunicipalityWorkspace} from "../../domain/workspace";
import {profileAssetCapacity} from "../../application/localiza-assets/profileAssetCapacity";
import {localizaResourceId,PARTICIPATION_LABELS} from "../../application/localiza-assets/localizaAssetRecord";
import {previewParticipationBatch} from "../../application/localiza-assets/localizaParticipationBatch";

export function LocalizaParticipationBatchPanel({workspace,identity,author,onApply,onRenew}:{workspace:MunicipalityWorkspace;identity?:MunicipalityIdentity;author:string;onApply?:(raw:unknown)=>void;onRenew?:(raw:unknown,reviewedIds:string[])=>Promise<void>}){
 const [raw,setRaw]=useState<unknown>(null);
 const [territorial,setTerritorial]=useState<unknown>(null);
 const [territorialMessage,setTerritorialMessage]=useState("");
 const [renewing,setRenewing]=useState(false);
 const [message,setMessage]=useState("");
 const records=profileAssetCapacity(workspace).records;
 const ids=[...new Set(records.map(r=>localizaResourceId(r.cotejoParticipativo?.sourceUrl??r.enlace)).filter((id):id is string=>!!id))];
 let preview:ReturnType<typeof previewParticipationBatch>=[];
 let error="";
 if(raw!==null){try{preview=previewParticipationBatch(workspace,raw,author);}catch(e){error=e instanceof Error?e.message:String(e);}}
 const eligible=preview.filter(r=>r.input);
 let scope:ReturnType<typeof localizaTerritoryScope>|undefined; let scopeError="";
 try{scope=localizaTerritoryScope(identity??workspace.municipality.identity);}catch(e){scopeError=e instanceof Error?e.message:String(e);}
 let territorialPreview:ReturnType<typeof previewTerritorialSearch>|undefined;
 let territorialError="";
 if(territorial!==null&&scope){try{territorialPreview=previewTerritorialSearch(workspace,territorial,scope);}catch(e){territorialError=e instanceof Error?e.message:String(e);}}
 const additions = territorialPreview?.rows.filter(row => row.status === "nuevo-id") ?? [];
 async function renewTerritorialInventory() {
   if (!onRenew || renewing) return;
   setRenewing(true);
   setTerritorialMessage("");
   try {
     await onRenew(territorial, additions.map(row => row.id_localiza_salud));
     setTerritorialMessage(`${additions.length} fichas incorporadas al inventario compartido.`);
   } catch (error) {
     setTerritorialMessage(error instanceof Error ? error.message : String(error));
   } finally {
     setRenewing(false);
   }
 }
 async function loadTerritorial(file?:File){
  setTerritorial(null);setTerritorialMessage("");if(!file)return;
  if(file.size>5*1024*1024){setTerritorialMessage("Archivo de búsqueda demasiado grande.");return;}
  try{setTerritorial(JSON.parse(await file.text()));}catch{setTerritorialMessage("No se reconoce el archivo JSON.");}
 }
 function downloadJson(value:unknown, filename:string){
  const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:"application/json"}));
  const a=document.createElement("a");a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function exportIds(){
  downloadJson({schema:"compas-activos-origen/v1",registros:ids.map(id=>({id_localiza_salud:id}))},"localiza-identificadores.json");
 }
 async function load(file?:File){
  setRaw(null);setMessage("");
  if(!file)return;
  if(file.size>5*1024*1024){setMessage("Archivo de cotejo demasiado grande.");return;}
  try{setRaw(JSON.parse(await file.text()));}catch{setMessage("No se reconoce el archivo JSON.");}
 }
 return <details className="activos-source">
  <summary>Cotejo masivo de identificación participativa</summary>
  <p>Ámbito de búsqueda territorial: {scope?scope.members.map(m=>`${m.name} (${m.ineCode})`).join("; "):scopeError}. Todos los recursos, sin filtrar identificación participativa.</p>
  {scope&&<button className="accion accion--consulta" type="button" onClick={()=>downloadJson(scope,"localiza-ambito.json")}>Exportar ámbito territorial</button>}
  <label>Resultado de búsqueda territorial (.json) <input type="file" accept=".json,application/json" onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value="";void loadTerritorial(f);}} /></label>
  {territorialMessage&&<p role="status">{territorialMessage}</p>}
  {territorialError&&<p role="alert">{territorialError}</p>}
  {territorialPreview&&<div><p>Resultado declarado completo para {territorialPreview.result.municipios.length} municipios.</p>
   <ul>{territorialPreview.result.municipios.map(m=><li key={m.ineCode}>{m.name}: {m.expectedTotal} fichas en {m.pages.length} páginas · {m.searchedAt.slice(0,10)}</li>)}</ul>
   <p>{territorialPreview.rows.filter(r=>r.status==="nuevo-id").length} IDs nuevos para el expediente; {territorialPreview.rows.filter(r=>r.status==="coincide-id").length} coincidencias inequívocas; {territorialPreview.rows.filter(r=>r.status!=="nuevo-id"&&r.status!=="coincide-id").length} para revisión.</p>
   <div className="table-wrap"><table><thead><tr><th>Municipio</th><th>Ficha</th><th>Cotejo</th></tr></thead><tbody>{territorialPreview.rows.map(r=><tr key={r.ineCode+"-"+r.id_localiza_salud}><td>{r.municipio}</td><td><a href={r.url_origen} target="_blank" rel="noreferrer">{r.nombre}</a></td><td>{r.status}</td></tr>)}</tbody></table></div>
   <p>{territorialPreview.absent.length} fichas previamente registradas no se localizaron en este listado. Se conservan. {territorialPreview.withoutKnownId} registros no tienen ID reconocible.</p>
   <p className="panel-note">La incorporación conserva las fichas anteriores. Las coincidencias dudosas quedan para cotejo y las altas se registran como recursos sin constancia participativa.</p>
   {onRenew && additions.length > 0 && <button type="button" disabled={renewing || !author.trim()} onClick={() => void renewTerritorialInventory()}>
    {renewing ? "Guardando inventario…" : `Incorporar ${additions.length} fichas nuevas`}
   </button>}
   <button className="accion accion--consulta" type="button" disabled={!territorialPreview.rows.length} onClick={()=>downloadJson({schema:"compas-activos-origen/v1",registros:[...new Set(territorialPreview.rows.map(r=>r.id_localiza_salud))].map(id=>({id_localiza_salud:id}))},"localiza-identificadores-busqueda.json")}>Exportar IDs del resultado para leer fichas</button>
  </div>}
  <p>{ids.length} identificadores oficiales reconocidos en {records.length} fichas estructuradas. El lector externo consulta los IDs y produce un archivo de cotejo. No busca nuevos recursos ni sustituye el inventario.</p>
  <button className="accion accion--consulta" type="button" disabled={!ids.length} onClick={exportIds}>Exportar identificadores para consultar</button>
  <label>Archivo de cotejo (.json) <input type="file" accept=".json,application/json" onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value="";void load(f);}} /></label>
  {error&&<p role="alert">{error}</p>}
  {preview.length>0&&<>
   <p>{eligible.length} cotejos incorporables de {preview.length} fichas consultadas. Las coincidencias dudosas y los cotejos anteriores no se modifican.</p>
   <div className="table-wrap"><table><thead><tr><th>Ficha</th><th>Consulta</th><th>Actividades</th><th>Conciliación</th></tr></thead><tbody>
   {preview.map(r=><tr key={r.row.id_localiza_salud}><td>{r.row.nombre}</td><td>{PARTICIPATION_LABELS[r.row.identificacion_participativa]}{r.estadoAnterior&&<> · Antes: {PARTICIPATION_LABELS[r.estadoAnterior]}</>}</td>
   <td>{r.row.actividades.length} · {r.row.actividades.filter(a=>a.identificacion_participativa==="si").length} identificadas participativamente</td><td>{r.motivo}</td></tr>)}</tbody></table></div>
   {onApply&&<button type="button" disabled={!eligible.length||!author.trim()} onClick={()=>{try{onApply(raw);setRaw(null);setMessage("Cotejos incorporados. Comprueba la sincronización.");}catch(e){setMessage(e instanceof Error?e.message:String(e));}}}>Incorporar {eligible.length} cotejos revisados</button>}
  </>}
  {message&&<p role="status">{message}</p>}
 </details>;
}
