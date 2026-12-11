// Lee la misma respuesta JSON que «Mostrar listado» en Localiza Salud.
import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";

const ENDPOINT = "https://localizasalud.sanidad.gob.es/maparecursos/main/ResourcesSearchJSON.action";
const PROVINCES = new Map([
  ["Almería", "3"], ["Cádiz", "13"], ["Córdoba", "18"], ["Granada", "23"],
  ["Huelva", "25"], ["Jaén", "27"], ["Málaga", "32"], ["Sevilla", "44"],
]);
const PAGE_SIZE = 100; // Tamaño inicial de DataTables en el listado público.
const { values } = parseArgs({ options: { input: { type: "string" }, out: { type: "string" } } });
if (!values.input || !values.out) throw Error("Indica --input localiza-ambito.json y --out resultado.json.");
const scope = JSON.parse(await readFile(values.input, "utf8"));
const province = PROVINCES.get(scope.province);
if (scope.schema !== "compas-localiza-territorio/v1" || scope.autonomousCommunity !== "Andalucía"
    || !province || !scope.expediente?.id || !Array.isArray(scope.members) || !scope.members.length
    || scope.members.some(member => typeof member?.name !== "string" || !member.name.trim() || !/^\d{5}$/.test(member.ineCode))
    || new Set(scope.members.map(member => member.ineCode)).size !== scope.members.length
    || scope.filters?.identification !== "all" || scope.filters?.resourceType !== "all") {
  throw Error("El archivo no acredita un ámbito municipal o mancomunado de Andalucía.");
}

function normalize(name) {
  return String(name ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
}

async function readMunicipality(member) {
  const form = new FormData();
  const fields = {
    submitFlagSearch: "completeForm", recAct: "1", recActValue: "1",
    town: member.name, province, region: "1",
    factor: "", population: "", actividadCentroValue: "", participativaValue: "",
    activityField: "", free: "", gender: "", direction: "",
    __multiselect_factor: "", __multiselect_population: "",
  };
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  const response = await fetch(ENDPOINT, {
    method: "POST", body: form, redirect: "error", signal: AbortSignal.timeout(60000),
  });
  if (!response.ok) throw Error("Respuesta HTTP " + response.status);
  const payload = await response.json();
  const results = Array.isArray(payload) ? payload.filter(entry => Array.isArray(entry?.listResourcesActivity)) : [];
  const result = results.length === 1 ? results[0] : null;
  if (!result || result.town !== member.name || result.province !== province || result.region !== "1"
      || result.recActValue !== "1" || result.submitFlagSearch !== "completeForm"
      || !Array.isArray(result.actionErrors) || result.actionErrors.length
      || Object.keys(result.fieldErrors ?? {}).length || Object.keys(result.formErrors ?? {}).length
      || !Array.isArray(result.listResourcesActivity) || result.listResourcesActivity.length > 10000) {
    throw Error("La respuesta no acredita el listado completo para los filtros solicitados.");
  }
  const registros = result.listResourcesActivity.map(row => {
    const url = new URL(row.urlGlobalSearch, ENDPOINT);
    const id = url.searchParams.get("id");
    if (normalize(row.town) !== normalize(member.name) || normalize(row.province) !== normalize(scope.province)
        || url.origin !== new URL(ENDPOINT).origin || url.pathname !== "/maparecursos/main/ResourcesSearchDetail.action"
        || !id || !/^\d+$/.test(id) || url.searchParams.getAll("id").length !== 1
        || typeof row.name !== "string" || !row.name.trim()) {
      throw Error("El listado contiene una ficha sin identidad o ámbito verificable.");
    }
    return { id_localiza_salud: id, nombre: row.name.trim(), url_origen: url.href };
  });
  const ids = registros.map(row => row.id_localiza_salud);
  if (new Set(ids).size !== ids.length) throw Error("Hay identificadores duplicados en el listado municipal.");
  const pages = [];
  for (let offset = 0; offset < Math.max(ids.length, 1); offset += PAGE_SIZE) {
    pages.push({ number: pages.length + 1, ids: ids.slice(offset, offset + PAGE_SIZE) });
  }
  return {
    ...member, searchedAt: new Date().toISOString(), expectedTotal: registros.length,
    ...(registros.length === 0 ? { zeroResultConfirmed: true } : {}), pages, registros,
  };
}

const municipios = [];
const fallos = [];
for (const member of scope.members) {
  try {
    municipios.push(await readMunicipality(member));
  } catch (error) {
    fallos.push({ ineCode: member.ineCode, motivo: error.message });
  }
}
await writeFile(values.out, JSON.stringify({
  schema: "compas-localiza-territorial-search/v1", scope,
  completo: fallos.length === 0, municipios, fallos,
}, null, 2) + "\n", { flag: "wx" });
console.log(JSON.stringify({ municipios: municipios.length, fichas: municipios.reduce((total, member) => total + member.expectedTotal, 0), fallos }));
if (fallos.length) process.exitCode = 2;
