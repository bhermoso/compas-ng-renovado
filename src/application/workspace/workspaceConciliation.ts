/**
 * Conciliación de un expediente cuando otro equipo o la vigilancia programada
 * guardaron en Firebase mientras esta sesión lo tenía abierto.
 *
 * Fusión a tres bandas por secciones del expediente: la versión de partida
 * (la última que esta sesión leyó o guardó en Firebase), la local y la de
 * Firebase. Lo que solo cambió en un lado se toma de ese lado; lo que cambió
 * en los dos de forma distinta es un conflicto y no se resuelve en silencio.
 * El Perfil se concilia versión a versión: la vigilancia añade revisiones «en
 * revisión» mientras la persona trabaja en otras.
 *
 * Función pura: no lee ni escribe Firebase.
 */
import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { ExternalProfileLibrary } from "../../domain/health-profile/ExternalHealthProfile";

type Section = Exclude<keyof MunicipalityWorkspace, "updatedAt">;

const LABELS: Partial<Record<string, string>> = {
  municipality: "identidad del ámbito",
  repository: "documentos del expediente",
  evidenceStore: "evidencias",
  healthReport: "informe de salud",
  previousHealthReports: "informes de salud anteriores",
  externalProfileLibrary: "Perfil de Salud Local",
  territorialStatistics: "estadística territorial",
  documentOriginals: "originales de los documentos",
  documentDerivedFiles: "archivos derivados",
  deletedDocuments: "documentos eliminados",
  processMilestones: "hitos del proceso",
  processPresentation: "presentación del proceso",
  thematicPrioritisation: "priorización temática",
  deliberativePrioritySelection: "decisión del Grupo Motor",
  groupMotorProfileApprovals: "aprobaciones del Perfil por el Grupo Motor",
  planPreparationDrafts: "borradores del Plan de Acción",
  validatedActionPlans: "versiones validadas del Plan de Acción",
  validationWithdrawals: "validaciones retiradas",
  agendaActuations: "agendas anuales",
  actuationTemplates: "actuaciones-tipo",
  evaluationRounds: "evaluación",
  planConsultations: "consultas del Plan de Acción",
  municipalChoiceConsultations: "consultas «elige»",
  questionnaireProjects: "proyectos de encuesta",
  assetCandidates: "activos candidatos",
  assetConnections: "conexiones de activos",
  assetMappings: "mapeo de activos",
  recommendationLineCorrespondences: "correspondencias del Perfil con el Plan",
};

export function sectionLabel(section: string): string {
  return LABELS[section] ?? `sección «${section}»`;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Fuera de la comparación: la fecha, y los originales de los documentos, que la copia
 * ligera del navegador puede no llevar. Los originales nunca chocan: se suman de los
 * dos lados al cargar (withCarriedDocumentOriginals), como al abrir el expediente.
 */
const NOT_COMPARED = new Set(["updatedAt", "documentOriginals", "documentDerivedFiles"]);

export interface Conciliation {
  /** Expediente fusionado (solo es fiable si no hay conflictos). */
  merged: MunicipalityWorkspace;
  /** Secciones cambiadas en Firebase que se incorporan a la copia local. */
  incorporated: string[];
  /** Secciones cambiadas en los dos lados de forma incompatible. */
  conflicts: string[];
}

function conciliateLibrary(
  base: ExternalProfileLibrary | undefined,
  local: ExternalProfileLibrary | undefined,
  remote: ExternalProfileLibrary | undefined,
): { library?: ExternalProfileLibrary; conflict: boolean } {
  const empty: ExternalProfileLibrary = { profiles: [], attachments: [] };
  const b = base ?? empty, l = local ?? empty, r = remote ?? empty;
  let conflict = false;
  const byId = <T extends { id: string }>(list: T[]) => new Map(list.map(x => [x.id, x]));
  const merge = <T extends { id: string }>(bl: T[], ll: T[], rl: T[]): T[] => {
    const bm = byId(bl), lm = byId(ll), rm = byId(rl);
    const ids = [...new Set([...ll.map(x => x.id), ...rl.map(x => x.id)])];
    const out: T[] = [];
    for (const id of ids) {
      const bv = bm.get(id), lv = lm.get(id), rv = rm.get(id);
      if (same(lv, rv)) { if (lv) out.push(lv); continue; }
      if (same(lv, bv)) { if (rv) out.push(rv); continue; }   // solo cambió Firebase (o la añadió, o la quitó)
      if (same(rv, bv)) { if (lv) out.push(lv); continue; }   // solo cambió la copia local
      conflict = true;
      if (lv) out.push(lv);
    }
    return out;
  };
  const profiles = merge(b.profiles, l.profiles, r.profiles);
  const attachments = merge(b.attachments, l.attachments, r.attachments);
  let activeId = l.activeId;
  if (!same(l.activeId, r.activeId)) {
    if (same(l.activeId, b.activeId)) activeId = r.activeId;
    else if (!same(r.activeId, b.activeId)) conflict = true;
  }
  if (!local && !remote) return { conflict };
  return { library: { ...l, profiles, attachments, ...(activeId === undefined ? {} : { activeId }) }, conflict };
}

export function conciliateWorkspaces(
  base: MunicipalityWorkspace,
  local: MunicipalityWorkspace,
  remote: MunicipalityWorkspace,
): Conciliation {
  const merged: Record<string, unknown> = { ...local };
  const incorporated: string[] = [];
  const conflicts: string[] = [];
  const keys = [...new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(remote)])].filter(k => !NOT_COMPARED.has(k));
  for (const key of keys) {
    const k = key as Section;
    const bv = base[k], lv = local[k], rv = remote[k];
    if (same(lv, rv) || same(rv, bv)) continue;              // nada que traer de Firebase
    if (same(lv, bv)) {                                     // solo cambió Firebase
      if (rv === undefined) delete merged[key]; else merged[key] = rv;
      incorporated.push(sectionLabel(key));
      continue;
    }
    if (key === "externalProfileLibrary") {
      const r = conciliateLibrary(base.externalProfileLibrary, local.externalProfileLibrary, remote.externalProfileLibrary);
      if (!r.conflict) {
        merged[key] = r.library;
        incorporated.push(sectionLabel(key));
        continue;
      }
    }
    conflicts.push(sectionLabel(key));
  }
  const updatedAt = [local.updatedAt, remote.updatedAt].sort().at(-1) ?? local.updatedAt;
  return { merged: { ...(merged as unknown as MunicipalityWorkspace), updatedAt }, incorporated, conflicts };
}

/** Diferencias entre dos versiones sin versión de partida (al abrir el expediente). */
export function differingSections(a: MunicipalityWorkspace, b: MunicipalityWorkspace): string[] {
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => !NOT_COMPARED.has(k));
  return keys.filter(k => !same(a[k as Section], b[k as Section])).map(sectionLabel);
}
