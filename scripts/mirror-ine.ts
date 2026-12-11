/**
 * Copia publicada de las respuestas del INE (véase src/application/territorial-statistics/ineMirror.ts).
 * Uso: npx vite build --config vite.ine-mirror.config.ts && node dist-ine-mirror/mirror-ine.js <directorio de salida> [provincias separadas por comas]
 * Repite, desde el servidor, las mismas peticiones al INE que hace COMPÁS para cada
 * provincia andaluza. No consulta el IECA, que sí admite la consulta desde el navegador.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  ANDALUSIAN_PROVINCES, INE_BASE, INE_MIRROR_MANIFEST, PROVINCE_CODES, findAndalusianIneCodes, ineMirrorKey,
  retrieveTerritorialStatistics, type IneMirrorManifest,
} from "../src/application/territorial-statistics";

const out = process.argv[2] ?? "dist/data/ine";
const provinces = (process.argv[3] ?? process.env.COMPAS_INE_MIRROR_PROVINCES ?? ANDALUSIAN_PROVINCES.join(",")).split(",").map(p => p.trim()).filter(Boolean);
mkdirSync(out, { recursive: true });

const files: Record<string, string> = {};
const failures: IneMirrorManifest["failures"] = [];
let bytes = 0;

async function ine(url: string): Promise<unknown> {
  const key = ineMirrorKey(url);
  if (files[key]) return JSON.parse((await import("node:fs")).readFileSync(join(out, key), "utf8"));
  let last: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(120_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      const data = JSON.parse(text);
      writeFileSync(join(out, key), text);
      files[key] = url;
      bytes += text.length;
      return data;
    } catch (error) {
      last = error;
      await new Promise(r => setTimeout(r, 2000 * attempt));
    }
  }
  failures.push({ url, message: last instanceof Error ? last.message : String(last) });
  throw last;
}

const fetchJson = async (url: string) => {
  if (!url.startsWith(INE_BASE)) throw new Error("Fuera de la copia: solo se copian las peticiones del INE.");
  return ine(url);
};

const provinceName = Object.fromEntries(Object.entries(PROVINCE_CODES).map(([name, code]) => [code, name]));
for (const province of provinces) {
  const started = Date.now();
  await retrieveTerritorialStatistics({ municipalityId: "copia-ine", municipalityName: "copia-ine", ineCode: `${province}000`, fetchJson, includeGrid: false })
    .catch(error => failures.push({ url: `provincia ${province}`, message: String(error) }));
  await findAndalusianIneCodes("copia-ine", provinceName[province], fetchJson)
    .catch(error => failures.push({ url: `municipios ${province}`, message: String(error) }));
  console.log(`Provincia ${province}: ${Object.keys(files).length} ficheros, ${(bytes / 1e6).toFixed(1)} MB acumulados, ${((Date.now() - started) / 1000).toFixed(0)} s`);
}

const manifest: IneMirrorManifest = { schema: "compas-ine-mirror/v1", retrievedAt: new Date().toISOString(), provinces, files, failures };
writeFileSync(join(out, INE_MIRROR_MANIFEST), JSON.stringify(manifest, null, 1));
console.log(`Copia del INE: ${Object.keys(files).length} ficheros, ${(bytes / 1e6).toFixed(1)} MB, ${failures.length} fallos.`);
for (const f of failures) console.log(`  fallo · ${f.url}: ${f.message}`);
if (!Object.keys(files).length) process.exitCode = 1;
