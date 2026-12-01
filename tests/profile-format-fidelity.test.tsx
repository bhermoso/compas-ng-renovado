import {describe,it,expect} from "vitest";
import {renderToStaticMarkup} from "react-dom/server";
import {Packer} from "docx";
import {externalProfileFixture} from "./helpers/externalProfileFixture";
import {externalProfileDocument} from "../src/application/health-profile/externalProfileDocument";
import {externalProfilePackage,externalProfileCustodyCopy,readExternalProfilePackage} from "../src/application/health-profile/externalProfiles";
import {parseProfileStructure} from "../src/application/health-profile/profileStructure";
import {discardedPresentation} from "../src/application/health-profile/profileChoices";
import {groupResultsByTopic} from "../src/application/health-profile/profileDashboard";
import {ProfileReader} from "../src/ui/components/ProfileReader";
import {ProfileResultsDashboard} from "../src/ui/components/ProfileResultsDashboard";
import {buildPSLCDocx} from "../src/application/psl-c-export/pslcDocx";
import {extractDocxText} from "../src/application/document-ingestion/extractDocxText";
import type {ExternalHealthProfile} from "../src/domain/health-profile/ExternalHealthProfile";

const p:ExternalHealthProfile={...externalProfileFixture(),summary:"Síntesis antigua de prueba.",findings:["C1. Hallazgo antiguo de prueba."],areas:[{id:"R1",title:"Recomendación antigua de prueba.",rationale:"Conocer"}],text:["1. Punto de partida","Fuente de prueba.","2. Conclusiones","C1. Conclusión vigente de prueba.","C2. Conclusión descartada de prueba.","5. Recomendaciones del Perfil","R1. Conocer. Recomendación vigente de prueba.","Fundamento: C1.","R2. Contrastar. Recomendación descartada de prueba.","Fundamento: C2."].join("\n\n"),status:"validated",validatedBy:"Equipo",validatedAt:"2026-11-30T00:00:00Z",choices:["C1","C2","R1","R2"].map(target=>({target,decision:target.endsWith("2")?"discarded":"chosen",by:"Equipo",at:"2026-11-30T00:00:00Z"})),bindings:[{target:"C1",field:"value",literal:"10",ref:{indicatorId:"a",level:"municipio"}}],conditions:[{target:"C1",statement:"Prueba",left:{indicatorId:"a",level:"municipio"},op:">",right:{value:0}}]};
p.results=[{...p.results[1],comparison:{label:"Referencia antigua",value:1},comparisons:[{label:"Provincia",value:13000},{label:"Andalucía",value:15000}]}];
describe("fidelidad entre formatos del Perfil",()=>{
 it("mantiene comparadores y escala sin recuperar la referencia antigua",()=>{
  const text=JSON.stringify(externalProfileDocument(p,"Prueba"));
  const html=renderToStaticMarkup(<ProfileResultsDashboard profile={p} municipalityName="Prueba"/>);
  expect(text).toContain("15.000");expect(html).toContain("15.000");
  expect(text).not.toContain("Referencia antigua");expect(html).not.toContain("Referencia antigua");
  expect(groupResultsByTopic(p.results)[0].scaleByUnit["€"]).toBe(15000);
 });
 it("coteja lector, impresión y Word realmente generado en propuestas reconocidas",async()=>{
  const structure=parseProfileStructure(p.text);
  expect(structure.conclusions.map(c=>c.id)).toEqual(["C1","C2"]);
  expect(structure.recommendations.map(c=>c.id)).toEqual(["R1","R2"]);
  const {omitted,labelled}=discardedPresentation(p);
  const props={structure,title:p.title,omitted,discarded:labelled};
  const reader=renderToStaticMarkup(<ProfileReader {...props}/>);
  const print=renderToStaticMarkup(<ProfileReader {...props} printable/>);
  const data=renderToStaticMarkup(<ProfileResultsDashboard profile={p} municipalityName="Prueba" structure={structure} omitted={omitted}/>);
  const blob=await Packer.toBlob(buildPSLCDocx(externalProfileDocument(p,"Prueba")));
  const word=await extractDocxText(await blob.arrayBuffer());
  for(const output of [reader,print,data,word]){
   expect(output).toContain("Conclusión vigente de prueba");
   expect(output).toContain("Recomendación vigente de prueba");
   expect(output).not.toContain("Conclusión descartada de prueba");
   expect(output).not.toContain("Recomendación descartada de prueba");
   expect(output).not.toContain("Hallazgo antiguo de prueba");
   expect(output).not.toContain("Recomendación antigua de prueba");
  }
 });
 it("preserva vínculos y condiciones sin importar autoridad ni elecciones",()=>{
  const pkg=externalProfilePackage(p);
  const restored=readExternalProfilePackage(JSON.stringify({...pkg,choices:p.choices,status:p.status,validatedBy:p.validatedBy}),p.municipalityId);
  expect(restored.bindings).toEqual(p.bindings);expect(restored.conditions).toEqual(p.conditions);
  expect(restored).not.toHaveProperty("choices");expect(restored).not.toHaveProperty("status");
  expect(()=>readExternalProfilePackage(JSON.stringify({...pkg,bindings:[{}]}),p.municipalityId)).toThrow();
  const copy=externalProfileCustodyCopy(p,{profiles:[p],attachments:[],activeId:p.id});
  expect(copy.profile.choices).toEqual(p.choices);expect(copy.profile.text).toBe(p.text);
  expect(()=>readExternalProfilePackage(JSON.stringify(copy),p.municipalityId)).toThrow();
 });
});
