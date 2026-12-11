import {describe,it,expect} from "vitest";
import {localizaTerritoryScope} from "../src/application/localiza-assets/localizaTerritoryScope";
import type {MunicipalityIdentity} from "../src/domain/municipality/MunicipalityContext";
const base:MunicipalityIdentity={id:"zagra",name:"Zagra",province:"Granada",autonomousCommunity:"Andalucía",ineCode:"18913"};
describe("Ámbito territorial de Localiza Salud",()=>{
 it("consulta todo el inventario municipal sin filtrar identificación participativa",()=>{
  expect(localizaTerritoryScope(base)).toMatchObject({members:[{name:"Zagra",ineCode:"18913"}],filters:{identification:"all",resourceType:"all"}});
 });
 it("conserva los municipios de la mancomunidad sin convertirla en municipio",()=>{
  const members=[{name:"Alhama de Granada",ineCode:"18013"},{name:"Cacín",ineCode:"18034"}];
  expect(localizaTerritoryScope({...base,id:"alhama-de-granada",name:"Alhama de Granada",territorialType:"mancomunidad",ineCode:undefined,memberMunicipalities:members}).members).toEqual(members);
 });
 it("no amplía un barrio al municipio entero ni inventa códigos o miembros",()=>{
  for(const identity of [{...base,territorialType:"barrio"},{...base,ineCode:undefined},{...base,territorialType:"mancomunidad"},{...base,territorialType:"mancomunidad",memberMunicipalities:[{name:"Zagra",ineCode:"18913"},{name:"Zagra",ineCode:"18913"}]}])
    expect(()=>localizaTerritoryScope(identity)).toThrow();
 });
});
