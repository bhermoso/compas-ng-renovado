/**
 * Activo estructurado de Localiza Salud.
 *
 * El átomo de activo conserva la fila del listado como texto con campos
 * separados por tabulador. Este módulo la lee por posición (estructura
 * observada: nombre, descripción, acceso, población destinataria, temáticas,
 * municipio, localidad, enlace) y solo cuando la fila tiene exactamente esa
 * forma, o la ampliación explícita de COMPÁS. No infiere ningún campo a partir del texto libre: lo que no encaja se
 * devuelve como no estructurado, con su motivo.
 *
 * Contrato: Art. 9 y 9 bis de CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY.
 * Cabeceras del listado de Localiza Salud: no verificadas (la lectura es por
 * posición; la estructura procede de los registros de prueba del repositorio).
 */

import { evidenceHasDocument, type EvidenceAtom } from "../../domain/evidence";
import type { AssetValidationDeclaration, AssetParticipationCheck, MunicipalDocumentRepository } from "../../domain/repository/MunicipalDocumentRepository";

export const LOCALIZA_ASSET_FIELD_COUNT = 8;

export type ParticipatoryIdentification = "si" | "no" | "no-consta";
export const PARTICIPATION_LABELS: Record<ParticipatoryIdentification, string> = {
  si: "Activo identificado participativamente", no: "Recurso · identificación participativa: no",
  "no-consta": "Recurso · identificación participativa no consta",
};

/** Novena columna normalizada por COMPÁS tras cotejar la ficha de recurso.
 * No se presupone que el exportador oficial entregue esa columna. */
export function parseParticipatoryIdentification(field: string | undefined): ParticipatoryIdentification {
  const value = field?.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/^participativa:\s*si$/.test(value ?? "")) return "si";
  if (/^participativa:\s*no$/.test(value ?? "")) return "no";
  return "no-consta";
}

export function participationCounts(records: readonly LocalizaAssetRecord[]) {
  return { total: records.length, activos: records.filter(r=>r.identificacionParticipativa === "si").length,
    recursos: records.filter(r=>r.identificacionParticipativa === "no").length,
    sinConstancia: records.filter(r=>r.identificacionParticipativa === "no-consta").length };
}

export interface LocalizaAssetRecord {
  atomId: string;
  nombre: string;
  /** Campo literal de la ficha del recurso, no de sus actividades. */
  identificacionParticipativa: ParticipatoryIdentification;
  /** Cotejo posterior de la ficha; conserva la declaración y su procedencia. */
  cotejoParticipativo?: AssetParticipationCheck;
  /** Última consulta que realmente leyó actividades; no se pierde al cotejar solo el recurso. */
  actividadesCotejadas?: Pick<AssetParticipationCheck,"sourceUrl"|"checkedOn"|"actividades">;
  enlace: string;
  descripcion: string;
  /** Requisito de acceso tal como consta (p. ej. «Cualquiera»). */
  acceso: string;
  /** Grupos de población destinatarios, tal como constan. */
  poblacionDestinataria: string[];
  /** Temáticas declaradas en Localiza Salud, tal como constan. */
  tematicas: string[];
  municipio: string;
  localidad: string;
  /** Estado de la declaración documental histórica. No acredita por sí solo identificación participativa. */
  estado: "registrado-en-localiza" | "validado";
  /** Presente solo si el equipo técnico declaró la validación. */
  validacion?: { criterios: string; declaradaPor: string; fecha?: string };
}

export interface UnstructuredAsset {
  atomId: string;
  title: string;
  motivo: string;
}

export interface LocalizaAssetReading {
  records: LocalizaAssetRecord[];
  unstructured: UnstructuredAsset[];
}

function splitList(value: string): string[] {
  return value
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

export function parseLocalizaAssetAtom(
  atom: Pick<EvidenceAtom, "id" | "title" | "content">
): LocalizaAssetRecord | UnstructuredAsset {
  const fields = atom.content.split("\t");
  if (fields.length !== LOCALIZA_ASSET_FIELD_COUNT && !(fields.length === LOCALIZA_ASSET_FIELD_COUNT + 1 && /^participativa:\s*(s[ií]|no|no consta)$/i.test(fields[8].trim()))) {
    return {
      atomId: atom.id,
      title: atom.title,
      motivo: `La fila tiene ${fields.length} campos y se esperaban ${LOCALIZA_ASSET_FIELD_COUNT} o nueve con identificación participativa explícita.`,
    };
  }
  const [nombre, descripcion, acceso, poblacion, tematicas, municipio, localidad, enlace] =
    fields.map((f) => f.trim());
  return {
    atomId: atom.id,
    nombre,
    enlace,
    identificacionParticipativa: parseParticipatoryIdentification(fields[8]),
    descripcion,
    acceso,
    poblacionDestinataria: splitList(poblacion),
    tematicas: splitList(tematicas),
    municipio,
    localidad,
    estado: "registrado-en-localiza",
  };
}

function isRecord(x: LocalizaAssetRecord | UnstructuredAsset): x is LocalizaAssetRecord {
  return "estado" in x;
}

/** Lee los átomos de tipo activo; los que no tienen la forma esperada quedan aparte. */
export function readLocalizaAssets(
  atoms: ReadonlyArray<Pick<EvidenceAtom, "id" | "kind" | "title" | "content" | "provenance">>,
  validations: ReadonlyArray<AssetValidationDeclaration> = [],
  checks: ReadonlyArray<AssetParticipationCheck> = []
): LocalizaAssetReading {
  const records: LocalizaAssetRecord[] = [];
  const unstructured: UnstructuredAsset[] = [];
  for (const atom of atoms) {
    if (atom.kind !== "asset") continue;
    const parsed = parseLocalizaAssetAtom(atom);
    if (isRecord(parsed)) {
      const orderedChecks = checks.filter(c => c.atomId === atom.id && evidenceHasDocument(atom, c.documentId))
        .sort((a,b) => b.checkedOn.localeCompare(a.checkedOn) || b.declaredAt.localeCompare(a.declaredAt));
      const latest = orderedChecks[0];
      const activityCheck = orderedChecks.find(c=>Array.isArray(c.actividades));
      if(activityCheck) parsed.actividadesCotejadas = {sourceUrl:activityCheck.sourceUrl,checkedOn:activityCheck.checkedOn,actividades:activityCheck.actividades};
      if (latest) {
        parsed.identificacionParticipativa = latest.value;
        parsed.cotejoParticipativo = latest;
      }
      const v = validations.find(
        (d) =>
          evidenceHasDocument(atom, d.documentId) &&
          (d.atomIds === undefined || d.atomIds.includes(atom.id))
      );
      records.push(
        v === undefined
          ? parsed
          : {
              ...parsed,
              estado: "validado",
              validacion: {
                criterios: `${v.criteria.title}. ${v.criteria.version}`,
                declaradaPor: v.declaredBy,
                ...(v.validatedOn !== undefined ? { fecha: v.validatedOn } : {}),
              },
            }
      );
    }
    else unstructured.push(parsed);
  }
  return { records, unstructured };
}

/** Recuento de activos por temática declarada en Localiza (un activo cuenta en cada una de las suyas). */
export function countAssetsByTematica(
  records: ReadonlyArray<LocalizaAssetRecord>
): Array<{ tematica: string; count: number }> {
  const counts = new Map<string, number>();
  for (const record of records) {
    for (const tematica of new Set(record.tematicas)) {
      counts.set(tematica, (counts.get(tematica) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tematica, count]) => ({ tematica, count }))
    .sort((a, b) => b.count - a.count || a.tematica.localeCompare(b.tematica, "es"));
}

/** Acepta exclusivamente enlaces oficiales de ficha de recurso con identificador. */
export function localizaResourceId(link: string): string | undefined {
  try {
    const url = new URL(link);
    const id = url.searchParams.get("id") ?? "";
    return url.protocol === "https:" && url.hostname === "localizasalud.sanidad.gob.es" &&
      url.pathname.endsWith("/ResourcesSearchDetail.action") && /^\d+$/.test(id) ? id : undefined;
  } catch { return undefined; }
}

export function recordParticipationCheck(
  repository: MunicipalDocumentRepository,
  atoms: readonly EvidenceAtom[],
  input: Omit<AssetParticipationCheck, "declaredAt">,
  now = new Date().toISOString(),
): MunicipalDocumentRepository {
  const document = repository.documents.find(d => d.id === input.documentId && d.kind === "localiza-salud" &&
    d.status !== "archived" && d.status !== "rejected" && d.municipalityId === repository.municipalityId);
  const atom = atoms.find(a => a.id === input.atomId && a.municipalityId === repository.municipalityId &&
    a.kind === "asset" && evidenceHasDocument(a, input.documentId));
  if (!document || !atom) throw new Error("La ficha ya no pertenece al listado activo de este expediente.");
  const record = parseLocalizaAssetAtom(atom);
  if (!isRecord(record)) throw new Error("La fila no tiene estructura reconocida; coteja primero el inventario.");
  const id = localizaResourceId(input.sourceUrl);
  const previousCheck = (repository.assetParticipationChecks ?? []).find(
    check => check.atomId === atom.id && check.documentId === document.id
  );
  const previousId = localizaResourceId(previousCheck?.sourceUrl ?? record.enlace);
  if (!id || (previousId && previousId !== id)) throw new Error("Indica el enlace oficial de la misma ficha de Localiza Salud.");
  if (!["si","no","no-consta"].includes(input.value) || !input.declaredBy.trim() ||
      !/^\d{4}-\d{2}-\d{2}$/.test(input.checkedOn) || !Number.isFinite(Date.parse(input.checkedOn)) ||
      new Date(input.checkedOn).toISOString().slice(0,10) !== input.checkedOn ||
      input.checkedOn > now.slice(0,10)) throw new Error("Indica el resultado, autoría y fecha real del cotejo.");
  const next = { ...input, sourceUrl: input.sourceUrl.trim(), declaredBy: input.declaredBy.trim(), declaredAt: now };
  return {...repository, assetParticipationChecks: [...(repository.assetParticipationChecks ?? []), next], updatedAt: now};
}
