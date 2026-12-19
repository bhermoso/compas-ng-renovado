import { describe, expect, it } from "vitest";
import { consolidateLegacySectionIncome, mergeTerritorialResults, profileCoverage } from "../src/application/territorial-statistics/revisionPackage";
import { TERRITORIAL_INDICATORS } from "../src/application/territorial-statistics/catalog";
import type { ProfileResult } from "../src/domain/health-profile/ExternalHealthProfile";
import type { TerritorialStatisticsSnapshot } from "../src/domain/territorial-statistics/TerritorialStatistics";

const section = "1812201001";
const base: ProfileResult = { id:"x", title:"Renta neta media por persona", value:"10.496,902", unit:"euros", period:"2024", source:"[RC2024] INE · Atlas de Distribución de Renta de los Hogares 2024", page:"Tabla de la renta", caution:"literal anterior", scale:"Sección censal "+section, chartValue:10496.902, supportsConclusions:["C3"] };
const legacy = {...base,id:"municipio-renta-2024-"+section+"-persona"};
const modern = {...base,id:"municipio-territorial-"+section+"-incomePerson2024", source:"INE · tabla 31025; referentes provincial y autonómico: tabla 53689", value:"10.497", chartValue:10497, supportsConclusions:["C4"]};
describe("consolidación censal trazable",()=>{
 it("conserva el registro oficial, la procedencia literal y los vínculos anteriores; es idempotente",()=>{
   const r=consolidateLegacySectionIncome([legacy,modern],"18122");
   expect(r.results).toHaveLength(1);
   expect(r.results[0]).toMatchObject({id:modern.id,value:"10.497",supportsConclusions:["C4","C3"]});
   expect(r.results[0].caution).toContain(legacy.id);
   expect(r.results[0].caution).toContain("10.496,902");
   expect(r.changes[0].kind).toBe("consolidado");
   expect(consolidateLegacySectionIncome(r.results,"18122")).toEqual({results:r.results,changes:[]});
 });
 it("no consolida otra sección, periodo, fuente o medida no publicada",()=>{
   for (const candidate of [{...modern,period:"2025"},{...modern,source:"Otra fuente"},{...modern,scale:"Sección censal 1812201002"},{...modern,value:"*",chartValue:undefined}])
     expect(consolidateLegacySectionIncome([legacy,candidate],"18122").results).toHaveLength(2);
 });
});
describe("tasa de desempleo total frente a sexo",()=>{
 it("coteja la fila total sin tocar mujeres u hombres",()=>{
  const ficha=TERRITORIAL_INDICATORS.find(f=>f.id==="ieca-tasa-desempleo-registrado")!;
  const snapshot={ineCode:"18150",observations:[{indicatorId:ficha.id,level:"municipio",territoryCode:"18150",territoryName:"Padul",period:"2025",literal:"17,4",value:17.4,sourceId:"badea"}],sources:[],retrievedAt:"2026-12-17"} as unknown as TerritorialStatisticsSnapshot;
  const row=(id:string,title:string,value:string):ProfileResult=>({id,title,value,unit:"%",period:"2025",scale:"Municipio",source:"IECA · SIMA 120971",page:"",caution:""});
  const rows=[row("paro","Tasa de desempleo registrado","17,4"),row("paro-mujeres","Tasa de desempleo registrado en mujeres","21,7"),row("paro-hombres","Tasa de desempleo registrado en hombres","13,0")];
  expect(profileCoverage(snapshot,{results:rows},[ficha])[0].status).toBe("al-dia");
  expect(mergeTerritorialResults(snapshot,rows,[ficha]).results).toEqual(rows);
 });
});
