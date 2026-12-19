import { auditMethodology, METHODOLOGY_VERSION } from "./profileMethodologyAudit";
import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { ExternalProfileLibrary } from "../../domain/health-profile/ExternalHealthProfile";
import type { TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";
import { latestSnapshot } from "../territorial-statistics/snapshots";
import { profileAssetCapacity } from "../localiza-assets/profileAssetCapacity";
import { buildProfileUpdate, PROFILE_UPDATE_NO_CHANGES, type ProfileUpdateKind } from "./profileUpdater";

export const PROFILE_FRESHNESS_CHECKS = ["rotulos", "paginas-datos", "indicadores", "cifras-conclusiones", "campos-derivados"] as const;
export interface ProfileFreshness {
  title?: string;
  status?: "review" | "validated";
  createdAt?: string;
  validatedAt?: string;
  snapshotAt?: string;
  snapshotFailures: number;
  bindings: number;
  conditions: number;
  pendingRevisions: number;
  flags: string[];
  /** Marcas registradas en la revisión vigente que la descarga guardada ya resuelve. */
  resolvedFlags: string[];
  checks: Array<{ kind: ProfileUpdateKind; state: "changes" | "unchanged" | "unavailable"; details: string[] }>;
}

/** Read-only comparison against the saved download, not the current official sources. */
export function inspectProfileFreshness(library: ExternalProfileLibrary, snapshots?: TerritorialStatisticsSnapshot[]): ProfileFreshness {
  const base = library.profiles.find(p => p.id === library.activeId && !p.archivedAt);
  const snapshot = latestSnapshot(snapshots);
  const recorded = (base?.reviewFlags ?? []).map(f => f.target + ": " + f.reason);
  const flags = new Set(recorded);
  // Si la comprobación de las cifras se repite contra la descarga guardada, valen sus
  // marcas: las registradas en la revisión que ya no salen están resueltas.
  let rechecked: Set<string> | undefined;
  const checks: ProfileFreshness["checks"] = PROFILE_FRESHNESS_CHECKS.map(kind => {
    if (!base) return { kind, state: "unavailable", details: ["Sin Perfil vigente."] };
    if (kind === "cifras-conclusiones" && !base.bindings?.length && !base.conditions?.length)
      return { kind, state: "unavailable", details: ["No hay vínculos ni condiciones declarados."] };
    try {
      const r = buildProfileUpdate({ library, snapshots, kinds: [kind], author: "", now: new Date(0), newId: () => "preview-only" });
      if (kind === "cifras-conclusiones" && r.profile) rechecked = new Set((r.profile.reviewFlags ?? []).map(f => f.target + ": " + f.reason));
      if (r.blocked && !r.blocked.startsWith(PROFILE_UPDATE_NO_CHANGES)) {
        return { kind, state: "unavailable", details: [r.blocked, ...r.changes] };
      }
      if (r.profile || r.changes.length) return { kind, state: "changes", details: r.changes };
      return { kind, state: r.blocked?.startsWith(PROFILE_UPDATE_NO_CHANGES) ? "unchanged" : "unavailable", details: r.blocked ? [r.blocked] : [] };
    } catch (e) {
      return { kind, state: "unavailable", details: [e instanceof Error ? e.message : String(e)] };
    }
  });
  return { title: base?.title, status: base?.status, createdAt: base?.createdAt, validatedAt: base?.validatedAt,
    snapshotAt: snapshot?.retrievedAt, snapshotFailures: snapshot?.failures.length ?? 0,
    bindings: base?.bindings?.length ?? 0, conditions: base?.conditions?.length ?? 0,
    pendingRevisions: base ? library.profiles.filter(p => p.revisionOf === base.id && p.status === "review" && !p.archivedAt).length : 0,
    flags: [...(rechecked ?? flags)], resolvedFlags: rechecked ? recorded.filter(f => !rechecked!.has(f)) : [], checks };
}

/** Compare a stored historical revision without activating or editing it. */
export function inspectStoredRevision(library: ExternalProfileLibrary, id: string, snapshots?: TerritorialStatisticsSnapshot[]): ProfileFreshness {
  const profiles = library.profiles.map(p => p.id === id ? { ...p, archivedAt: undefined } : p);
  return inspectProfileFreshness({ ...library, profiles, activeId: id }, snapshots);
}

// La consulta ligera no sustituye a una descarga completa: nunca se usa para guardar.
export function diagnoseProfileMaintenance(library: ExternalProfileLibrary, snapshots: TerritorialStatisticsSnapshot[] | undefined, fresh?: TerritorialStatisticsSnapshot, consultation: "checking"|"incomplete"|"changed"|"same" = "incomplete") {
  const saved = latestSnapshot(snapshots);
  const stored = inspectProfileFreshness(library, snapshots);
  const comparable = fresh && fresh.municipalityId === library.profiles.find(p=>p.id===library.activeId)?.municipalityId && (!saved || fresh.retrievedAt >= saved.retrievedAt) ? fresh : undefined;
  const provisional = comparable ? inspectProfileFreshness(library, [comparable]) : undefined;
  const recommended = stored.checks.filter(c=>c.state==="changes").map(c=>c.kind);
  // Si la consulta de hoy no trae novedades respecto de la descarga guardada, lo que «cambiaría» al
  // compilar con ella es solo su fecha de consulta: no es un cambio del Perfil (15/12/2026).
  const provisionalChanges = consultation==="same" ? [] : provisional?.checks.filter(c=>c.state==="changes").map(c=>c.kind) ?? [];
  const flags = [...new Set([...stored.flags,...(provisional?.flags ?? [])])];
  const mustDownload = consultation==="changed" || !saved;
  const needsExternalReview = flags.length>0 || (mustDownload && !!stored.title);
  const state = !stored.title ? "no-profile" : recommended.length || provisionalChanges.length || flags.length || mustDownload && consultation==="changed" ? "review" : consultation==="checking" ? "checking" : consultation!=="same" || !provisional || stored.checks.some(c=>c.state==="unavailable") || provisional.checks.some(c=>c.state==="unavailable") ? "partial" : "checked";
  return {stored,provisional,recommended,provisionalChanges,flags,mustDownload,needsExternalReview,state,consultation};
}
export type ProfileMaintenanceDiagnosis = ReturnType<typeof diagnoseProfileMaintenance>;
export function makeExternalUpdateBrief(library: ExternalProfileLibrary, snapshots: TerritorialStatisticsSnapshot[] | undefined, fresh: TerritorialStatisticsSnapshot | undefined, diagnosis: ProfileMaintenanceDiagnosis, now: string, context?: { workspace: MunicipalityWorkspace; revision: string; contracts: Array<{path:string;text:string}> }) {
  const base = library.profiles.find(p=>p.id===library.activeId && !p.archivedAt);
  if (!base) return undefined;
  const verified = context?.workspace.municipality.identity.id === base.municipalityId && context.workspace.externalProfileLibrary?.activeId === base.id && !!context.revision;
  const workspace = verified ? context.workspace : undefined;
  const prompt = [
    "Actúa como equipo redactor externo del Perfil de Salud Local. Revisa solo contenidos afectados; no inventes datos ni reescribas lo que no cambia.",
    "Antes de redactar, lee el expediente compartido vigente en Firebase y sus originales, registra su revisión y el corte documental. La exportación local no acredita esa lectura. Contrasta todas las fuentes, la regla N+1 y la cobertura de vínculos y condiciones; la consulta ligera INE/IECA no incluye malla y no sustituye una descarga completa.",
    "Aplica CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY, CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY, CONTRACT-PROFILE-UPDATER y la guía de escritura vigentes en el repositorio bhermoso/compas-ng-renovado. No redactes hasta tenerlos y verificar el título exacto de partida.",
    "Aplica también CONTRACT-ASSET-CAPACITY. Coteja la lectura de capacidad del expediente: conexiones validadas, procedencia de los recursos, población, género, evidencia y patrones. Distingue recursos potenciales, activos identificados participativamente y fichas sin constancia; no confundas validación documental o de conexión con reconocimiento comunitario. Integra capacidades con necesidades en cada conclusión pertinente; si no hay recurso conectado, declara la laguna del mapa, no la ausencia real de recursos. Los candidatos pendientes nunca cuentan como activos. Una conexión sin evidencia citada es una hipótesis; no atribuyas efectos sin cotejo.",
    "Separa cambios reglados del Actualizador de cambios de razonamiento. Revisa conclusiones, lectura de conjunto, recomendaciones y fundamentos afectados; conserva literalmente el resto. Declara evidencia, ausencias, cifras enlazadas y condiciones verificables. No modifiques decisiones del Grupo Motor.",
    "Devuelve un JSON compas-profile-text-package/v1 con schema, createdAt, author, note y entries: [{municipalityId,baseTitle,baseId,operations}]. Operaciones admitidas: replace-section (heading,paragraphs), upsert-conclusion (id,text), set-fundamento (recommendation,conclusions), replace-paragraph (startsWith,text), add-references (references), set-links (bindings,conditions completos), set-result-links (links: [{resultId,conclusions}], conclusiones a las que apoya cada resultado). Consulta los tipos TextOperation y el parser en src/application/health-profile/profileTextOperations.ts. No inventes operaciones. Si faltan evidencias, declara el bloqueo.",
    "Copia baseId literalmente del encargo. No envíes decisiones de elección, ni validaciones. Devuelve también una nota de fuentes cotejadas, fecha de corte y bloqueos; no inventes una fecha de actualización.",
    "Importar en Actualizador, comprobar vista previa, crear revisión separada y someterla a elección y validación técnica. No sustituir originales."
  ].join("\n\n");
  return {schema:"compas-profile-maintenance-brief/v1",createdAt:now,municipalityId:base.municipalityId,baseTitle:base.title,baseId:base.id,profile:base,sourceRevision:verified?context.revision:undefined,methodologyVersion:METHODOLOGY_VERSION,audit:auditMethodology(base,library,workspace),contractTexts:verified?context.contracts:[],assetCapacity:workspace?profileAssetCapacity(workspace):undefined,sourceInventory:workspace?{healthReport:workspace.healthReport?{id:workspace.healthReport.id,title:workspace.healthReport.title,reportingPeriod:workspace.healthReport.reportingPeriod,updatedAt:workspace.healthReport.updatedAt,linkedDocumentId:workspace.healthReport.linkedDocumentId}:undefined,documents:workspace.repository.documents.map(d=>({id:d.id,kind:d.kind,status:d.status})),evidenceCount:workspace.evidenceStore.atoms.length,evidenceUpdatedAt:workspace.evidenceStore.updatedAt,studySourceDocumentIds:workspace.studySourceDocumentIds,documentOriginals:workspace.documentOriginals?.map(({id,documentId,name,mimeType,size,sha256})=>({id,documentId,name,mimeType,size,sha256}))}:undefined,returnTemplate:{schema:"compas-profile-text-package/v1",createdAt:now,author:"",note:"",entries:[{municipalityId:base.municipalityId,baseTitle:base.title,baseId:base.id,operations:[]}]},originals:library.attachments.filter(a=>base.attachmentIds.includes(a.id)).map(a=>({id:a.id,name:a.name,mimeType:a.mimeType,size:a.size,sha256:a.sha256})),saved:latestSnapshot(snapshots),consultation:fresh?.municipalityId===base.municipalityId?fresh:undefined,diagnosis,prompt,contracts:["https://github.com/bhermoso/compas-ng-renovado/blob/master/docs/contracts/CONTRACT-ASSET-CAPACITY.md","https://github.com/bhermoso/compas-ng-renovado/blob/master/docs/contracts/CONTRACT-LOCAL-HEALTH-PROFILE-METHODOLOGY.md","https://github.com/bhermoso/compas-ng-renovado/blob/master/docs/contracts/CONTRACT-PROFILE-PRODUCTION-AND-CUSTODY.md","https://github.com/bhermoso/compas-ng-renovado/blob/master/docs/contracts/CONTRACT-PROFILE-UPDATER.md","https://github.com/bhermoso/compas-ng-renovado/blob/master/docs/guides/GUIA-ESCRITURA-PERFIL.md"],limitations:[verified?"Lectura compartida identificada por manifiesto de Firebase; volver a comprobar antes de aplicar.":"Exportación de la memoria del expediente; verificar contra Firebase antes de redactar.","Documento privado: contiene información del expediente y autoría; compartir solo con personal y servicios autorizados.","No incorpora bytes de originales ni otras evidencias no estadísticas; el equipo redactor debe obtenerlos del expediente compartido.","No certifica conformidad metodológica integral ni equivalencia de formatos."]};
}
