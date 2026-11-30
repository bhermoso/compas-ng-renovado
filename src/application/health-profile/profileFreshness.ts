import type { ExternalProfileLibrary } from "../../domain/health-profile/ExternalHealthProfile";
import type { TerritorialStatisticsSnapshot } from "../../domain/territorial-statistics/TerritorialStatistics";
import { latestSnapshot } from "../territorial-statistics/snapshots";
import { buildProfileUpdate, type ProfileUpdateKind } from "./profileUpdater";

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
  checks: Array<{ kind: ProfileUpdateKind; state: "changes" | "unchanged" | "unavailable"; details: string[] }>;
}

/** Read-only comparison against the saved download, not the current official sources. */
export function inspectProfileFreshness(library: ExternalProfileLibrary, snapshots?: TerritorialStatisticsSnapshot[]): ProfileFreshness {
  const base = library.profiles.find(p => p.id === library.activeId && !p.archivedAt);
  const snapshot = latestSnapshot(snapshots);
  const flags = new Set((base?.reviewFlags ?? []).map(f => f.target + ": " + f.reason));
  const checks: ProfileFreshness["checks"] = PROFILE_FRESHNESS_CHECKS.map(kind => {
    if (!base) return { kind, state: "unavailable", details: ["Sin Perfil vigente."] };
    if (kind === "cifras-conclusiones" && !base.bindings?.length && !base.conditions?.length)
      return { kind, state: "unavailable", details: ["No hay vínculos ni condiciones declarados."] };
    try {
      const r = buildProfileUpdate({ library, snapshots, kinds: [kind], author: "", now: new Date(0), newId: () => "preview-only" });
      if (kind === "cifras-conclusiones") for (const f of r.profile?.reviewFlags ?? []) flags.add(f.target + ": " + f.reason);
      if (r.profile || r.changes.length) return { kind, state: "changes", details: r.changes };
      return { kind, state: r.blocked === "Los cambios elegidos no modifican este Perfil." ? "unchanged" : "unavailable", details: r.blocked ? [r.blocked] : [] };
    } catch (e) {
      return { kind, state: "unavailable", details: [e instanceof Error ? e.message : String(e)] };
    }
  });
  return { title: base?.title, status: base?.status, createdAt: base?.createdAt, validatedAt: base?.validatedAt,
    snapshotAt: snapshot?.retrievedAt, snapshotFailures: snapshot?.failures.length ?? 0,
    bindings: base?.bindings?.length ?? 0, conditions: base?.conditions?.length ?? 0,
    pendingRevisions: base ? library.profiles.filter(p => p.revisionOf === base.id && p.status === "review" && !p.archivedAt).length : 0,
    flags: [...flags], checks };
}

/** Compare a stored historical revision without activating or editing it. */
export function inspectStoredRevision(library: ExternalProfileLibrary, id: string, snapshots?: TerritorialStatisticsSnapshot[]): ProfileFreshness {
  const profiles = library.profiles.map(p => p.id === id ? { ...p, archivedAt: undefined } : p);
  return inspectProfileFreshness({ ...library, profiles, activeId: id }, snapshots);
}
