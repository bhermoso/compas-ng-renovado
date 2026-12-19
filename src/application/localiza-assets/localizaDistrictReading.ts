/**
 * Lectura de Localiza Salud para varios expedientes a la vez (decisión del responsable, 19/12/2026).
 *
 * Para cada municipio, el listado público de recursos y la ficha de cada uno, con su casilla
 * «Ha sido identificado de forma participativa» y la de cada actividad. En cada expediente:
 * 1) incorpora las fichas nuevas al inventario (con su enlace oficial y su descripción);
 * 2) registra en cada ficha el valor de la casilla (sí, no o no consta), leído de la ficha pública.
 * Un registro con la casilla marcada —recurso o actividad— es un activo; sin ella, un recurso.
 * Las fichas antiguas sin enlace se identifican por su nombre solo si es único en ambos lados.
 * No borra fichas ni declaraciones anteriores; lo que Localiza ya no lista se conserva y se informa.
 */
import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { DetailParticipation } from "./localizaDetailText";
import { localizaTerritoryScope } from "./localizaTerritoryScope";
import { applyTerritorialSearch, previewTerritorialSearch } from "./localizaTerritoryResult";
import { localizaResourceId, recordParticipationCheck } from "./localizaAssetRecord";
import { profileAssetCapacity } from "./profileAssetCapacity";

export interface DistrictReadingRecord {
  id: string;
  url: string;
  nombre: string;
  descripcion?: string;
  poblacion?: string;
  tematicas?: string;
  acceso?: string;
  consultado_en: string;
  p: DetailParticipation;
  act: { nombre: string; p: DetailParticipation; orden: number }[];
}
export interface DistrictReadingMunicipality { ineCode: string; name: string; searchedAt: string; registros: DistrictReadingRecord[] }
export interface DistrictReading { schema: "compas-localiza-distrito/v1"; municipios: DistrictReadingMunicipality[]; fallos: { ineCode: string; name: string; motivo: string }[] }

export interface DistrictReadingOutcome {
  workspace: MunicipalityWorkspace;
  added: number;
  checked: number;
  /** Recursos y actividades con la casilla marcada. */
  activos: number;
  recursos: number;
  /** Fichas del listado que no se han podido identificar en el expediente. */
  unmatched: string[];
  /** Fichas del expediente que Localiza ya no lista: se conservan. */
  absent: number;
}

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const isStatus = (v: unknown): v is DetailParticipation => v === "si" || v === "no" || v === "no-consta";

export function parseDistrictReading(raw: unknown): DistrictReading {
  const r = raw as DistrictReading;
  if (!r || r.schema !== "compas-localiza-distrito/v1" || !Array.isArray(r.municipios) || !Array.isArray(r.fallos))
    throw new Error("El archivo no es una lectura de Localiza Salud reconocida (compas-localiza-distrito/v1).");
  for (const m of r.municipios) {
    if (!/^\d{5}$/.test(m.ineCode) || typeof m.name !== "string" || !Array.isArray(m.registros) || !Number.isFinite(Date.parse(m.searchedAt)))
      throw new Error("Municipio sin código, nombre o fecha de consulta.");
    for (const x of m.registros) {
      if (!/^\d+$/.test(x.id) || localizaResourceId(x.url) !== x.id || !x.nombre?.trim() || !isStatus(x.p) || !Array.isArray(x.act) ||
          !Number.isFinite(Date.parse(x.consultado_en)) || x.act.some(a => !a.nombre?.trim() || !isStatus(a.p)))
        throw new Error(`Ficha sin identidad o casilla reconocible en ${m.name}.`);
    }
  }
  return r;
}

export function applyDistrictReading(workspace: MunicipalityWorkspace, reading: DistrictReading, author: string, now = new Date().toISOString()): DistrictReadingOutcome {
  if (!author.trim()) throw new Error("Hace falta autoría para registrar la lectura.");
  const scope = localizaTerritoryScope(workspace.municipality.identity);
  const data = scope.members.map(member => {
    const failed = reading.fallos.find(f => f.ineCode === member.ineCode);
    if (failed) throw new Error(`La consulta de ${member.name} falló: ${failed.motivo}`);
    const found = reading.municipios.filter(m => m.ineCode === member.ineCode);
    if (found.length !== 1) throw new Error(`La lectura no incluye ${member.name}.`);
    return { member, reading: found[0] };
  });
  const raw = {
    schema: "compas-localiza-territorial-search/v1", scope, completo: true, fallos: [],
    municipios: data.map(({ member, reading: m }) => ({
      ineCode: member.ineCode, name: member.name, searchedAt: m.searchedAt, expectedTotal: m.registros.length,
      ...(m.registros.length === 0 ? { zeroResultConfirmed: true } : {}),
      pages: [{ number: 1, ids: m.registros.map(x => x.id) }],
      registros: m.registros.map(x => ({ id_localiza_salud: x.id, nombre: x.nombre, url_origen: x.url })),
    })),
  };
  let ws = workspace;
  const preview = previewTerritorialSearch(ws, raw, scope, now);
  const additions = preview.rows.filter(row => row.status === "nuevo-id").map(row => row.id_localiza_salud);
  let added = 0;
  if (additions.length) {
    const before = new Set(ws.evidenceStore.atoms.map(a => a.id));
    ws = applyTerritorialSearch(ws, raw, scope, author, additions, now);
    // La descripción, el acceso, la población y las temáticas del listado completan la ficha incorporada.
    const byId = new Map(data.flatMap(d => d.reading.registros.map(x => [x.id, x] as const)));
    const clean = (v?: string) => (v ?? "").replace(/[\t\n\r]+/g, " ").replace(/\s+/g, " ").trim();
    ws = { ...ws, evidenceStore: { ...ws.evidenceStore, atoms: ws.evidenceStore.atoms.map(a => {
      if (before.has(a.id)) return a;
      const cells = a.content.split("\t");
      const x = byId.get(localizaResourceId(cells[7] ?? "") ?? "");
      if (!x) return a;
      added++;
      return { ...a, content: [cells[0], clean(x.descripcion), clean(x.acceso), clean(x.poblacion), clean(x.tematicas), cells[5], cells[6] ?? "", cells[7]].join("\t") };
    }) } };
  }
  // Casilla participativa de cada ficha.
  const records = profileAssetCapacity(ws).records;
  const incoming = data.flatMap(d => d.reading.registros);
  const unmatched: string[] = [];
  let checked = 0;
  let repository = ws.repository;
  for (const x of incoming) {
    const byLink = records.filter(r => localizaResourceId(r.cotejoParticipativo?.sourceUrl ?? r.enlace) === x.id);
    const byName = byLink.length ? [] : records.filter(r => !localizaResourceId(r.cotejoParticipativo?.sourceUrl ?? r.enlace) && norm(r.nombre) === norm(x.nombre));
    const nameUnique = incoming.filter(y => norm(y.nombre) === norm(x.nombre)).length === 1;
    // Con nombres repetidos (dos fichas «GRAFA»), decide la descripción si es única en ambos lados.
    const sameText = (a?: string, b?: string) => !!a && !!b && norm(a) === norm(b);
    const byDescription = byName.length > 1 || !nameUnique
      ? byName.filter(r => sameText(r.descripcion, x.descripcion)) : [];
    const descriptionUnique = incoming.filter(y => norm(y.nombre) === norm(x.nombre) && sameText(y.descripcion, x.descripcion)).length === 1;
    const target = byLink.length === 1 ? byLink[0] : byName.length === 1 && nameUnique ? byName[0]
      : byDescription.length === 1 && descriptionUnique ? byDescription[0] : undefined;
    if (!target?.documentId) { unmatched.push(x.nombre); continue; }
    const checkedOn = new Date(x.consultado_en).toISOString().slice(0, 10);
    const prev = target.cotejoParticipativo;
    const actividades = x.act.map((a, i) => ({ nombre: a.nombre, identificacion_participativa: a.p, orden_en_ficha: i + 1 }));
    if (prev && prev.checkedOn >= checkedOn && prev.value === x.p && JSON.stringify(prev.actividades ?? []) === JSON.stringify(actividades)) continue;
    repository = recordParticipationCheck(repository, ws.evidenceStore.atoms, {
      atomId: target.atomId, documentId: target.documentId, sourceUrl: x.url, value: x.p, checkedOn,
      declaredBy: author.trim(), metodo: "lectura-ficha-publica", actividades,
    }, now);
    checked++;
  }
  ws = { ...ws, repository, updatedAt: now };
  const activos = incoming.filter(x => x.p === "si").length + incoming.reduce((n, x) => n + x.act.filter(a => a.p === "si").length, 0);
  const recursos = incoming.filter(x => x.p !== "si").length;
  return { workspace: ws, added, checked, activos, recursos, unmatched, absent: preview.absent.length };
}
