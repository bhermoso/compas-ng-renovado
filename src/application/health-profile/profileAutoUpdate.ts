/**
 * Actualización automática del expediente por la vigilancia programada
 * (CONTRACT-PROFILE-UPDATER §12 bis).
 *
 * Con una consulta oficial completa, la vigilancia hace lo que antes exigía dos
 * pasos manuales: guarda la descarga nueva en el expediente (misma regla de copia
 * única que «Guardar y sustituir la anterior») y prepara con el Actualizador una
 * revisión «en revisión» del Perfil vigente. No valida ni activa: la revisión
 * vigente no cambia hasta que una persona valida la nueva. Función pura: la
 * lectura y la escritura en Firebase quedan fuera.
 */
import type { MunicipalityWorkspace } from "../../domain/workspace";
import type { TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";
import { blockingFailures, consolidateTerritorialSnapshot, latestSnapshot, replacementLossReason } from "../territorial-statistics/snapshots";
import { replaceTerritorialSnapshots } from "../document-files/expedienteArchive";
import { appendExternalProfile } from "./externalProfiles";
import { inspectProfileFreshness } from "./profileFreshness";
import { buildProfileUpdate, type ProfileUpdateKind } from "./profileUpdater";
import { compareMonitorSources } from "./profileMonitor";

export const AUTO_UPDATE_AUTHOR = "Vigilancia programada de COMPÁS";
/** Solo los cambios que dependen de la estadística; el resto exige decisión del equipo. */
export const AUTO_UPDATE_KINDS: readonly ProfileUpdateKind[] = ["paginas-datos", "indicadores", "cifras-conclusiones"];

export interface AutoUpdatePlan {
  /** Expediente que hay que guardar, o nada si no hay cambios. */
  workspace?: MunicipalityWorkspace;
  savedDownload: boolean;
  revisionTitle?: string;
  /** Lo hecho y lo no hecho, en frases para el informe. */
  actions: string[];
}

/**
 * La descarga nueva se une a la guardada fuente a fuente (CONTRACT-TERRITORIAL-STATISTICS
 * §9.5) y se guarda si la unión aporta algo: fuentes recuperadas, valores nuevos o
 * distintos, o un catálogo nuevo. Nunca si la unión pierde algo de la guardada.
 */
export function shouldSaveDownload(saved: TerritorialStatisticsSnapshot | undefined, fresh: TerritorialStatisticsSnapshot | undefined, ineCode: string | undefined, municipalityId: string): string | true {
  if (!fresh) return "Sin consulta oficial.";
  if (fresh.municipalityId !== municipalityId || fresh.ineCode !== ineCode) return "La consulta no corresponde al municipio del expediente.";
  const merged = consolidateTerritorialSnapshot(saved, fresh).snapshot;
  if (!merged.observations.some(o => o.value !== null)) return "La consulta oficial no trae valores.";
  if (!saved) return true;
  if (fresh.retrievedAt <= saved.retrievedAt) return "La descarga guardada es posterior a la consulta.";
  const loss = replacementLossReason(saved, merged);
  if (loss) return `No sustituye a la guardada (CONTRACT-TERRITORIAL-STATISTICS §9.5): ${loss}`;
  const published = (x: TerritorialStatisticsSnapshot) => x.observations.filter(o => o.value !== null).length;
  if (blockingFailures(merged).length < blockingFailures(saved).length || saved.catalogVersion !== fresh.catalogVersion || published(merged) > published(saved)) return true;
  return compareMonitorSources(saved, merged) === "changed" ? true : "La descarga guardada sigue al día.";
}

export function planAutoUpdate(ws: MunicipalityWorkspace, fresh: TerritorialStatisticsSnapshot | undefined, now: Date, newId: () => string): AutoUpdatePlan {
  const actions: string[] = [];
  const identity = ws.municipality.identity;
  const saved = latestSnapshot(ws.territorialStatistics);
  const save = shouldSaveDownload(saved, fresh, identity.ineCode, identity.id);
  let snapshots = ws.territorialStatistics;
  if (save === true && fresh) {
    const { snapshot, carried } = consolidateTerritorialSnapshot(saved, fresh);
    snapshots = replaceTerritorialSnapshots({ ...snapshot, retrievedBy: AUTO_UPDATE_AUTHOR });
    const kept = carried.length ? ` Conserva ${carried.length} ${carried.length === 1 ? "fuente" : "fuentes"} que hoy no respondieron, con su fecha anterior.` : "";
    actions.push(`Descarga guardada: ${snapshot.observations.filter(o => o.value !== null).length} valores de ${snapshot.sources.length} tablas y consultas; actualiza la del ${saved ? saved.retrievedAt.slice(0, 10) : "—"}.${kept}`);
  } else if (save !== true) {
    actions.push(save);
  }

  let library = ws.externalProfileLibrary;
  let revisionTitle: string | undefined;
  const base = library?.profiles.find(p => p.id === library?.activeId && !p.archivedAt);
  if (!library || !base) actions.push("Sin Perfil vigente: no se prepara revisión.");
  else if (base.status !== "validated") actions.push("El Perfil vigente está en revisión: no se prepara otra.");
  else if (library.profiles.some(p => p.revisionOf === base.id && p.status === "review" && !p.archivedAt)) actions.push("Ya hay una revisión pendiente de validar sobre el Perfil vigente: no se prepara otra.");
  else {
    const kinds = inspectProfileFreshness(library, snapshots).checks
      .filter(c => c.state === "changes" && AUTO_UPDATE_KINDS.includes(c.kind)).map(c => c.kind);
    if (!kinds.length) actions.push("El Perfil vigente ya recoge la descarga guardada.");
    else {
      const r = buildProfileUpdate({ library, snapshots, kinds, author: AUTO_UPDATE_AUTHOR, now, newId });
      if (!r.profile) actions.push(`Revisión no preparada: ${r.blocked ?? "sin cambios"}`);
      else {
        const log = r.profile.revisionLog ?? [];
        const profile = { ...r.profile, revisionLog: [...log.slice(0, -1), `${log.at(-1) ?? ""} Preparada automáticamente por la vigilancia programada de COMPÁS; no es vigente hasta que se valide.`.trim()] };
        library = appendExternalProfile(library, profile, [], identity.id);
        revisionTitle = profile.title;
        actions.push(`Revisión preparada, pendiente de validar: «${profile.title}». ${r.changes.join(" ")}`.trim());
      }
    }
  }

  const savedDownload = save === true;
  if (!savedDownload && !revisionTitle) return { savedDownload, actions };
  return {
    workspace: { ...ws, territorialStatistics: snapshots, externalProfileLibrary: library, updatedAt: now.toISOString() },
    savedDownload, revisionTitle, actions,
  };
}
