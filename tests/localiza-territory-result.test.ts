import {describe,it,expect} from "vitest";
import type {MunicipalityWorkspace} from "../src/domain/workspace";
import {localizaTerritoryScope} from "../src/application/localiza-assets/localizaTerritoryScope";
import {validateTerritorialSearch,previewTerritorialSearch} from "../src/application/localiza-assets/localizaTerritoryResult";
const now="2026-12-09T22:00:00Z";
const scope=localizaTerritoryScope({id:"m",name:"Municipio",province:"Granada",autonomousCommunity:"Andalucía",ineCode:"18913"});
const row=(id:string,nombre:string)=>({id_localiza_salud:id,nombre,url_origen:"https://localizasalud.sanidad.gob.es/maparecursos/main/ResourcesSearchDetail.action?id="+id});
const result={schema:"compas-localiza-territorial-search/v1",scope,completo:true,fallos:[],municipios:[{ineCode:"18913",name:"Municipio",searchedAt:now,expectedTotal:2,pages:[{number:1,ids:["1"]},{number:2,ids:["2"]}],registros:[row("1","Centro"),row("2","Biblioteca")]}]};
describe("Cobertura territorial declarada por el lector",()=>{
 it("exige un resultado por municipio y todas las páginas e IDs",()=>{
   expect(validateTerritorialSearch(result,scope,now).municipios[0].registros).toHaveLength(2);
   for(const input of [{...result,completo:false},{...result,municipios:[]},{...result,municipios:[{...result.municipios[0],pages:[{number:1,ids:["1"]}]}]},{...result,municipios:[{...result.municipios[0],pages:[{number:1,ids:["1"]},{number:2,ids:["1"]}]}]},{...result,scope:{...scope,filters:{identification:"si",resourceType:"all"}}}])
     expect(()=>validateTerritorialSearch(input,scope,now)).toThrow();
 });
 it("distingue un cero declarado por el lector de una búsqueda incompleta",()=>{
   const empty={...result,municipios:[{...result.municipios[0],expectedTotal:0,pages:[{number:1,ids:[]}],registros:[]}]};
   expect(()=>validateTerritorialSearch(empty,scope,now)).toThrow();
   expect(validateTerritorialSearch({...empty,municipios:[{...empty.municipios[0],zeroResultConfirmed:true}]},scope,now).municipios[0].expectedTotal).toBe(0);
 });
 it("previsualiza identidades y fichas no encontradas sin modificar el expediente",()=>{
   const workspace={municipality:{identity:{id:"m"}},repository:{municipalityId:"m",documents:[{id:"d",municipalityId:"m",kind:"localiza-salud",status:"uploaded"}]},evidenceStore:{atoms:[{id:"a",municipalityId:"m",kind:"asset",title:"Centro",content:["Centro","Descripción","Cualquiera","Mayores","Bienestar emocional","Municipio","Localidad",row("1","Centro").url_origen].join("\t"),provenance:{documentId:"d",origin:"localiza-salud"}},{id:"b",municipalityId:"m",kind:"asset",title:"Huerto",content:["Huerto","Descripción","Cualquiera","Mayores","Bienestar emocional","Municipio","Localidad",row("3","Huerto").url_origen].join("\t"),provenance:{documentId:"d",origin:"localiza-salud"}}]}} as unknown as MunicipalityWorkspace;
   const before=JSON.stringify(workspace);
   const preview=previewTerritorialSearch(workspace,result,scope,now);
   expect(preview.rows.map(r=>r.status)).toEqual(["coincide-id","nuevo-id"]);
   expect(preview.absent.map(r=>r.atomId)).toEqual(["b"]);
   expect(JSON.stringify(workspace)).toBe(before);
 });
});
