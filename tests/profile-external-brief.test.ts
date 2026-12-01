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
  expect(brief.contractTexts).toHaveLength(4);
  expect(brief.contractTexts.every(c=>c.text.length>100)).toBe(true);
  expect(brief.audit).toHaveLength(26);
  expect(brief.originalFiles).toEqual([]);
  expect(brief.returnTemplate.entries[0].baseId).toBe(p.id);
  expect(JSON.stringify(ws)).toBe(before);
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
