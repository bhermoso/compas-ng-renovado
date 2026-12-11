import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { AssetParticipationCheck } from "../../domain/repository";
import { localizaResourceId, recordParticipationCheck } from "./localizaAssetRecord";
import { profileAssetCapacity } from "./profileAssetCapacity";
import type { DetailActivity, DetailParticipation } from "./localizaDetailText";

type Row={id_localiza_salud:string;url_origen:string;nombre:string;consultado_en:string;identificacion_participativa:DetailParticipation;actividades:DetailActivity[]};
type Input=Omit<AssetParticipationCheck,"declaredAt">;
export interface ParticipationBatchPreviewRow { row: Row; estadoAnterior?: DetailParticipation; motivo: string; input?: Input }
const isObject=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const isStatus=(v:unknown):v is DetailParticipation=>v==="si"||v==="no"||v==="no-consta";
const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim();

export function previewParticipationBatch(workspace:MunicipalityWorkspace,raw:unknown,author:string,now=new Date().toISOString()){
 if(!isObject(raw)||raw.schema!=="compas-localiza-cotejo/v1"||!Array.isArray(raw.registros)||!Array.isArray(raw.fallos)||
    raw.registros.length>1000||raw.completo!==true||raw.fallos.length||raw.solicitados!==raw.registros.length)
   throw new Error("El cotejo es incompleto o no tiene el formato reconocido. No se aplica ningún cambio.");
 const rows:Row[]=raw.registros.map((r:unknown)=>{
  if(!isObject(r)||typeof r.id_localiza_salud!=="string"||typeof r.url_origen!=="string"||
     localizaResourceId(r.url_origen)!==r.id_localiza_salud||typeof r.nombre!=="string"||!r.nombre.trim()||
     typeof r.consultado_en!=="string"||!Number.isFinite(Date.parse(r.consultado_en))||Date.parse(r.consultado_en)>Date.parse(now)||
     !isStatus(r.identificacion_participativa)||!Array.isArray(r.actividades)||r.actividades.length>1000)
      throw new Error("Hay una ficha con identidad, fecha o estatuto no válido.");
  const actividades=r.actividades.map((a:unknown,i:number)=>{
    if(!isObject(a)||typeof a.nombre!=="string"||!a.nombre.trim()||!isStatus(a.identificacion_participativa)||a.orden_en_ficha!==i+1)
      throw new Error("Actividad sin nombre, estatuto o posición válidos.");
    return {nombre:a.nombre,identificacion_participativa:a.identificacion_participativa,orden_en_ficha:i+1};
  });
  return {id_localiza_salud:r.id_localiza_salud,url_origen:r.url_origen,nombre:r.nombre,consultado_en:r.consultado_en,identificacion_participativa:r.identificacion_participativa,actividades};
 });
 if(new Set(rows.map(r=>r.id_localiza_salud)).size!==rows.length)throw new Error("El lote contiene identificadores repetidos.");
 const records=profileAssetCapacity(workspace).records;
 const results=rows.map<ParticipationBatchPreviewRow>(row=>{
  const matches=records.filter(r=>localizaResourceId(r.cotejoParticipativo?.sourceUrl??r.enlace)===row.id_localiza_salud);
  const base={row,estadoAnterior:matches.length===1?matches[0].identificacionParticipativa:undefined};
  if(matches.length!==1)return {...base,motivo:matches.length?"ID ambiguo en el expediente":"No localizado en este expediente"};
  const r=matches[0];
  if(!r.documentId||norm(r.nombre)!==norm(row.nombre))return {...base,motivo:"Identidad documental o nombre a cotejar"};
  const checkedOn=new Date(row.consultado_en).toISOString().slice(0,10);
  if(r.cotejoParticipativo&&r.cotejoParticipativo.checkedOn>=checkedOn)return {...base,motivo:"Ya consta un cotejo de la misma fecha o posterior; revisar manualmente"};
  if(row.identificacion_participativa==="no-consta"&&r.identificacionParticipativa!=="no-consta")return {...base,motivo:"No consta en la consulta: se conserva el valor anterior"};
  const input:Input={atomId:r.atomId,documentId:r.documentId,sourceUrl:row.url_origen,value:row.identificacion_participativa,
    checkedOn,declaredBy:author,metodo:"lectura-ficha-publica",actividades:row.actividades};
  return {...base,motivo:"Coincidencia exacta de ficha",input};
 });
 return results;
}

export function applyParticipationBatch(workspace:MunicipalityWorkspace,raw:unknown,author:string,now=new Date().toISOString()){
 if(!author.trim())throw new Error("Hace falta autoría para incorporar los cotejos.");
 const preview=previewParticipationBatch(workspace,raw,author,now);
 let repository=workspace.repository;
 let count=0;
 for(const row of preview){
   if(!row.input)continue;
   repository=recordParticipationCheck(repository,workspace.evidenceStore.atoms,row.input,now);
   count++;
 }
 if(!count)throw new Error("No hay cotejos nuevos con identidad inequívoca.");
 return {...workspace,repository,updatedAt:now};
}
