import {describe,it,expect} from "vitest";
import {auditMethodology,METHODOLOGY_VERSION} from "../src/application/health-profile/profileMethodologyAudit";
import type {ExternalHealthProfile,ExternalProfileLibrary} from "../src/domain/health-profile/ExternalHealthProfile";
import {readFileSync} from "node:fs";
import type {MunicipalityWorkspace} from "../src/domain/workspace";
import {profileAssetCapacity} from "../src/application/localiza-assets/profileAssetCapacity";
import {auditAssetCapacity} from "../src/application/health-profile/auditAssetCapacity";
const profile:ExternalHealthProfile={schema:"compas-external-profile/v1",id:"p",municipalityId:"m",title:"Perfil de prueba",period:"2026",author:"Equipo",createdAt:"2026-11-30T00:00:00Z",status:"review",summary:"",text:"",results:[],findings:[],limitations:[],areas:[],attachmentIds:[]};
const library:ExternalProfileLibrary={profiles:[profile],attachments:[],activeId:"p"};
describe("auditoría contractual",()=>{
 it("cubre todos los invariantes vigentes sin modificar el expediente",()=>{
  const contract=readFileSync("docs/contracts/CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY.md","utf8");
  const expected=[...contract.matchAll(/^\*\*(I-LHPM-\d+(?: bis| ter)?) —/gm)].map(m=>m[1]).sort();
  const before=JSON.stringify(library);
  const items=auditMethodology(profile,library);
  expect(METHODOLOGY_VERSION).toBe("3.6.0");
  expect(contract).toContain("Versión "+METHODOLOGY_VERSION+" —");
  expect(expected.length).toBe(26);
  expect(items.map(x=>x.id).sort()).toEqual(expected);
  expect(JSON.stringify(library)).toBe(before);
  expect(items.every(x=>x.article&&x.action&&x.evidence)).toBe(true);
 });
 it("no certifica páginas que el lector no reconoce",()=>{
  expect(auditMethodology(profile,library).find(x=>x.id==="I-LHPM-10")?.state).toBe("partial");
  expect(auditMethodology(profile,library).find(x=>x.id==="I-LHPM-7")?.state).toBe("technical");
 });
 it("detecta referencias a archivos ausentes",()=>{
  expect(auditMethodology({...profile,attachmentIds:["missing"]},library).find(x=>x.id==="I-LHPM-6")?.state).toBe("issue");
 });
 it("acepta las propuestas con el Perfil (v3.5.0) y solo exige autoría de las decisiones históricas",()=>{
  const p={...profile,findings:["C1. Una conclusión de prueba."]};
  expect(auditMethodology(p,library).find(x=>x.id==="I-LHPM-16")?.state).toBe("not-applicable");
  expect(auditMethodology({...p,status:"validated"},library).find(x=>x.id==="I-LHPM-16")?.state).toBe("technical");
  expect(auditMethodology({...p,status:"validated",choices:[{target:"C1",decision:"chosen",by:"",at:"x"}]} as never,library).find(x=>x.id==="I-LHPM-16")?.state).toBe("issue");
 });
});

describe("Cotejo documental de la lectura de capacidad",()=>{
 const workspace={municipality:{identity:{id:"m"}},externalProfileLibrary:library,repository:{documents:[{id:"loc",kind:"localiza-salud",status:"active",title:"Localiza"}]},evidenceStore:{atoms:[{id:"a",kind:"asset",title:"Asociación Vecinal",content:"Asociación Vecinal\tDescripción\tCualquiera\tMayores\tSalud\tMunicipio\tLocalidad\thttps://example.org",provenance:{documentId:"loc"}}]},assetConnections:[{id:"c",municipalityId:"m",asset:{atomId:"a",nombre:"Asociación Vecinal"},target:{kind:"determinante",id:"convivencia",label:"Convivencia y soledad"},justification:"Actividad compartida",status:"validada",recordedBy:"Equipo",recordedAt:"2026-12-09",validatedBy:"Equipo",validatedAt:"2026-12-09"}]} as unknown as MunicipalityWorkspace;
 const capacity=profileAssetCapacity(workspace);
 it("localiza menciones literales y señala omisiones posibles, no incumplimientos científicos",()=>{
  const result=auditAssetCapacity(profile,[
   {id:"C1",title:"Convivencia y soledad",body:["La Asociación Vecinal sostiene la convivencia."]},
   {id:"C2",title:"Convivencia y soledad",body:["Falta información sobre los apoyos."]},
   {id:"C3",title:"Vivienda",body:["No hay recursos conectados en el mapa declarado."]},
   {id:"C4",title:"Empleo y paro",body:["Se describe la situación."]},
   {id:"C5",title:"Otros asuntos",body:[]}
  ],capacity);
  expect(result.rows[0].checks[0].mentioned.map(a=>a.atomId)).toEqual(["a"]);
  expect(result.needsReview.map(r=>r.conclusionId)).toEqual(["C2","C4"]);
  expect(result.unclassified).toEqual(["C5"]);
 });
 it("usa temas de resultados explícitamente enlazados y no audita descartes de la edición validada",()=>{
  const p={...profile,status:"validated" as const,results:[{id:"r",title:"Indicador",value:"1",unit:"",source:"Fuente",page:"1",period:"2026",caution:"",topic:"convivencia",supportsConclusions:["C1"]}],choices:[{target:"C2",decision:"discarded" as const,by:"Equipo",at:"2026-12-09"}]};
  const result=auditAssetCapacity(p,[{id:"C1",title:"Apoyo social",body:[]},{id:"C2",title:"Vivienda",body:[]}],capacity);
  expect(result.rows.map(r=>r.conclusionId)).toEqual(["C1"]);
  expect(result.rows[0].checks[0].target.id).toBe("convivencia");
 });
 it("integra el punto 14 sin certificar la revisión ni aplicar fuentes actuales a una histórica",()=>{
  const before=JSON.stringify(workspace);
  const item=auditMethodology(profile,library,workspace).find(x=>x.id==="I-LHPM-14");
  expect(item?.state).toBe("partial");
  expect(item?.evidence).toContain("Conexiones validadas utilizables: 1");
  expect(auditMethodology({...profile,id:"historico"},library,workspace).find(x=>x.id==="I-LHPM-14")?.state).toBe("technical");
  expect(JSON.stringify(workspace)).toBe(before);
 });
});
