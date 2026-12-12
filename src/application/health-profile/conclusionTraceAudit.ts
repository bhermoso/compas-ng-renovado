import type { ExternalHealthProfile, ProfileResult } from "../../domain/health-profile/ExternalHealthProfile";
import { profileProposals } from "./profileChoices";

export const TRACE_REVIEW_SUFFIX = " · cotejo de trazabilidad";

function comparableResult({ supportsConclusions: _links, ...result }: ProfileResult): string {
  return JSON.stringify(Object.fromEntries(Object.entries(result).sort(([a], [b]) => a.localeCompare(b))));
}

/** Accept only direct revisions that preserve the published text and every measured result. */
export function traceReviewFor(active: ExternalHealthProfile, profiles: readonly ExternalHealthProfile[]): ExternalHealthProfile | undefined {
  const byId = new Map(active.results.map(result => [result.id, comparableResult(result)]));
  return profiles.filter(candidate =>
    candidate.revisionOf === active.id && candidate.municipalityId === active.municipalityId && !candidate.archivedAt &&
    candidate.title === active.title + TRACE_REVIEW_SUFFIX && candidate.text === active.text &&
    candidate.results.length === byId.size && new Set(candidate.results.map(result => result.id)).size === byId.size &&
    candidate.results.every(result => byId.get(result.id) === comparableResult(result)))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
}

export function auditConclusionTrace(profile: ExternalHealthProfile) {
  const conclusions = new Set(profileProposals(profile).filter(item => item.kind === "conclusion").map(item => item.id));
  const links = new Map([...conclusions].map(id => [id, [] as ProfileResult[]]));
  const orphaned: Array<{ result: ProfileResult; conclusionId: string }> = [];
  const duplicateIndicators: ProfileResult[] = [];
  const missingMetadata: ProfileResult[] = [];
  const seen = new Set<string>();
  for (const result of profile.results) {
    const key = [result.title, result.value, result.unit, result.period, result.scale, result.source, result.page, result.denominator]
      .map(value => value?.trim().toLocaleLowerCase("es") ?? "").join("\0");
    if (seen.has(key)) duplicateIndicators.push(result);
    seen.add(key);
    const targets = new Set(result.supportsConclusions ?? []);
    if (targets.size && (!result.source.trim() || !result.period.trim())) missingMetadata.push(result);
    for (const conclusionId of targets) {
      const group = links.get(conclusionId);
      if (group) group.push(result);
      else orphaned.push({ result, conclusionId });
    }
  }
  return { links, orphaned, duplicateIndicators, missingMetadata };
}
