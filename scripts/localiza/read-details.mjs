// Node 22 + Playwright Chromium. Solo lectura; no autentica, no altera Localiza ni Firebase.
// node --experimental-strip-types scripts/localiza/read-details.mjs --ids 11201,2022 --out localiza-cotejo.json
// o --input inventario.json (compas-activos-origen/v1) --out localiza-cotejo.json
import { chromium } from "playwright";
import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { parseLocalizaDetailText } from "../../src/application/localiza-assets/localizaDetailText.ts";

const {values} = parseArgs({options:{ids:{type:"string"},input:{type:"string"},out:{type:"string"}}});
if(Boolean(values.ids)===Boolean(values.input)||!values.out) throw new Error("Indica --ids o --input, y --out.");
let ids;
if(values.input){
  const inventory=JSON.parse(await readFile(values.input,"utf8"));
  if(inventory.schema!=="compas-activos-origen/v1"||!Array.isArray(inventory.registros)) throw new Error("Inventario no reconocido.");
  ids=inventory.registros.map(r=>r.id_localiza_salud);
}else ids=values.ids.split(",").map(s=>s.trim());
if(!ids.length||ids.some(id=>typeof id!=="string"||!/^\d+$/.test(id))||ids.length>1000) throw new Error("Se requieren entre 1 y 1000 identificadores numéricos.");
ids=[...new Set(ids)];
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({locale:"es-ES"});
const registros=[],fallos=[];
try{
  const page=await context.newPage();
  for(const id of ids){
    const url="https://localizasalud.sanidad.gob.es/maparecursos/main/ResourcesSearchDetail.action?id="+id;
    try{
      const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:30000});
      if(!response?.ok()) throw new Error("HTTP "+(response?.status()??"sin respuesta"));
      const actual=new URL(page.url());
      if(actual.origin!=="https://localizasalud.sanidad.gob.es"||!actual.pathname.endsWith("/ResourcesSearchDetail.action")||actual.searchParams.get("id")!==id)
        throw new Error("La respuesta no corresponde a la ficha solicitada.");
      const text=await page.locator("body").innerText({timeout:10000});
      const data=parseLocalizaDetailText(text);
      registros.push({id_localiza_salud:id,url_origen:url,consultado_en:new Date().toISOString(),...data});
    }catch(error){
      fallos.push({id_localiza_salud:id,motivo:String(error.message).slice(0,200)});
    }
    await new Promise(resolve=>setTimeout(resolve,1100));
  }
}finally{await browser.close();}
const result={schema:"compas-localiza-cotejo/v1",solicitados:ids.length,completo:fallos.length===0,registros,fallos};
// Exclusive creation: no overwriting an earlier download.
await writeFile(values.out,JSON.stringify(result,null,2)+"\n",{flag:"wx"});
console.log(JSON.stringify({solicitados:ids.length,leidos:registros.length,fallos:fallos.length,
  recurso_si:registros.filter(r=>r.identificacion_participativa==="si").length,
  recurso_no:registros.filter(r=>r.identificacion_participativa==="no").length,
  recurso_sin_constancia:registros.filter(r=>r.identificacion_participativa==="no-consta").length,
  actividades:registros.reduce((n,r)=>n+r.actividades.length,0),
  actividades_si:registros.reduce((n,r)=>n+r.actividades.filter(a=>a.identificacion_participativa==="si").length,0)}));
if(fallos.length)process.exitCode=2;
