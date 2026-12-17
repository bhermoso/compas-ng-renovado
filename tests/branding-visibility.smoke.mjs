/** Prueba visual de la cenefa real: imágenes cargadas, escala y no solapamiento.
 * Ejecutar con node tests/branding-visibility.smoke.mjs; requiere Chromium de Playwright.
 * Se puede indicar PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH y BRANDING_SCREENSHOTS.
 */
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = fileURLToPath(new URL("../node_modules/vite/bin/vite.js", import.meta.url));
const port = 5182;
const url = `http://127.0.0.1:${port}/compas-ng-renovado/tests/fixtures/branding-visibility.html`;
const files = [
  "junta-andalucia-consejeria.jpg", "distrito-sanitario.webp", "relas.jpeg",
  "esca-2026-2030.png", "centro-comprometido-violencia-genero.gif", "rasselh.jpg",
];
const cases = [
  ["home", 1440, 900], ["home", 1280, 720], ["home", 390, 844], ["home", 320, 640],
  ["diagnostico", 1280, 720], ["perfil", 1280, 720], ["plan", 1280, 720], ["plan", 390, 844],
  ["elige", 1280, 720], ["elige", 390, 844], ["presentation", 1620, 960], ["presentation", 1280, 720],
  ["redcap", 960, 720], ["redcap", 390, 844], ["closing", 1620, 960], ["closing", 1280, 720], ["meeting", 1280, 720], ["review", 1280, 720],
];
const server = spawn(process.execPath, [vite,"--host","127.0.0.1","--port",String(port),"--strictPort"], {cwd:root,stdio:"ignore"});
let browser;
try {
  for(let i=0;i<60;i++){
    try { if((await fetch(url)).ok) break; } catch {}
    if(i===59) throw new Error("Vite no arrancó");
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  browser = await chromium.launch({headless:true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? {executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH} : {}), args:["--no-sandbox"]});
  if (process.env.BRANDING_SCREENSHOTS) await mkdir(process.env.BRANDING_SCREENSHOTS,{recursive:true});
  for (const [view,width,height] of cases) {
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
    await page.goto(`${url}?view=${view}`,{waitUntil:"networkidle"});
    if(view==="closing" || view==="meeting" || view==="review"){
      const slide=page.locator(".pp-slide"); await slide.waitFor();
      const clipped=await slide.evaluate(s=>s.scrollHeight>s.clientHeight+1||s.scrollWidth>s.clientWidth+1);
      assert(!clipped,`${view} ${width}: contenido recortado`);
      const overlaps=await page.locator(".pp-cycle__step").evaluateAll(steps=>steps.some(s=>{
        const head=s.querySelector(".pp-cycle__head").getBoundingClientRect(), desc=s.querySelector(".pp-cycle__desc").getBoundingClientRect();
        return head.bottom>desc.top+1||s.scrollWidth>s.clientWidth+1;
      }));
      assert(!overlaps,`${view} ${width}: encabezados del ciclo solapados`);
      if(process.env.BRANDING_SCREENSHOTS)await page.screenshot({path:`${process.env.BRANDING_SCREENSHOTS}/${view}-${width}.png`,fullPage:true});
      console.log(`OK ${view} ${width}×${height}: presentación sin recortes`);
      await page.close(); continue;
    }
    const selector=view==="redcap"?'div[aria-label="Logotipos institucionales y de programas"] img':".ilogo-band--cover img";
    await page.locator(selector).first().waitFor();
    await page.locator(selector).evaluateAll(async images=>{ await Promise.all(images.map(image=>image.decode())); });
    const logos=await page.locator(selector).evaluateAll(images=>images.map(img=>{
      const rect=img.getBoundingClientRect();
      return { file:img.src.split("/").pop(),loaded:img.complete&&img.naturalWidth>0,rect:{x:rect.x,y:rect.y,width:rect.width,height:rect.height,right:rect.right,bottom:rect.bottom},height:img.offsetHeight,width:img.offsetWidth };
    }));
    assert.deepEqual(logos.map(l=>l.file),files,`${view} ${width}: seis logotipos en su orden`);
    for(const logo of logos) {
      assert(logo.loaded&&logo.rect.width>0&&logo.rect.height>0,`${view} ${width}: ${logo.file} no visible`);
      assert(logo.rect.x>=-1&&logo.rect.right<=width+1,`${view} ${width}: ${logo.file} recortado horizontalmente`);
    }
    const distrito=logos.find(l=>l.file==="distrito-sanitario.webp");
    assert(distrito.height>=80&&distrito.width>=80,`${view} ${width}: distrito demasiado pequeño`);
    for(let i=0;i<logos.length;i++)for(let j=i+1;j<logos.length;j++){
      const a=logos[i].rect,b=logos[j].rect;
      assert(!(a.x<b.right-.5&&a.right>b.x+.5&&a.y<b.bottom-.5&&a.bottom>b.y+.5),`${view} ${width}: logos superpuestos`);
    }
    if(view==="presentation"){
      const chain=await page.locator(".pp-chain").boundingBox();
      assert(Math.max(...logos.map(l=>l.rect.bottom))<=chain.y+1,"La cenefa invade el texto de Proceso");
    }else if(view!=="redcap"){
      const other=await page.locator(".hp-cover__brand, .hp-cover__side").evaluateAll(els=>els.map(e=>e.getBoundingClientRect().bottom));
      assert(Math.min(...logos.map(l=>l.rect.y))>=Math.max(...other)-1,`${view} ${width}: la cenefa invade los textos`);
    }
    if(view==="home"){
      const invalid=await page.locator(".hp-phase").evaluateAll(phases=>phases.some(p=>{
        const head=p.querySelector(".hp-phase__head").getBoundingClientRect(), desc=p.querySelector(".hp-phase__desc").getBoundingClientRect();
        return head.bottom>desc.top+1||p.scrollWidth>p.clientWidth+1;
      }));
      assert(!invalid,`Inicio ${width}: encabezado del ciclo recortado`);
    }
    if(view==="elige"){
      const catalogue=page.locator(".mce-select__line--catalog");
      assert.equal(await catalogue.count(),5,"Todas las líneas del catálogo deben ser accesibles");
      await catalogue.last().locator("summary").click();
      assert(await catalogue.last().evaluate(d=>d.open),"No se puede desplegar la última línea");
      assert(await catalogue.last().locator(".mce-select__indicator").count()>0,"Faltan los indicadores de la línea no preseleccionada");
      await catalogue.last().locator("summary").click();
    }
    assert(await page.evaluate(()=>document.documentElement.scrollWidth)<=width+1,`${view} ${width}: desbordamiento horizontal`);
    if(process.env.BRANDING_SCREENSHOTS)await page.screenshot({path:`${process.env.BRANDING_SCREENSHOTS}/${view}-${width}.png`,fullPage:true});
    console.log(`OK ${view} ${width}×${height}: 6 logos, Distrito ${distrito.width}×${distrito.height} px`);
    await page.close();
  }
} finally {
  await browser?.close();
  server.kill();
}
