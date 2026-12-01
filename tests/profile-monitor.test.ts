import {describe,it,expect} from "vitest";
import {compareMonitorSources,monitorWorkspace,parseMonitorReport} from "../src/application/health-profile/profileMonitor";
import type {MunicipalityWorkspace} from "../src/domain/workspace";
import type {TerritorialStatisticsSnapshot} from "../src/domain/territorial-statistics/TerritorialStatistics";
const snap=(value:number|null,extra:Partial<TerritorialStatisticsSnapshot>={}):TerritorialStatisticsSnapshot=>({schema:"compas-territorial-statistics/v1",id:"x",municipalityId:"test",municipalityName:"Test",ineCode:"18022",retrievedAt:"2026-11-30T00:00:00Z",catalogVersion:"1",sources:[],observations:[{indicatorId:"a",label:"a",territoryCode:"18022",territoryName:"Test",level:"municipio",period:"2025",value,literal:String(value),unit:"%",sourceId:"s"}],failures:[],...extra});
const ws={municipality:{identity:{id:"test"}},repository:{documents:[]},externalProfileLibrary:{profiles:[],attachments:[]},territorialStatistics:[snap(10)]} as unknown as MunicipalityWorkspace;
describe("vigilancia de perfiles",()=>{
 it("distingue novedad, igualdad parcial e incidencia",()=>{
  expect(compareMonitorSources(snap(10),snap(10))).toBe("same");
  expect(compareMonitorSources(snap(10),snap(11))).toBe("changed");
  expect(compareMonitorSources(snap(10),snap(null))).toBe("incomplete");
  expect(compareMonitorSources(snap(10),snap(10,{failures:[{scope:"s",message:"error"}]}))).toBe("incomplete");
  expect(compareMonitorSources(snap(10),snap(10,{municipalityId:"other"}))).toBe("incomplete");
 });
 it("no modifica el expediente ni declara un perfil inexistente vigente",()=>{
  const before=JSON.stringify(ws);const report=monitorWorkspace(ws,"rev",snap(11),"2026-11-30T00:00:00Z");
  expect(report.state).toBe("no-profile");expect(report.sourceState).toBe("changed");expect(report.workspaceRevision).toBe("rev");expect(JSON.stringify(ws)).toBe(before);
  expect(parseMonitorReport(JSON.stringify(report))).toEqual(report);
  expect(parseMonitorReport("{}")).toBeUndefined();
  expect(parseMonitorReport(JSON.stringify({...report,checkedAt:"invalid"}))).toBeUndefined();
 });
 it("detecta cambios documentales y conserva aviso entre lecturas de la misma revisión",()=>{
  const p=monitorWorkspace(ws,"r1",undefined,"2026-11-30T00:00:00Z",undefined,"a");
  const q=monitorWorkspace(ws,"r2",undefined,"2026-11-30T00:00:00Z",p,"b");
  expect(q.evidenceChanged).toBe(true);
  expect(monitorWorkspace(ws,"r2",undefined,"2026-11-30T00:00:00Z",q,"b").evidenceChanged).toBe(true);
 });
});
