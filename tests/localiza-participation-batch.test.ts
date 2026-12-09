import {describe,it,expect} from "vitest";
import type {MunicipalityWorkspace} from "../src/domain/workspace";
import {readLocalizaAssets,recordParticipationCheck} from "../src/application/localiza-assets/localizaAssetRecord";
import {previewParticipationBatch,applyParticipationBatch} from "../src/application/localiza-assets/localizaParticipationBatch";

const url="https://localizasalud.sanidad.gob.es/maparecursos/main/ResourcesSearchDetail.action?id=1234";
const now="2026-12-09T22:00:00Z";
const workspace={municipality:{identity:{id:"m"}},repository:{municipalityId:"m",documents:[{id:"d",municipalityId:"m",kind:"localiza-salud",status:"uploaded"}]},evidenceStore:{atoms:[{id:"a",municipalityId:"m",kind:"asset",title:"Centro",content:["Centro","Descripción","Cualquiera","Mayores","Bienestar emocional","Municipio","Localidad",url].join("\t"),provenance:{documentId:"d",origin:"localiza-salud"}}]}} as unknown as MunicipalityWorkspace;
const row={id_localiza_salud:"1234",url_origen:url,nombre:"Centro",consultado_en:now,identificacion_participativa:"no",actividades:[{nombre:"Taller",identificacion_participativa:"si",orden_en_ficha:1}]};
const batch={schema:"compas-localiza-cotejo/v1",solicitados:1,completo:true,fallos:[],registros:[row]};

describe("Cotejos masivos de Localiza Salud",()=>{
 it("aplica solo sobre identidad inequívoca y conserva actividades sin convertir el recurso en activo",()=>{
  const preview=previewParticipationBatch(workspace,batch,"Equipo",now);
  expect(preview[0].input?.value).toBe("no");
  const next=applyParticipationBatch(workspace,batch,"Equipo",now);
  expect(next.repository.assetParticipationChecks?.[0]).toMatchObject({value:"no",actividades:row.actividades,metodo:"lectura-ficha-publica"});
  expect(next.evidenceStore).toBe(workspace.evidenceStore);
  expect(next.repository.documents).toBe(workspace.repository.documents);
  expect(workspace.repository.assetParticipationChecks).toBeUndefined();
 });
 it("un cotejo manual posterior del recurso no borra el resultado de actividades",()=>{
  const next=applyParticipationBatch(workspace,batch,"Equipo",now);
  const repo=recordParticipationCheck(next.repository,next.evidenceStore.atoms,{atomId:"a",documentId:"d",value:"si",sourceUrl:url,checkedOn:"2026-12-10",declaredBy:"Equipo"},"2026-12-10T10:00:00Z");
  const [record]=readLocalizaAssets(next.evidenceStore.atoms,[],repo.assetParticipationChecks).records;
  expect(record.identificacionParticipativa).toBe("si");
  expect(record.actividadesCotejadas?.checkedOn).toBe("2026-12-09");
  expect(record.actividadesCotejadas?.actividades).toEqual(row.actividades);
 });
 it("no cambia coincidencias dudosas ni cotejos de la misma fecha o posteriores",()=>{
  expect(previewParticipationBatch(workspace,{...batch,registros:[{...row,nombre:"Otro centro"}]},"Equipo",now)[0].input).toBeUndefined();
  const next=applyParticipationBatch(workspace,batch,"Equipo",now);
  expect(previewParticipationBatch(next,batch,"Equipo",now)[0].input).toBeUndefined();
 });
 it("rechaza descargas incompletas, IDs inconsistentes y actividades no reconocidas",()=>{
  for(const raw of [{...batch,completo:false},{...batch,registros:[{...row,id_localiza_salud:"9999"}]},{...batch,registros:[{...row,actividades:[{...row.actividades[0],identificacion_participativa:"?"}]}]}])
   expect(()=>applyParticipationBatch(workspace,raw,"Equipo",now)).toThrow();
 });
 it("una falta de constancia en la consulta no borra el valor explícito de la fila",()=>{
  const previous={...workspace,evidenceStore:{...workspace.evidenceStore,atoms:[{...workspace.evidenceStore.atoms[0],content:workspace.evidenceStore.atoms[0].content+"\tParticipativa: Sí"}]}};
  expect(previewParticipationBatch(previous,{...batch,registros:[{...row,identificacion_participativa:"no-consta"}]},"Equipo",now)[0].input).toBeUndefined();
 });
});
