import {describe,it,expect} from "vitest";
import {buildSharedExternalBrief,externalBriefContracts} from "../src/application/health-profile/profileExternalBrief";
import {externalProfileFixture} from "./helpers/externalProfileFixture";
import {parseTextPackage} from "../src/application/health-profile/profileTextOperations";
import {buildProfileUpdate} from "../src/application/health-profile/profileUpdater";
import type {MunicipalityWorkspace} from "../src/domain/workspace";

const now="2026-12-01T00:00:00Z";
const p=externalProfileFixture("test");
const ws={municipality:{identity:{id:"test"}},externalProfileLibrary:{profiles:[p],attachments:[],activeId:p.id},repository:{documents:[]},evidenceStore:{atoms:[],updatedAt:now}} as unknown as MunicipalityWorkspace;
describe("encargo externo compartido",()=>{
 it("incluye contratos completos, auditoría y revisión exacta sin mutación",async()=>{
  const before=JSON.stringify(ws);
  const brief=await buildSharedExternalBrief(ws,"snapshot-test","test",undefined,false,now);
  expect(brief.sourceRevision).toBe("snapshot-test");
  expect(brief.baseId).toBe(p.id);
  expect(brief.contractTexts).toEqual(externalBriefContracts);
  expect(brief.contractTexts).toHaveLength(5);
  expect(brief.contractTexts.some(c=>c.path.endsWith("CONTRACT-ASSET-CAPACITY.md"))).toBe(true);
  expect(brief.assetCapacity?.records).toEqual([]);
  expect(brief.assetCapacity?.pendingCandidates).toEqual([]);
  expect(brief.contractTexts.every(c=>c.text.length>100)).toBe(true);
  expect(brief.audit).toHaveLength(26);
  expect(brief.originalFiles).toEqual([]);
  expect(brief.returnTemplate.entries[0].baseId).toBe(p.id);
  expect(JSON.stringify(ws)).toBe(before);
 });
 it("traslada únicamente conexiones validadas y vigentes y candidatos pendientes, sin mutar el expediente",async()=>{
  const connection = {id:"c",municipalityId:"test",asset:{atomId:"a",nombre:"Centro"},target:{kind:"determinante",id:"convivencia",label:"Convivencia y soledad"},justification:"Actividad compartida",status:"validada",recordedBy:"Equipo",recordedAt:now,validatedBy:"Equipo",validatedAt:now};
  const candidate = {id:"p1",municipalityId:"test",name:"Huerto",origin:{documentId:"doc",documentTitle:"Inventario",locator:"p. 2"},status:"pendiente",history:[{status:"pendiente",by:"Equipo",at:now}]};
  const workspace={...ws,repository:{documents:[{id:"loc",kind:"localiza-salud",status:"active",title:"Localiza"},{id:"doc",kind:"other",status:"active",title:"Inventario"},{id:"old",kind:"localiza-salud",status:"archived",title:"Antiguo"}]},evidenceStore:{...ws.evidenceStore,atoms:[
   {id:"a",kind:"asset",title:"Centro",content:"Centro\tDescripción\tCualquiera\tMayores\tSalud\tMunicipio\tLocalidad\thttps://example.org",provenance:{documentId:"loc"}},
   {id:"oldAsset",kind:"asset",title:"Antiguo",content:"Antiguo\tDescripción\tCualquiera\tMayores\tSalud\tMunicipio\tLocalidad\thttps://example.org",provenance:{documentId:"old"}}
  ]},assetConnections:[connection,{...connection,id:"missing",asset:{atomId:"oldAsset",nombre:"Antiguo"}},{...connection,id:"proposed",status:"propuesta"},{...connection,id:"other",municipalityId:"other"}],assetCandidates:[candidate,{...candidate,id:"discarded",status:"descartado"},{...candidate,id:"foreign",municipalityId:"other"}]} as unknown as MunicipalityWorkspace;
  const before=JSON.stringify(workspace);
  const brief=await buildSharedExternalBrief(workspace,"snapshot-test","test",undefined,false,now);
  expect(brief.assetCapacity?.records.map(r=>r.atomId)).toEqual(["a"]);
  expect(brief.assetCapacity?.validatedConnections.map(c=>c.id)).toEqual(["c"]);
  expect(brief.assetCapacity?.validatedConnections[0]).toMatchObject({sourceDocumentId:"loc",effectStatus:"hipotesis",validatedBy:"Equipo"});
  expect(brief.assetCapacity?.unavailableValidatedConnectionCount).toBe(1);
  expect(brief.assetCapacity?.pendingCandidates.map(c=>c.id)).toEqual(["p1"]);
  expect(brief.assetCapacity?.pendingCandidates[0].origin.locator).toBe("p. 2");
  expect(brief.assetCapacity?.patterns.connected[0].target.id).toBe("convivencia");
  expect(brief.prompt).toContain("Los candidatos pendientes nunca cuentan como activos");
  expect(JSON.stringify(workspace)).toBe(before);
 });
 it("rechaza municipio ajeno y manifiesto ausente",async()=>{
  await expect(buildSharedExternalBrief(ws,"snapshot-test","otro",undefined,false,now)).rejects.toThrow();
  await expect(buildSharedExternalBrief(ws,"","test",undefined,false,now)).rejects.toThrow();
 });
 it("bloquea retorno con mismo título pero otro id",()=>{
  const pkg=parseTextPackage({schema:"compas-profile-text-package/v1",createdAt:now,author:"Equipo",note:"Prueba",entries:[{municipalityId:p.municipalityId,baseTitle:p.title,baseId:"otro",operations:[]}]});
  const result=buildProfileUpdate({library:ws.externalProfileLibrary!,kinds:["paquete-texto"],textPackage:pkg,author:"Equipo",now:new Date(now),newId:()=>"new"});
  expect(result.profile).toBeUndefined();
  expect(result.blocked).toContain("identificador");
  expect(()=>parseTextPackage({...pkg,entries:[...pkg.entries,...pkg.entries]})).toThrow();
 });
});
