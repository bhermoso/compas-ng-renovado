import { createEvidenceAtom } from "../../domain/evidence";
import { addMunicipalDocument } from "../../domain/repository";
import { currentPredecessors } from "../workspace/currentSources";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { LocalizaTerritoryScope } from "./localizaTerritoryScope";
import { localizaResourceId, parseLocalizaAssetAtom } from "./localizaAssetRecord";
import { profileAssetCapacity } from "./profileAssetCapacity";

export interface TerritorialSearchRow {
  id_localiza_salud: string;
  nombre: string;
  url_origen: string;
}
export interface TerritorialSearchMember {
  ineCode: string;
  name: string;
  searchedAt: string;
  expectedTotal: number;
  zeroResultConfirmed?: boolean;
  pages: { number: number; ids: string[] }[];
  registros: TerritorialSearchRow[];
}
export interface TerritorialSearchResult {
  schema: "compas-localiza-territorial-search/v1";
  scope: LocalizaTerritoryScope;
  completo: boolean;
  municipios: TerritorialSearchMember[];
  fallos: { ineCode: string; motivo: string }[];
}
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
const equalScope=(a:unknown,b:LocalizaTerritoryScope)=>{
  if(!obj(a)||a.schema!==b.schema||!obj(a.expediente)||a.expediente.id!==b.expediente.id||
     a.autonomousCommunity!==b.autonomousCommunity||a.province!==b.province||
     !obj(a.filters)||a.filters.identification!=="all"||a.filters.resourceType!=="all"||
     !Array.isArray(a.members)||a.members.length!==b.members.length)return false;
  return b.members.every(m=>a.members instanceof Array&&a.members.some((x:unknown)=>obj(x)&&x.ineCode===m.ineCode&&x.name===m.name));
};

/** Comprueba coherencia interna y cobertura declarada por el lector.
 * No firma ni autentica un JSON aportado por el operador. No equivale a
 * certificar la exhaustividad real de Localiza Salud. No modifica datos. */
export function validateTerritorialSearch(raw:unknown,scope:LocalizaTerritoryScope,now=new Date().toISOString()):TerritorialSearchResult {
 if(!obj(raw)||raw.schema!=="compas-localiza-territorial-search/v1"||!equalScope(raw.scope,scope)||
    raw.completo!==true||!Array.isArray(raw.fallos)||raw.fallos.length||
    !Array.isArray(raw.municipios)||raw.municipios.length!==scope.members.length)
   throw new Error("Búsqueda incompleta o de otro ámbito. No se puede conciliar.");
 const members:TerritorialSearchMember[]=scope.members.map(member=>{
   const matches=(raw.municipios as unknown[]).filter((x):x is Record<string,unknown>=>obj(x)&&x.ineCode===member.ineCode);
   if(matches.length!==1)throw new Error("Falta un municipio o se ha repetido: "+member.name);
   const m=matches[0];
   if(m.name!==member.name||typeof m.searchedAt!=="string"||!Number.isFinite(Date.parse(m.searchedAt))||Date.parse(m.searchedAt)>Date.parse(now)||
      typeof m.expectedTotal!=="number"||!Number.isSafeInteger(m.expectedTotal)||m.expectedTotal<0||m.expectedTotal>10000||
      !Array.isArray(m.pages)||!m.pages.length||m.pages.length>10000||!Array.isArray(m.registros)||m.registros.length!==m.expectedTotal||
      (m.expectedTotal===0&&m.zeroResultConfirmed!==true))
     throw new Error("Cobertura o resultado vacío no acreditado: "+member.name);
   const rows:TerritorialSearchRow[]=m.registros.map((r:unknown)=>{
     if(!obj(r)||typeof r.id_localiza_salud!=="string"||typeof r.nombre!=="string"||!r.nombre.trim()||
       typeof r.url_origen!=="string"||localizaResourceId(r.url_origen)!==r.id_localiza_salud)
       throw new Error("Ficha sin identidad oficial inequívoca: "+member.name);
     return {id_localiza_salud:r.id_localiza_salud,nombre:r.nombre,url_origen:r.url_origen};
   });
   const pages=m.pages.map((p:unknown,i:number)=>{
     if(!obj(p)||p.number!==i+1||!Array.isArray(p.ids)||p.ids.some((id:unknown)=>typeof id!=="string"||!/^\d+$/.test(id))||
        (!p.ids.length&&m.expectedTotal!==0))
       throw new Error("Paginación incompleta o inválida: "+member.name);
     return {number:i+1,ids:p.ids as string[]};
   });
   const ids=pages.flatMap(p=>p.ids);
   if(ids.length!==m.expectedTotal||new Set(ids).size!==ids.length||
      new Set(rows.map(r=>r.id_localiza_salud)).size!==rows.length||
      rows.some(r=>!ids.includes(r.id_localiza_salud)))
     throw new Error("Los identificadores de las páginas no coinciden con el total: "+member.name);
   return {...member,searchedAt:m.searchedAt,expectedTotal:m.expectedTotal,...(m.zeroResultConfirmed===true?{zeroResultConfirmed:true}:{}),pages,registros:rows};
 });
 return {schema:"compas-localiza-territorial-search/v1",scope,completo:true,municipios:members,fallos:[]};
}

export function previewTerritorialSearch(workspace:MunicipalityWorkspace,raw:unknown,scope:LocalizaTerritoryScope,now?:string){
 if(scope.expediente.id!==workspace.municipality.identity.id)throw new Error("El ámbito no pertenece al expediente abierto.");
 const result=validateTerritorialSearch(raw,scope,now);
 const records=profileAssetCapacity(workspace).records;
 const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim();
 const incoming=result.municipios.flatMap(m=>m.registros.map(r=>({...r,municipio:m.name,ineCode:m.ineCode})));
 const activeIds = new Set(records.map(record => record.atomId));
 const inactiveIds = new Set(workspace.evidenceStore.atoms
   .filter(atom => atom.kind === "asset" && atom.provenance.origin === "localiza-salud" && !activeIds.has(atom.id))
   .flatMap(atom => {
     const record = parseLocalizaAssetAtom(atom);
     return "enlace" in record ? [localizaResourceId(record.enlace)] : [];
   }));
 const rows=incoming.map(r=>{
   const matches=records.filter(a=>localizaResourceId(a.cotejoParticipativo?.sourceUrl??a.enlace)===r.id_localiza_salud);
   const sameName=records.some(a=>norm(a.nombre)===norm(r.nombre));
   const repeated=incoming.filter(a=>a.id_localiza_salud===r.id_localiza_salud || norm(a.nombre)===norm(r.nombre)).length>1;
   const status=repeated||matches.length>1?"identidad-ambigua":matches.length===1
      ?norm(matches[0].nombre)===norm(r.nombre)?"coincide-id":"cotejar-cambio-nombre"
      :inactiveIds.has(r.id_localiza_salud)?"cotejar-otro-inventario":sameName?"cotejar-nombre":"nuevo-id";
   return {...r,status};
 });
 const absent=records.filter(r=>{
    const id=localizaResourceId(r.cotejoParticipativo?.sourceUrl??r.enlace);
    return id&&!incoming.some(a=>a.id_localiza_salud===id);
 }).map(r=>({atomId:r.atomId,nombre:r.nombre}));
 return {result,rows,absent,withoutKnownId:records.filter(r=>!localizaResourceId(r.cotejoParticipativo?.sourceUrl??r.enlace)).length};
}

/** Incorpora las altas revisadas al inventario vigente, conservando sus IDs y declaraciones. */
export function applyTerritorialSearch(
  workspace: MunicipalityWorkspace,
  raw: unknown,
  scope: LocalizaTerritoryScope,
  author: string,
  reviewedIds: readonly string[],
  now = new Date().toISOString(),
): MunicipalityWorkspace {
  if (!author.trim()) throw new Error("Indica la autoría de la incorporación.");
  const preview = previewTerritorialSearch(workspace, raw, scope, now);
  const additions = preview.rows.filter(row => row.status === "nuevo-id");
  if (!additions.length || additions.length !== reviewedIds.length ||
      additions.some((row, index) => row.id_localiza_salud !== reviewedIds[index])) {
    throw new Error("El inventario ha cambiado o no quedan fichas nuevas. Revisa la comparación antes de guardar.");
  }

  const slot = { kind: "localiza-salud" } as const;
  const active = currentPredecessors(workspace, slot, undefined).filter(
    document => document.status !== "archived" && document.status !== "rejected",
  );
  if (active.length > 1) throw new Error("Hay varios inventarios vigentes. Determina el inventario de destino antes de incorporar fichas.");
  const documentId = active[0]?.id ?? crypto.randomUUID();
  const repository = active.length ? workspace.repository : addMunicipalDocument(workspace.repository, {
    id: documentId,
    kind: "localiza-salud",
    title: "Inventario territorial de Localiza Salud",
    source: { system: "Localiza Salud", collectedAt: now },
    tags: ["localiza-salud"],
  });

  const dates = new Map(preview.result.municipios.map(member => [member.ineCode, member.searchedAt]));
  const clean = (value: string) => value.replace(/\s+/g, " ").trim();
  const atoms = additions.map(row => createEvidenceAtom({
    id: crypto.randomUUID(),
    municipalityId: scope.expediente.id,
    kind: "asset",
    title: clean(row.nombre),
    content: [clean(row.nombre), "", "", "", "", clean(row.municipio), "", row.url_origen].join("\t"),
    provenance: { origin: "localiza-salud", documentId, sourceLabel: row.url_origen, extractedAt: dates.get(row.ineCode) ?? now },
    methodology: { description: "Nombre, municipio y enlace del listado territorial de Localiza Salud." },
  }));
  // Una declaración de todo el documento cubría los registros que estaban presentes al declararla.
  const existingAtoms = workspace.evidenceStore.atoms.filter(atom => atom.kind === "asset" &&
    (atom.provenance.documentId === documentId || atom.provenance.additionalDocuments?.some(source => source.documentId === documentId)));
  const validations = repository.assetValidations?.map(declaration =>
    declaration.documentId === documentId && declaration.atomIds === undefined
      ? { ...declaration, atomIds: existingAtoms.map(atom => atom.id) }
      : declaration,
  );
  return {
    ...workspace,
    repository: {
      ...repository,
      ...(validations ? { assetValidations: validations } : {}),
      localizaInventoryRenewals: [...(repository.localizaInventoryRenewals ?? []), {
        documentId, declaredBy: author.trim(), declaredAt: now,
        consultations: preview.result.municipios.map(member => ({
          ineCode: member.ineCode, searchedAt: member.searchedAt, ids: member.registros.map(row => row.id_localiza_salud),
        })),
        addedAtomIds: atoms.map(atom => atom.id),
        keptAbsentAtomIds: preview.absent.map(row => row.atomId),
        reviewIds: preview.rows.filter(row => row.status !== "nuevo-id" && row.status !== "coincide-id")
          .map(row => row.id_localiza_salud),
      }],
      updatedAt: now,
    },
    evidenceStore: { ...workspace.evidenceStore, atoms: [...workspace.evidenceStore.atoms, ...atoms], updatedAt: now },
    updatedAt: now,
  };
}
