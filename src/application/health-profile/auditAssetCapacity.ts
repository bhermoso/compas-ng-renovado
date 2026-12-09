import type { ExternalHealthProfile } from "../../domain/health-profile/ExternalHealthProfile";
import { CONNECTION_TARGETS } from "../localiza-assets/assetConnections";
import type { profileAssetCapacity } from "../localiza-assets/profileAssetCapacity";
import type { ProfileConclusion } from "./profileStructure";

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLocaleLowerCase("es").replace(/[^a-z0-9]+/g, " ").trim();

const containsLiteral = (text: string, value: string) => {
  const needle = normalize(value);
  return needle.length > 0 && (" " + normalize(text) + " ").includes(" " + needle + " ");
};

/**
 * Cotejo literal, no clasificación semántica. Solo usa rótulos exactos del
 * marco o temas de resultados explícitamente enlazados a la conclusión.
 * Una mención no demuestra integración; una ausencia puede ser una paráfrasis
 * o una exclusión justificada. No se declaran incumplimientos por coincidencias.
 */
export function auditAssetCapacity(
  profile: ExternalHealthProfile,
  conclusions: readonly ProfileConclusion[],
  capacity: ReturnType<typeof profileAssetCapacity>,
) {
  const discarded = new Set((profile.choices ?? []).filter(c => c.decision === "discarded").map(c => c.target));
  const visible = conclusions.filter(c => profile.status !== "validated" || !discarded.has(c.id));
  const rows = visible.map(c => {
    const text = [c.title, ...c.body].join(" ");
    const declaredTopics = profile.results.filter(r => r.supportsConclusions?.includes(c.id) && r.topic)
      .map(r => normalize(r.topic!));
    const targets = CONNECTION_TARGETS.filter(t =>
      containsLiteral(text, t.label) || declaredTopics.includes(normalize(t.label)) ||
      declaredTopics.includes(normalize(t.id)) || declaredTopics.includes(normalize(t.kind + ":" + t.id)));
    const checks = targets.map(target => {
      const connected = capacity.patterns.connected.find(p => p.target.kind === target.kind && p.target.id === target.id);
      const assets = connected?.assets ?? [];
      return {
        target,
        mentioned: assets.filter(a => containsLiteral(text, a.nombre)),
        notMentioned: assets.filter(a => !containsLiteral(text, a.nombre)),
        noConnection: assets.length === 0,
        // Indicador literal de posible declaración de laguna, no prueba de su sentido.
        possibleGapDeclaration: assets.length === 0 &&
          /\b(?:sin|no hay|no consta(?:n)?|no se (?:ha|han) (?:registrado|identificado|declarado|conectado))\b.{0,60}\b(?:activos?|recursos?)\b/.test(normalize(text)),
      };
    });
    return { conclusionId: c.id, checks };
  });
  return {
    rows,
    unclassified: rows.filter(r => r.checks.length === 0).map(r => r.conclusionId),
    needsReview: rows.flatMap(r => r.checks.filter(c => c.notMentioned.length || (c.noConnection && !c.possibleGapDeclaration))
      .map(c => ({ conclusionId: r.conclusionId, ...c }))),
  };
}
