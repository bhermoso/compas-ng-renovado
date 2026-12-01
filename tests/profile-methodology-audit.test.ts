import {describe,it,expect} from "vitest";
import {auditMethodology,METHODOLOGY_VERSION} from "../src/application/health-profile/profileMethodologyAudit";
import type {ExternalHealthProfile,ExternalProfileLibrary} from "../src/domain/health-profile/ExternalHealthProfile";
import {readFileSync} from "node:fs";
const profile:ExternalHealthProfile={schema:"compas-external-profile/v1",id:"p",municipalityId:"m",title:"Perfil de prueba",period:"2026",author:"Equipo",createdAt:"2026-11-30T00:00:00Z",status:"review",summary:"",text:"",results:[],findings:[],limitations:[],areas:[],attachmentIds:[]};
const library:ExternalProfileLibrary={profiles:[profile],attachments:[],activeId:"p"};
describe("auditoría contractual",()=>{
 it("cubre todos los invariantes vigentes sin modificar el expediente",()=>{
  const contract=readFileSync("docs/contracts/CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY.md","utf8");
  const expected=[...contract.matchAll(/^\*\*(I-LHPM-\d+(?: bis| ter)?) —/gm)].map(m=>m[1]).sort();
  const before=JSON.stringify(library);
  const items=auditMethodology(profile,library);
  expect(METHODOLOGY_VERSION).toBe("3.2.0");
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
 it("distingue una propuesta pendiente en revisión y en versión validada",()=>{
  const p={...profile,findings:["C1. Una conclusión de prueba."]};
  expect(auditMethodology(p,library).find(x=>x.id==="I-LHPM-16")?.state).toBe("not-applicable");
  expect(auditMethodology({...p,status:"validated"},library).find(x=>x.id==="I-LHPM-16")?.state).toBe("issue");
 });
});
